FROM node:22-alpine
WORKDIR /app

# Install backend deps
COPY server/package.json server/package-lock.json* ./server/
RUN cd server && npm ci --production

# Install client deps and build
COPY client/package.json client/package-lock.json* ./client/
RUN cd client && npm ci && npm run build

# Copy source
COPY server/ ./server/
COPY client/dist/ ./client/dist/

# Create data dir
RUN mkdir -p /app/server/data

EXPOSE 3000
CMD ["node", "server/index.js"]
