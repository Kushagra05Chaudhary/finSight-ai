# ======================================================
# FinSight AI Frontend — Dockerfile (Development)
# ======================================================
FROM node:20-alpine

WORKDIR /app

# Install dependencies first (layer cache optimisation)
COPY package.json ./
RUN npm install

# Copy application source
COPY . .

EXPOSE 5173

# Start Vite dev server listening on all interfaces
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
