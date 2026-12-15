FROM nginx:stable-alpine

# netcat: para o teste de rede do README (de dentro do Nginx, o Postgres NÃO é alcançável)
RUN apk add --no-cache netcat-openbsd

RUN rm /etc/nginx/conf.d/default.conf
COPY docker/nginx/default.conf /etc/nginx/conf.d/default.conf
