FROM node:22-bookworm-slim

WORKDIR /app

RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    openssl \
    ca-certificates && \
    rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

RUN npm run generate && npm run build

RUN mkdir -p /app/uploads/buildings && \
    chown -R node:node /app/uploads/buildings

USER node

EXPOSE 5000

CMD ["sh", "-c", "npm run migrate && exec npm start"]
