# syntax=docker/dockerfile:1.7

ARG NODE_VERSION=26-alpine

FROM node:${NODE_VERSION} AS build

WORKDIR /workspace

RUN npm install --global 'npm@^12.0.0'

COPY . .

ARG BUILD_APP_HASH

RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=true npm ci

RUN npm run build --workspace @available-pictures/error

FROM nginxinc/nginx-unprivileged:alpine AS runtime

COPY --from=build /workspace/apps/error/dist/ /usr/share/nginx/html/
COPY apps/error/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 30150