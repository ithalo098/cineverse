# CINEVERSE — backend (Node + Express + Prisma)
# Build: docker build -f backend/Dockerfile .  (contexto = raiz do repo)
# O docker-compose.yml já usa este arquivo no profile "full".
FROM node:20-slim
WORKDIR /app

COPY package.json package-lock.json ./
COPY backend/package.json backend/
RUN npm ci

COPY backend/ backend/
RUN npm run build --workspace=backend

EXPOSE 4000
CMD ["node", "backend/dist/index.js"]
