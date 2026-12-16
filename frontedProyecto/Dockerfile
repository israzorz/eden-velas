# Frontend Edén Velas · React + Vite → estático servido por nginx
FROM node:22-alpine AS build

WORKDIR /app

# Inyectada desde docker-compose (build-arg). Vite la pega en el JS al construir.
ARG VITE_API_URL=http://localhost:3001/api
ENV VITE_API_URL=$VITE_API_URL

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# --- Etapa final: solo los archivos estáticos + nginx ---
FROM nginx:1.27-alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
