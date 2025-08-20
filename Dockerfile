# your node version
FROM node:20-alpine AS deps-prod

WORKDIR /app

RUN corepack enable && corepack prepare yarn@1.22.19 --activate
COPY package.json .

RUN yarn install --production

FROM deps-prod AS build

RUN corepack enable && corepack prepare yarn@1.22.19 --activate
COPY . .

RUN yarn install
RUN yarn build

FROM node:20-alpine AS prod

WORKDIR /app

COPY --from=build /app/package.json .
COPY --from=deps-prod /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/service-account.json ./service-account.json