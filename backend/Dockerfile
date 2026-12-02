FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
RUN npm prune --omit=dev
RUN mkdir -p /app/storage && chown -R node:node /app/storage
USER node
ENV NODE_ENV=production
EXPOSE 3001
CMD ["npm","start"]
