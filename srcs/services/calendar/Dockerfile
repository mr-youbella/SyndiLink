FROM node:22-bookworm-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run generate && npm run build

ENV NODE_ENV=production

USER node

EXPOSE 4000

CMD ["sh", "-c", "npm run migrate && exec node dist/server.js"]
