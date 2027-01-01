# syntax=docker/dockerfile:1.7
# =============================================================================
# Tushara - multi-stage build for Next.js standalone output
#
#   deps      -> installs all dependencies once (cached on lockfile)
#   builder   -> prisma generate + next build (standalone)
#   migrator  -> one-shot: prisma migrate deploy + RLS policies (+ optional seed)
#   runner    -> minimal, non-root runtime image (~150 MB)
#
# NEXT_PUBLIC_* values are inlined into the client bundle at build time, so
# they must be passed as build args.
# =============================================================================

ARG NODE_IMAGE=node:20.18-alpine3.20

# ---- base -------------------------------------------------------------------
FROM ${NODE_IMAGE} AS base
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# ---- deps -------------------------------------------------------------------
FROM base AS deps
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

# ---- builder ----------------------------------------------------------------
FROM base AS builder
ARG NEXT_PUBLIC_PRIMARY_DOMAIN
ARG NEXT_PUBLIC_MERCH_DOMAIN
ARG NEXT_PUBLIC_PROTOCOL=https
ENV NEXT_PUBLIC_PRIMARY_DOMAIN=${NEXT_PUBLIC_PRIMARY_DOMAIN} \
    NEXT_PUBLIC_MERCH_DOMAIN=${NEXT_PUBLIC_MERCH_DOMAIN} \
    NEXT_PUBLIC_PROTOCOL=${NEXT_PUBLIC_PROTOCOL} \
    NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate && npx next build

# ---- migrator ---------------------------------------------------------------
# Runs with the schema OWNER connection string (MIGRATION_DATABASE_URL).
FROM base AS migrator
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY prisma ./prisma
RUN npx prisma generate
CMD ["sh", "-c", "npx prisma migrate deploy && npm run db:rls && if [ \"$SEED_ON_DEPLOY\" = \"true\" ]; then npm run db:seed; fi"]

# ---- runner -----------------------------------------------------------------
FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health >/dev/null || exit 1

CMD ["node", "server.js"]
