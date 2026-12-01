# syntax=docker/dockerfile:1.7

ARG NODE_VERSION=26-alpine

FROM node:${NODE_VERSION} AS build

WORKDIR /workspace

RUN npm install --global npm@">=12.0.0"

COPY . .

ARG BUILD_APP_USE_FS=true
ARG BUILD_APP_USE_LLM=true

ENV BUILD_APP_USE_FS=${BUILD_APP_USE_FS} \
    BUILD_APP_USE_LLM=${BUILD_APP_USE_LLM}

RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=true npm ci
RUN npm run build --workspace @available-pictures/website
RUN npm prune --omit=dev

FROM node:${NODE_VERSION} AS runtime

ARG BUILD_APP_USE_FS=true

ENV BUILD_APP_USE_FS=${BUILD_APP_USE_FS} \
    HOST=0.0.0.0 \
    NODE_ENV=production \
    PORT=30100

WORKDIR /app

COPY --from=build /workspace/node_modules ./node_modules
COPY --from=build /workspace/packages ./packages
COPY --from=build /workspace/apps/web/node_modules ./apps/web/node_modules
COPY --from=build /workspace/apps/web/package.json ./apps/web/package.json
COPY --from=build /workspace/apps/web/dist ./apps/web/dist

WORKDIR /app/apps/web

RUN mkdir -p .astro && chown node:node .astro

USER node

EXPOSE 30100

CMD ["node", "dist/server/entry.mjs"]
