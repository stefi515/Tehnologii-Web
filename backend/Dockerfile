FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production

# Întâi dependențele: stratul rămâne în cache cât timp package*.json nu se schimbă
COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src

# Folderul pentru pozele încărcate (în compose e montat volumul uploads)
RUN mkdir -p uploads && chown node:node uploads

# Nu rula ca root în container
USER node
EXPOSE 3001
CMD ["node", "src/server.js"]
