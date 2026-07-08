FROM node:20-alpine

WORKDIR /app

# Copy dependency configs
COPY package.json ./

# Install dependencies
RUN npm install

# Copy application source
COPY . .

# Expose port
EXPOSE 3000

# Start development server
CMD ["npm", "run", "dev"]
