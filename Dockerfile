# =============================================================================
# Stage 1: Build Vite + TypeScript production bundle
# =============================================================================
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies cleanly using lockfile
COPY package.json package-lock.json ./
RUN npm ci

# Copy application source and run strict TypeScript + Vite production build
COPY . .
RUN npm run build

# =============================================================================
# Stage 2: Lightweight production runtime serving dist/ + Auth API
# =============================================================================
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080
ENV HOST=0.0.0.0

# Copy only the built bundle and zero-dependency Node server
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server/auth.mjs ./server/auth.mjs
COPY --from=builder /app/server/index.mjs ./server/index.mjs

# Run as non-root node user
RUN chown -R node:node /app
USER node

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/health || exit 1

CMD ["node", "server/index.mjs"]
