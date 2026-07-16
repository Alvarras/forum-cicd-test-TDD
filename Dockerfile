FROM node:22-alpine

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci --only=production

COPY src/ ./src/
COPY migrations/ ./migrations/

EXPOSE 5000

ENV NODE_ENV=production

CMD ["sh", "-c", "npm run migrate -- up && npm start"]
