# English comment: Dev Dockerfile for React/Vite frontend with hot-reload
FROM node:20-alpine

WORKDIR /app

# English comment: Install deps first for better layer caching
COPY package*.json ./
RUN npm ci

# English comment: Copy app sources (for initial build); in compose we also mount volume for live edits
COPY . .

EXPOSE 5173

# English comment: Run Vite dev server on all interfaces so the host browser can reach it
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]
