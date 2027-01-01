#!/usr/bin/env bash
# =============================================================================
# Cloudflare Dynamic DNS updater for Tushara
#
# Keeps the A (and optionally AAAA) records for [YOUR_PRIMARY_DOMAIN] and
# [YOUR_MERCH_SUBDOMAIN] pointed at this host's current public IP.
#
# Requirements: bash, curl. (No jq needed.)
#
# Configuration (environment or the .env file next to docker-compose.yml):
#   CF_API_TOKEN     API token with Zone.DNS:Edit for the zone
#   CF_ZONE_ID       Zone ID (Cloudflare dashboard -> Overview)
#   CF_RECORD_NAMES  Comma separated FQDNs, e.g. tusharaband.com,shop.tusharaband.com
#   CF_PROXIED       true|false  (orange cloud). Default: true
#   CF_TTL           1 = automatic. Default: 1
#   CF_IPV6          true to also manage AAAA records. Default: false
#
# Schedule (every 5 minutes):
#   */5 * * * * /opt/tushara/scripts/cloudflare-ddns.sh >> /var/log/cloudflare-ddns.log 2>&1
# =============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENV_FILE="${ENV_FILE:-$SCRIPT_DIR/../.env}"

# Load only CF_* keys from .env (never `source` the whole file).
if [[ -f "$ENV_FILE" ]]; then
  while IFS='=' read -r key value; do
    [[ "$key" =~ ^CF_[A-Z0-9_]+$ ]] || continue
    value="${value%\"}"; value="${value#\"}"
    [[ -z "${!key:-}" ]] && export "$key=$value"
  done < "$ENV_FILE"
fi

: "${CF_API_TOKEN:?CF_API_TOKEN is required}"
: "${CF_ZONE_ID:?CF_ZONE_ID is required}"
: "${CF_RECORD_NAMES:?CF_RECORD_NAMES is required}"
CF_PROXIED="${CF_PROXIED:-true}"
CF_TTL="${CF_TTL:-1}"
CF_IPV6="${CF_IPV6:-false}"

API="https://api.cloudflare.com/client/v4"
LOCK="/tmp/tushara-cloudflare-ddns.lock"
CACHE_DIR="${XDG_CACHE_HOME:-$HOME/.cache}/tushara-ddns"
mkdir -p "$CACHE_DIR"

log() { printf '%s [ddns] %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }

# Single instance (flock is part of util-linux; skipped if unavailable)
if command -v flock >/dev/null 2>&1; then
  exec 9>"$LOCK"
  if ! flock -n 9; then
    log "another run is in progress; exiting"
    exit 0
  fi
fi

cf() {
  # cf METHOD PATH [JSON]
  local method="$1" path="$2" body="${3:-}"
  local args=(-sS --fail-with-body --max-time 20 -X "$method"
    -H "Authorization: Bearer $CF_API_TOKEN" -H "Content-Type: application/json")
  [[ -n "$body" ]] && args+=(--data "$body")
  curl "${args[@]}" "$API$path"
}

json_field() {
  # json_field FIELD < json   -> first string value of "FIELD":"..."
  grep -o "\"$1\":\"[^\"]*\"" | head -n1 | sed -E "s/\"$1\":\"([^\"]*)\"/\1/"
}

public_ip() {
  local family="$1" ip=""
  local sources=("https://1.1.1.1/cdn-cgi/trace" "https://api.ipify.org" "https://ifconfig.me/ip")
  [[ "$family" == 6 ]] && sources=("https://[2606:4700:4700::1111]/cdn-cgi/trace" "https://api64.ipify.org")
  for src in "${sources[@]}"; do
    ip="$(curl -"$family" -sS --max-time 8 "$src" 2>/dev/null | sed -n 's/^ip=//p;/^[0-9a-fA-F:.]*$/p' | head -n1 || true)"
    if [[ "$family" == 4 && "$ip" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ ]]; then echo "$ip"; return 0; fi
    if [[ "$family" == 6 && "$ip" =~ ^[0-9a-fA-F:]+$ && "$ip" == *:* ]]; then echo "$ip"; return 0; fi
  done
  return 1
}

update_record() {
  local type="$1" name="$2" ip="$3"
  local cache="$CACHE_DIR/${type}-${name}"

  if [[ -f "$cache" && "$(cat "$cache")" == "$ip" ]]; then
    log "$type $name unchanged ($ip, cached)"
    return 0
  fi

  local resp id current payload
  resp="$(cf GET "/zones/$CF_ZONE_ID/dns_records?type=$type&name=$name")"
  if ! grep -q '"success":true' <<<"$resp"; then
    log "ERROR listing $type $name: $resp"
    return 1
  fi
  id="$(json_field id <<<"$resp" || true)"
  current="$(json_field content <<<"$resp" || true)"
  payload="{\"type\":\"$type\",\"name\":\"$name\",\"content\":\"$ip\",\"ttl\":$CF_TTL,\"proxied\":$CF_PROXIED,\"comment\":\"tushara ddns\"}"

  if [[ -z "$id" ]]; then
    resp="$(cf POST "/zones/$CF_ZONE_ID/dns_records" "$payload")"
    action="created"
  elif [[ "$current" != "$ip" ]]; then
    resp="$(cf PATCH "/zones/$CF_ZONE_ID/dns_records/$id" "$payload")"
    action="updated ($current -> $ip)"
  else
    echo "$ip" >"$cache"
    log "$type $name already $ip"
    return 0
  fi

  if grep -q '"success":true' <<<"$resp"; then
    echo "$ip" >"$cache"
    log "$type $name $action"
  else
    log "ERROR updating $type $name: $resp"
    return 1
  fi
}

main() {
  local failures=0 ip4 ip6=""
  ip4="$(public_ip 4)" || { log "ERROR could not determine public IPv4"; exit 1; }
  if [[ "$CF_IPV6" == "true" ]]; then
    ip6="$(public_ip 6)" || log "WARN no public IPv6 detected; skipping AAAA"
  fi

  IFS=',' read -r -a names <<<"$CF_RECORD_NAMES"
  for raw in "${names[@]}"; do
    name="$(echo "$raw" | tr -d '[:space:]')"
    [[ -z "$name" ]] && continue
    update_record A "$name" "$ip4" || failures=$((failures + 1))
    if [[ -n "$ip6" ]]; then
      update_record AAAA "$name" "$ip6" || failures=$((failures + 1))
    fi
  done

  if (( failures > 0 )); then
    log "finished with $failures failure(s)"
    exit 1
  fi
  log "done"
}

main "$@"
