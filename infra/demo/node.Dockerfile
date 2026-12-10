FROM node:24.24.0-trixie-slim

WORKDIR /app

COPY --chown=node:node . .

RUN npm ci --ignore-scripts && chown -R node:node /app

USER node
