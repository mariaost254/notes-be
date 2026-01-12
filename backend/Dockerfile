FROM node:20-alpine

WORKDIR /app

# Install dependencies for development
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Expose port
EXPOSE 3000

# Start with hot reload using nodemon or ts-node-dev
CMD ["npm", "run", "dev"]