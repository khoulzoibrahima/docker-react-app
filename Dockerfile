# Dockerfile (déjà à la racine normalement)
FROM node:22-alpine AS builder
WORKDIR /app

COPY frontend/package*.json ./frontend/
RUN cd frontend && npm install
COPY frontend/src ./frontend/src
COPY frontend/public ./frontend/public
COPY frontend/index.html ./frontend/
COPY frontend/vite.config.js ./frontend/
RUN cd frontend && npm run build

FROM node:22-alpine
WORKDIR /app

COPY backend/package*.json ./backend/
RUN cd backend && npm install --production
COPY backend/server.js ./backend/

COPY --from=builder /app/frontend/dist ./frontend/dist

EXPOSE 3000
CMD ["node", "backend/server.js"]