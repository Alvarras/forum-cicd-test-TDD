FROM node:22-alpine

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install --omit=dev

COPY src/ ./src/
COPY migrations/ ./migrations/

EXPOSE 5000

ENV NODE_ENV=production

CMD ["sh", "-c", "npm run migrate -- up && npm start"]
