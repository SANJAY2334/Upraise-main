# ───────────────────────────────────────────────────────────────────────────────
# BUILD STAGE
# ───────────────────────────────────────────────────────────────────────────────
FROM node:24-alpine AS builder

WORKDIR /app

ENV HUSKY=0

# Copy dependency manifests
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci

# Copy application source
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build frontend + backend
RUN npm run build


# ───────────────────────────────────────────────────────────────────────────────
# PRODUCTION DEPENDENCIES STAGE
# ───────────────────────────────────────────────────────────────────────────────
FROM builder AS prod-deps

RUN cp -r node_modules/.prisma /tmp/.prisma-client && \
    npm prune --omit=dev && \
    rm -rf node_modules/.prisma && \
    mv /tmp/.prisma-client node_modules/.prisma


# ───────────────────────────────────────────────────────────────────────────────
# RUNTIME STAGE
# ───────────────────────────────────────────────────────────────────────────────
FROM node:24-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000
ENV HUSKY=0

# Create non-root user
RUN addgroup -S nodejs && \
    adduser -S uprise -G nodejs

# Copy package metadata
COPY package*.json ./

# Copy production-only dependencies (with generated Prisma client)
COPY --from=prod-deps /app/node_modules ./node_modules

# Copy Prisma schema & migrations
COPY --from=builder /app/prisma ./prisma

# Copy compiled frontend and backend build output
COPY --from=builder /app/dist ./dist

RUN chown -R uprise:nodejs /app

USER uprise

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 4000) + '/healthz').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# Run database migrations as a dedicated release/init step (see docker-compose.yml `migrate` service)
CMD ["node", "dist/server/index.js"]
