FROM node:20-bookworm-slim AS dependencies

WORKDIR /app/backend

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY api-gateway/package.json ./api-gateway/package.json
COPY services/announcement-service/package.json ./services/announcement-service/package.json
COPY services/auth-service/package.json ./services/auth-service/package.json
COPY services/department-service/package.json ./services/department-service/package.json
COPY services/issue-service/package.json ./services/issue-service/package.json
COPY services/notification-service/package.json ./services/notification-service/package.json
COPY services/user-service/package.json ./services/user-service/package.json

RUN npm ci --omit=dev --no-audit --no-fund

FROM node:20-bookworm-slim AS runtime

ENV NODE_ENV=production
WORKDIR /app/backend

COPY --from=dependencies /app/backend/node_modules ./node_modules
COPY package.json ecosystem.config.cjs ./
COPY api-gateway ./api-gateway
COPY services/announcement-service ./services/announcement-service
COPY services/auth-service ./services/auth-service
COPY services/department-service ./services/department-service
COPY services/issue-service ./services/issue-service
COPY services/notification-service ./services/notification-service
COPY services/user-service ./services/user-service

USER node

EXPOSE 8000
CMD ["./node_modules/.bin/pm2-runtime", "ecosystem.config.cjs"]
