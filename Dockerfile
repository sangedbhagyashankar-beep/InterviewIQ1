FROM node:22-alpine AS client
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client ./
RUN npm run build

FROM node:22-alpine
WORKDIR /app/server
ENV NODE_ENV=production
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server ./
COPY --from=client /app/client/dist ../client/dist
USER node
EXPOSE 8000
HEALTHCHECK CMD wget -qO- http://127.0.0.1:8000/api/health || exit 1
CMD ["node", "index.js"]
