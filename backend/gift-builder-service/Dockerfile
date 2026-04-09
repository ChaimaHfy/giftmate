# backend/gift-builder-service/Dockerfile
# Dev Dockerfile (runs npm run dev)

FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 3004

CMD ["npm", "run", "dev"]
