# =============================================================================
# AI Sprint Planning Assistant - Backend Dockerfile
# Multi-stage build: TypeScript compile → Production runtime
# =============================================================================

# ---------------------------------------------------------------------------
# Stage 1: Build TypeScript and generate Prisma client
# ---------------------------------------------------------------------------
FROM node:20-alpine AS builder

WORKDIR /app

# Install OpenSSL for Prisma engine compatibility
RUN apk add --no-cache openssl

# Copy package files first for better layer caching
COPY backend/package.json backend/package-lock.json* ./

# Install all dependencies (including devDependencies for build)
RUN npm ci

# Copy Prisma schema and generate client
COPY backend/prisma/ ./prisma/
RUN npx prisma generate

# Copy shared types and constants
COPY shared/ ../shared/

# Copy backend source code
COPY backend/ .

# Compile TypeScript to JavaScript
RUN npm run build

# ---------------------------------------------------------------------------
# Stage 2: Production runtime
# ---------------------------------------------------------------------------
FROM node:20-alpine AS production

WORKDIR /app

# Install OpenSSL for Prisma engine compatibility
RUN apk add --no-cache openssl dumb-init

# Create non-root user for security
RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup

# Copy package files and install production dependencies only
COPY backend/package.json backend/package-lock.json* ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy Prisma schema and generated client from builder
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

# Copy compiled JavaScript from builder
COPY --from=builder /app/dist ./dist

# Copy shared types (compiled)
COPY --from=builder /app/../shared ../shared

# Create models directory for TensorFlow
RUN mkdir -p ./models && chown -R appuser:appgroup ./models

# Set environment defaults
ENV NODE_ENV=production
ENV PORT=5000
ENV TF_MODEL_PATH=./models

# Switch to non-root user
USER appuser

# Healthcheck
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:5000/api/health || exit 1

EXPOSE 5000

# Run migrations then start the server
# dumb-init ensures proper signal handling for Node.js in containers
CMD ["dumb-init", "sh", "-c", "npx prisma migrate deploy && node dist/index.js"]
