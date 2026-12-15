# Uma imagem para todos os containers Node (web, websocket, workers, mcp, command e o compilador do Vite).
# Cada container muda só o "command" no docker-compose.yml.
FROM node:24-bookworm-slim

# netcat: para o teste de rede do README (nc -zv postgres_host 5432 de dentro do nodeweb)
RUN apt-get update \
    && apt-get install -y --no-install-recommends netcat-openbsd \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Dependências em tempo de build (inclui o vite e o typescript, usados pelo compilador)
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# O código vai para dentro da imagem (o .dockerignore deixa de fora .env, node_modules e public/)
COPY . .

CMD ["node", "_web.js"]
