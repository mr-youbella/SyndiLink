FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG NEXT_PUBLIC_BUILDINGS_WS_ORIGIN
ENV NEXT_PUBLIC_BUILDINGS_WS_ORIGIN=$NEXT_PUBLIC_BUILDINGS_WS_ORIGIN

RUN npm run build && chown -R node:node .next

ENV NODE_ENV=production

USER node

EXPOSE 3000

CMD ["npm", "run", "start", "--", "--hostname", "0.0.0.0"]
