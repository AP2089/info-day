FROM node:22-alpine AS build
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
RUN npm ci -w @info-day/api --ignore-scripts
COPY apps/api apps/api
RUN npm run build -w @info-day/api

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
RUN npm ci -w @info-day/api --omit=dev --ignore-scripts && npm cache clean --force
# Загрузчик примеров ищет data/ рядом с dist/, как и в исходниках.
COPY --from=build /repo/apps/api/dist apps/api/dist
COPY apps/api/data apps/api/data
WORKDIR /app/apps/api
EXPOSE 3001
CMD ["node", "dist/index.js"]
