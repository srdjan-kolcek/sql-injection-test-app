FROM node:18-alpine

WORKDIR /app

# Instalacija zavislosti
COPY package*.json ./
RUN npm install

# Kopiranje source koda
COPY . .

# Expose port
EXPOSE 3000

# Start aplikacije
CMD ["npm", "start"]
