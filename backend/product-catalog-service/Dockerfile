# backend/product-catalog-service/Dockerfile
# Dev Dockerfile (runs npm run dev)

FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 3002

CMD ["npm", "run", "dev"]
