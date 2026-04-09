# backend/user-service/Dockerfile
# Dev Dockerfile (runs npm run dev)

FROM node:20-alpine

WORKDIR /app

# Install dependencies (including devDependencies)
COPY package*.json ./
RUN npm ci

# Copy source
COPY . .

EXPOSE 3001

# Start in dev mode (hot reload if configured)
CMD ["npm", "run", "dev"]
