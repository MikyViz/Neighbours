FROM node:20-alpine AS base

# Backend build stage
FROM base AS backend-builder
WORKDIR /app
COPY apps/backend/package*.json ./apps/backend/
COPY package*.json ./
RUN npm ci
COPY apps/backend ./apps/backend
WORKDIR /app/apps/backend
RUN npm run build

# Backend production stage
FROM base AS backend
WORKDIR /app
COPY --from=backend-builder /app/apps/backend/dist ./dist
COPY --from=backend-builder /app/apps/backend/package*.json ./
RUN npm ci --only=production
EXPOSE 3001
CMD ["node", "dist/main.js"]
