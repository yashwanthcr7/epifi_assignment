FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN apk add --no-cache python3 make g++ \
    && npm install

COPY . .

RUN mkdir -p /app/data

EXPOSE 4000

CMD ["npm", "start"]
