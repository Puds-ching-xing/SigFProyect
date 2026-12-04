FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json backend/package.json
COPY web/package.json web/package.json
RUN npm ci
COPY backend backend
RUN npm run build -w backend

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY backend/package.json backend/package.json
COPY web/package.json web/package.json
RUN npm ci --omit=dev
COPY --from=build /app/backend/dist backend/dist
COPY backend/data backend/data
COPY backend/migrations backend/migrations
RUN mkdir -p backend/storage && chown -R node:node backend/storage
USER node
EXPOSE 3001
CMD ["sh", "-c", "if [ -n \"$DATABASE_URL\" ]; then npm run db:migrate:production -w backend && npm run db:seed:production -w backend || exit 1; fi; npm run start -w backend"]
