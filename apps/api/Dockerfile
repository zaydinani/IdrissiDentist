# API image. Build from the repository root (the API uses the shared workspace package):
#   docker build -f apps/api/Dockerfile -t idrissi-api .
# Run migrations once per release: docker run --rm --env-file .env idrissi-api npx prisma migrate deploy
FROM node:22-alpine AS deps
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
RUN npm ci --workspace apps/api --workspace packages/shared --include-workspace-root=false

FROM node:22-alpine
WORKDIR /repo
ENV NODE_ENV=production
COPY --from=deps /repo/node_modules ./node_modules
COPY package.json ./
COPY packages/shared packages/shared
COPY apps/api apps/api
WORKDIR /repo/apps/api
RUN npx prisma generate
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:4000/health || exit 1
CMD ["npx", "tsx", "src/server.ts"]
