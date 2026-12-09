FROM node:24-alpine3.24 AS build
WORKDIR /app

RUN apk add --no-cache git
RUN corepack enable && corepack prepare yarn@1.22.22 --activate
COPY package.json yarn.lock ./

# Provide private registry auth at build time
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc yarn install --frozen-lockfile

COPY . .

ARG BASE_PATH=
RUN BASE_PATH=$BASE_PATH yarn build

FROM nginx/nginx-unprivileged:1.31.9-alpine3.24 AS runtime
USER root
# Henter sikkerhetsfikser i Alpine-pakkene (busybox, openssl, libxml2) som basen mangler
RUN apk upgrade --no-cache && apk add --no-cache gettext
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY docker-entrypoint.sh /docker-entrypoint.sh
COPY --from=build /app/dist /usr/share/nginx/html
RUN chmod +x /docker-entrypoint.sh

USER 150

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://localhost/ || exit 1

CMD ["/docker-entrypoint.sh"]