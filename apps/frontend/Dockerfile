FROM node:20-alpine AS base

# Frontend build stage
FROM base AS frontend-builder
WORKDIR /app
COPY apps/frontend/package*.json ./apps/frontend/
COPY package*.json ./
RUN npm ci
COPY apps/frontend ./apps/frontend
WORKDIR /app/apps/frontend
RUN npm run build

# Frontend production stage
FROM base AS frontend
WORKDIR /app
COPY --from=frontend-builder /app/apps/frontend/.next ./.next
COPY --from=frontend-builder /app/apps/frontend/public ./public
COPY --from=frontend-builder /app/apps/frontend/package*.json ./
RUN npm ci --only=production
EXPOSE 3000
CMD ["npm", "start"]
