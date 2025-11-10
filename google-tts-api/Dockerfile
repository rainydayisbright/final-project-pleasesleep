FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY credential-service.js ./
COPY credentials/ ./credentials/

EXPOSE 8080

CMD ["node", "credential-service.js"]
