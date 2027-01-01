# Tushara: band website and merch store

One Next.js 15 (App Router) deployment that serves two hosts:

| Host | Serves | Route tree |
| --- | --- | --- |
| `[YOUR_PRIMARY_DOMAIN]` | Band website: home, about, releases, contact, FAQ, legal | `src/app/(site)/*` |
| `[YOUR_MERCH_SUBDOMAIN]` | Merch store: catalogue, cart, PhonePe checkout, order tracking, admin | `src/app/shop/*` (rewritten by `src/middleware.ts`) |

**Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS, Framer Motion, Lucide, PostgreSQL 16 with Prisma and Row Level Security, Auth.js v5 (Google OAuth), PhonePe PG v1 Standard Checkout, Resend, Discord webhooks, Docker, Nginx, GitHub Actions, and Cloudflare.

---

## Directory structure

```
.
├── .github/workflows/deploy.yml      CI (lint, typecheck, test, build) -> GHCR images -> SSH deploy
├── deploy/
│   ├── nginx/templates/nginx.conf.template   nginx.conf (envsubst: PRIMARY_DOMAIN / MERCH_DOMAIN)
│   └── postgres/init-app-role.sh             creates least-privilege runtime role `tushara_app`
├── prisma/
│   ├── schema.prisma                 data model (Auth.js, catalogue, orders, audit events)
│   ├── migrations/                   SQL migrations (prisma migrate deploy)
│   ├── rls.sql                       Row Level Security policies (idempotent)
│   └── seed.ts                       sample products
├── scripts/
│   ├── cloudflare-ddns.sh            dynamic-IP DNS updater (A / AAAA)
│   └── init-letsencrypt.sh           first-time TLS certificate
├── src/
│   ├── app/
│   │   ├── (site)/                   primary domain pages
│   │   ├── shop/                     merch subdomain pages (+ admin)
│   │   ├── api/                      auth, csrf, contact, checkout, webhooks, health
│   │   ├── sitemap.ts / robots.ts    host-aware, dynamic
│   │   └── layout.tsx                fonts, theme bootstrap, scroll UI
│   ├── components/                   layout, home, about, music, shop, admin, ui
│   ├── content/                      members, releases (lyrics + stories), FAQ
│   ├── lib/                          db (RLS), orders, payments, notify, security, seo
│   ├── auth.ts / auth.config.ts      Auth.js (Node / edge-safe split)
│   └── middleware.ts                 host routing, auth gates, nonce CSP
├── tests/                            vitest: PhonePe checksums, security helpers
├── Dockerfile                        deps -> builder -> migrator -> runner (standalone)
└── docker-compose.yml                nginx + app + migrate + postgres + certbot
```

---

## Local development

```bash
cp .env.example .env
```

Set at least the following in `.env` (both Next.js and the Prisma CLI read it):

```
PRIMARY_DOMAIN=localhost:3000
MERCH_DOMAIN=shop.localhost:3000
NEXT_PUBLIC_PRIMARY_DOMAIN=localhost:3000
NEXT_PUBLIC_MERCH_DOMAIN=shop.localhost:3000
NEXT_PUBLIC_PROTOCOL=http
AUTH_URL=http://shop.localhost:3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/tushara
```

```bash
docker run -d --name tushara-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=tushara -p 5432:5432 postgres:16-alpine
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

* Band site: http://localhost:3000
* Merch store: http://shop.localhost:3000 (Chrome and Firefox resolve `*.localhost` automatically)
* Google OAuth redirect URI for dev: `http://shop.localhost:3000/api/auth/callback/google`

> Locally you connect as the `postgres` superuser, which **bypasses RLS**. To exercise the policies, create the `tushara_app` role (`deploy/postgres/init-app-role.sh`), run `npm run db:rls`, and point `DATABASE_URL` at that role.

```bash
npm run lint && npm run typecheck && npm test
```

---

## Production deployment

1. **DNS.** Create A records for `[YOUR_PRIMARY_DOMAIN]`, `www.[YOUR_PRIMARY_DOMAIN]` and `[YOUR_MERCH_SUBDOMAIN]`. On a dynamic IP, schedule `scripts/cloudflare-ddns.sh` with cron (see the header of the script).
2. **Server.** Install Docker, then copy the repository (or let CI upload the stack) to `/opt/tushara`.
3. **Environment.** Run `cp .env.example .env` and replace every `[PLACEHOLDER]`. Inside compose, `DB_HOST` must be `db`.
4. **TLS.** Run `./scripts/init-letsencrypt.sh`.
5. **Start.** Run `docker compose up -d --build`. The `migrate` container applies the migrations and `prisma/rls.sql` before `app` starts. Set `SEED_ON_DEPLOY=true` once to load the sample products.

Make the scripts executable: `chmod +x scripts/*.sh deploy/postgres/*.sh`. If you commit them from Windows, also run `git update-index --chmod=+x <file>`.

### GitHub Actions configuration

| Kind | Name | Purpose |
| --- | --- | --- |
| Variable | `PRIMARY_DOMAIN`, `MERCH_DOMAIN` | Build-time `NEXT_PUBLIC_*` values |
| Variable | `DEPLOY_PATH` | Defaults to `/opt/tushara` |
| Secret | `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_PORT` | SSH target |
| Secret | `GHCR_PULL_TOKEN` | PAT with `read:packages`, used by the server to pull images |

Set `APP_IMAGE=ghcr.io/<owner>/<repo>` and `MIGRATOR_IMAGE=ghcr.io/<owner>/<repo>-migrator` in the server `.env`.

### Third-party setup

* **Google OAuth:** in Google Cloud Console, add the redirect URI `https://[YOUR_MERCH_SUBDOMAIN]/api/auth/callback/google`.
* **PhonePe:** register the callback `https://[YOUR_MERCH_SUBDOMAIN]/api/webhooks/phonepe`. Use the UAT host until you go live.
* **Resend:** verify the sending domain used in `EMAIL_FROM`.
* **Discord:** create a webhook in a private channel and set `DISCORD_WEBHOOK_URL`.

---

## Security model

| Concern | Implementation |
| --- | --- |
| SQL injection | Prisma parameterised queries only. The single raw query (`set_config`) uses a tagged template with bound parameters. |
| Row Level Security | `prisma/rls.sql` applies `FORCE ROW LEVEL SECURITY` to `Order`, `OrderItem` and `OrderEvent`. The app connects as the non-owner `tushara_app` role, and `withRls()` sets transaction-local `app.role` / `app.user_id`. Customers can only `SELECT` their own rows. |
| AuthN / AuthZ | Google OAuth (Auth.js). Admin rights come from the `ADMIN_EMAILS` whitelist or `User.role = ADMIN`, re-checked against the DB on every admin render and action, not trusted from the JWT. `/admin` is guarded in middleware, in the layout, and in every server action. |
| CSRF | Signed double-submit token (`/api/csrf`) in an HttpOnly, Secure, SameSite=Strict cookie, plus an `x-csrf-token` header and an Origin allow-list on all state-changing endpoints and admin actions. |
| XSS | zod validation and sanitisation on input, React escaping on output, `escapeHtml` for emails, and a per-request nonce CSP with `strict-dynamic`. |
| Rate limiting | Sliding-window log in the app (contact 5 per 10 min, checkout 10 per min, webhook, csrf) plus nginx `limit_req` / `limit_conn`. |
| Cookies | Session cookie: `__Secure-`, HttpOnly, Secure, SameSite=Strict. OAuth handshake cookies stay Lax, as OAuth requires. `/continue` restores the Strict session after cross-site redirects from Google and PhonePe. |
| Headers | HSTS (preload), `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy, COOP, and CSP. |
| Payments | PhonePe `X-VERIFY` SHA256 checksum on pay and status requests. Webhook signatures are verified in constant time before the payload is decoded, the merchant ID and amount are checked, transitions are idempotent, and the server-side status API is the fallback. |
| Error masking | `PublicError` messages only. Everything else returns a generic message with a reference ID, and stack traces stay in JSON server logs. |
| Containers | Non-root, read-only filesystem, `cap_drop: ALL`, `no-new-privileges`, and the DB on an internal network. |

## Order lifecycle

```
PENDING_PAYMENT --(PhonePe webhook / status API)--> PAID --------------> email: confirmation
PAID   --[1 Verified]--[2 Placed on vendor]--[3 Printing]--> IN_PRODUCTION --> email: in production
IN_PRODUCTION --[4 Tracking received]--> SHIPPED
SHIPPED --[5 Notified customer]--> email: shipped + tracking --[Mark delivered]--> DELIVERED
PENDING_PAYMENT --(failure)--> PAYMENT_FAILED (stock released)
```

The customer portal at `/orders/[id]` shows **Order Placed, then In Production, then Shipped, then Delivered**, with the courier and tracking number.

## Media assets to supply (`public/media/`)

Images should be WebP. Missing files render as dark placeholders.

| Path | Use |
| --- | --- |
| `hero.webm`, `hero.mp4`, `hero-poster.webp` | Home hero background video and its poster |
| `og-default.webp` (1200x630) | Social share image |
| `band-wide.webp` | About page full-width image |
| `members/{sharan,shreyas,mihir,abhyas,arjun,kaza}.webp` | Member portraits (4:5) |
| `releases/{afterglow,salt-and-static,monolith}.webp` | Release artwork (square) |
| `releases/afterglow-detail-1.webp`, `afterglow-detail-2.webp` | Artwork grid crops |
| `audio/afterglow-preview.mp3` | 30-second preview |
| `merch/*.webp` | Product photography (see `prisma/seed.ts`) |

Placeholders still to replace in content: `[MANAGEMENT_PHONE]` on the contact page, the social URLs in `src/lib/site.ts`, and the streaming URLs in `src/content/releases.ts`.
