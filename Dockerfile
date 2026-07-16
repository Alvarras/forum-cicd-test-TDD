FROM node:22-slim

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci --omit=dev

COPY src/ ./src/
COPY migrations/ ./migrations/

EXPOSE 5000

ENV NODE_ENV=production

CMD ["sh", "-c", "npm run migrate -- up && npm start"]
