# Backend Edén Velas · NestJS + TypeORM + MySQL
# Se construye con TODAS las dependencias (incluye las de desarrollo)
# porque el seeder corre con ts-node: npm run seed
FROM node:22-alpine

WORKDIR /app

# 1) Dependencias (capa cacheada: solo se repite si cambia package.json)
COPY package*.json ./
RUN npm ci

# 2) Código fuente y build de producción
COPY . .
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/main"]
