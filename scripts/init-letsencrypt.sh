#!/usr/bin/env bash
# First-time TLS bootstrap: obtains one SAN certificate for
# [YOUR_PRIMARY_DOMAIN], www.[YOUR_PRIMARY_DOMAIN] and [YOUR_MERCH_SUBDOMAIN]
# using certbot's standalone server on :80 (run BEFORE nginx is started).
# Renewals afterwards are handled by the `certbot` compose service (webroot).
set -euo pipefail

cd "$(dirname "$0")/.."
set -a
# shellcheck disable=SC1091
. ./.env
set +a

: "${PRIMARY_DOMAIN:?}" "${MERCH_DOMAIN:?}" "${LETSENCRYPT_EMAIL:?}"

if [[ -d "deploy/certbot/conf/live/$PRIMARY_DOMAIN" ]]; then
  echo "Certificate for $PRIMARY_DOMAIN already exists; nothing to do."
  exit 0
fi

mkdir -p deploy/certbot/conf deploy/certbot/www
docker compose stop nginx 2>/dev/null || true

docker run --rm -p 80:80 \
  -v "$PWD/deploy/certbot/conf:/etc/letsencrypt" \
  certbot/certbot:v2.11.0 certonly --standalone \
  --non-interactive --agree-tos --email "$LETSENCRYPT_EMAIL" \
  --cert-name "$PRIMARY_DOMAIN" \
  -d "$PRIMARY_DOMAIN" -d "www.$PRIMARY_DOMAIN" -d "$MERCH_DOMAIN"

echo "Certificate issued. Start the stack with: docker compose up -d"
