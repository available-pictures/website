# syntax=docker/dockerfile:1.7
# Builder: installs deps and builds the project
# Runner: lightweight node runtime with production files only
ARG NODE_VERSION=26-alpine

# ---------- BUILDER: build artifacts ----------
FROM node:${NODE_VERSION} AS builder

WORKDIR /workspace

RUN npm install --global 'npm@^12.0.0'

COPY . .

ARG BUILD_APP_USE_FS=true
ARG BUILD_APP_USE_LLM=true

ENV BUILD_APP_USE_FS=${BUILD_APP_USE_FS} \
    BUILD_APP_USE_LLM=${BUILD_APP_USE_LLM}

# https://github.com/npm/cli/issues/4828
RUN rm -rf node_modules package-lock.json
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=true npm install
RUN npm run build --workspace @available-pictures/website

# ---------- DEPS: runtime dependencies separate image ----------
FROM node:${NODE_VERSION} AS deps

WORKDIR /workspace

RUN npm install --global 'npm@^12.0.0'

COPY . .

# https://github.com/npm/cli/issues/4828
RUN rm -rf node_modules apps/web/node_modules package-lock.json
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=true \
    npm install --omit=dev --workspace=apps/web --include-workspace-root=false

# ---------- RUNTIME: minimal start image ----------
FROM node:${NODE_VERSION} AS runner

ENV HOST=0.0.0.0 \
    NODE_ENV=production \
    PORT=30100

WORKDIR /app

COPY --from=deps /workspace/node_modules ./node_modules
COPY --from=deps /workspace/apps/web/node_modules ./apps/web/node_modules
COPY --from=builder /workspace/packages ./packages
COPY --from=builder /workspace/apps/web/package.json ./apps/web/package.json
COPY --from=builder /workspace/apps/web/dist ./apps/web/dist

WORKDIR /app/apps/web

RUN mkdir -p .astro && chown node:node .astro

USER node

EXPOSE 30100

CMD ["node", "dist/server/entry.mjs"]
