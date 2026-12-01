# CINEVERSE — frontend (React + Vite, servido por nginx)
# Build: docker build -f frontend/Dockerfile .  (contexto = raiz do repo)
# O docker-compose.yml já usa este arquivo no profile "full".
# VITE_API_URL é resolvida em tempo de BUILD (o Vite embute o valor no bundle):
# passe com --build-arg VITE_API_URL=http://localhost:4000/api
FROM node:20-slim AS build
WORKDIR /app
ARG VITE_API_URL=http://localhost:4000/api
ENV VITE_API_URL=$VITE_API_URL

COPY package.json package-lock.json ./
COPY frontend/package.json frontend/
RUN npm ci

COPY frontend/ frontend/
RUN npm run build --workspace=frontend

FROM nginx:alpine
COPY --from=build /app/frontend/dist /usr/share/nginx/html
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 5173
CMD ["nginx", "-g", "daemon off;"]
