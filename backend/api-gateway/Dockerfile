# backend/api-gateway/Dockerfile
# Dev Dockerfile (runs npm run dev)

FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 4000

CMD ["npm", "run", "dev"]
