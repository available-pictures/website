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
RUN npm run build --workspace @available-pictures/web

# ---------- RUNTIME: minimal start image ----------
FROM node:${NODE_VERSION} AS runner

ENV HOST=0.0.0.0 \
    NODE_ENV=production \
    PORT=30100

WORKDIR /app

WORKDIR /app/apps/web

COPY --from=builder --chown=node:node /workspace/apps/web/dist ./dist
COPY --from=builder --chown=node:node /workspace/node_modules/@takumi-rs ./dist/node_modules/@takumi-rs

RUN mkdir -p .astro && chown node:node .astro

USER node

EXPOSE 30100

CMD ["node", "dist/server/entry.mjs"]
