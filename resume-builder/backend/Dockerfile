# ---- Backend (Express API) ----
FROM node:20-alpine

WORKDIR /app

# Install dependencies first (cached unless package.json changes)
COPY package*.json ./
RUN npm install --omit=dev

# Copy the source code
COPY src ./src

ENV NODE_ENV=production
EXPOSE 5000

CMD ["node", "src/server.js"]
