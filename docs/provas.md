# Provas (geradas por scripts/provas.sh em 15/12/2026 17:55)

## Containers no ar

```
$ docker compose ps --format 'table {{.Service}}\t{{.Status}}\t{{.Ports}}'
SERVICE                           STATUS                       PORTS
elasticsearch-container           Up About an hour (healthy)   9200/tcp, 9300/tcp
grafana-container                 Up About an hour             0.0.0.0:3002->3000/tcp, [::]:3002->3000/tcp
nginx-container                   Up 24 minutes                0.0.0.0:8080->80/tcp, [::]:8080->80/tcp
nodemcp-container                 Up 24 minutes                0.0.0.0:3003->3003/tcp, [::]:3003->3003/tcp
nodevitecompiler-container        Up 24 minutes                
nodeweb-container                 Up 24 minutes                
nodewebsocket-container           Up 24 minutes                
nodeworkersavemessage-container   Up 24 minutes                
nodeworkersyncelastic-container   Up 24 minutes                
postgres-container                Up About an hour (healthy)   5432/tcp
prometheus-container              Up About an hour             9090/tcp
rabbitmq-container                Up About an hour (healthy)   4369/tcp, 5671-5672/tcp, 15671/tcp, 15691-15692/tcp, 25672/tcp, 127.0.0.1:15672->15672/tcp
redis-container                   Up About an hour (healthy)   6379/tcp
```

## Redes: quem está em cada uma (docker network inspect)

```
$ docker network inspect prova2_edge-network --format '{{range .Containers}}{{.Name}}{{"\n"}}{{end}}'
prova2-grafana-container-1
prova2-nginx-container-1
prova2-nodemcp-container-1
prova2-nodeweb-container-1
prova2-nodewebsocket-container-1
```
```
$ docker network inspect prova2_data-network --format '{{range .Containers}}{{.Name}}{{"\n"}}{{end}}'
prova2-rabbitmq-container-1
prova2-grafana-container-1
prova2-elasticsearch-container-1
prova2-prometheus-container-1
prova2-redis-container-1
prova2-nodeworkersavemessage-container-1
prova2-nodeworkersyncelastic-container-1
prova2-nodemcp-container-1
prova2-postgres-container-1
prova2-nodeweb-container-1
prova2-nodewebsocket-container-1
```

## Bancos escondidos: do host, a porta recusa (Postgres 5432, Elasticsearch 9200, Redis 6379)

```
$ nc -zv localhost 5432
nc: connect to localhost (127.0.0.1) port 5432 (tcp) failed: Connection refused
```
```
$ nc -zv localhost 9200
nc: connect to localhost (127.0.0.1) port 9200 (tcp) failed: Connection refused
```
```
$ nc -zv localhost 6379
nc: connect to localhost (127.0.0.1) port 6379 (tcp) failed: Connection refused
```

## De dentro do Nginx, o Postgres NÃO é alcançável (o Nginx não está na data-network)

```
$ docker compose exec -T nginx-container nc -zv -w 3 postgres_host 5432
nc: getaddrinfo for host "postgres_host" port 5432: Name does not resolve
```

## De dentro do nodeweb (a ponte), o Postgres conecta

```
$ docker compose exec -T nodeweb-container nc -zv -w 3 postgres_host 5432
Connection to postgres_host (172.21.0.5) 5432 port [tcp/*] succeeded!
```

## Sem token: 401

```
$ curl -s -i $BASE/api/me | head -1; curl -s $BASE/api/me
HTTP/1.1 401 Unauthorized
{"error":"Token ausente"}
```

## API contextual: GET /me com o cookie auth_token (sem password na resposta)

```
$ curl -s --cookie "auth_token=$TOKEN" $BASE/api/me | head -c 400
{"id":1,"name":"daniel","email":"teste@exemplo.com","picture":"1-df22a21e-1163-4091-8dec-6b1c2c16d6e4.webp","created_at":"2026-12-15T19:54:29.825Z","updated_at":"2026-12-15T20:02:25.056Z","addresses":[{"id":1,"id_user":1,"name":"Rua Sete de Setembro, 100","district":"Centro","city":"Atibaia","created_at":"2026-12-15T19:54:29.838Z","updated_at":"2026-12-15T19:54:29.838Z"},{"id":2,"id_user":1,"name"
```

## Cache Redis: criar um curso invalida a listagem; depois a mesma listagem duas vezes dá MISS e HIT

```
$ curl -s --cookie "auth_token=$TOKEN" -H 'Content-Type: application/json' -d '{"name":"Curso da Prova $$","professor":"Teste"}' $BASE/api/courses > /tmp/curso-prova.json; echo 'POST /courses (invalida o cache)'
POST /courses (invalida o cache)
```
```
$ curl -s -o /dev/null -D - --cookie "auth_token=$TOKEN" "$BASE/api/courses?page=1&limit=10" | grep -i x-cache; curl -s -o /dev/null -D - --cookie "auth_token=$TOKEN" "$BASE/api/courses?page=1&limit=10" | grep -i x-cache
X-Cache: MISS
X-Cache: HIT
```
```
$ ID=$(sed -E 's/.*"id":([0-9]+).*/\1/' /tmp/curso-prova.json); curl -s -o /dev/null -w 'DELETE /courses/'$ID' -> %{http_code}\n' -X DELETE --cookie "auth_token=$TOKEN" $BASE/api/courses/$ID
DELETE /courses/12 -> 204
```

## Busca no Elasticsearch com erro de digitação (mariana duart)

```
$ curl -s --cookie "auth_token=$TOKEN" "$BASE/api/search/users?q=mariana%20duart"
{"page":1,"limit":10,"total":1,"next":null,"data":[{"id":14,"name":"Mariana Duarte","email":"mariana.duarte@exemplo.com","created_at":"2026-12-15T19:54:29.825Z","score":10.040882}]}
```

## /metrics fechado para o navegador (404 pelo Nginx)

```
$ curl -s -o /dev/null -w '%{http_code}\n' $BASE/api/metrics; curl -s -o /dev/null -w '%{http_code}\n' $BASE/metrics
404
404
```

## /metrics na rede interna (o Prometheus lê pela data-network)

```
$ docker compose exec -T prometheus-container wget -qO- http://nodeweb_host:3000/metrics | grep -E '^(cache_hits_total|cache_misses_total|jobs_dispatched_total)'
cache_hits_total{entity="courses"} 4
cache_hits_total{entity="users"} 12
cache_misses_total{entity="courses"} 4
cache_misses_total{entity="users"} 2
```

## Prometheus coletando os alvos

```
$ docker compose exec -T prometheus-container wget -qO- 'http://localhost:9090/api/v1/targets?state=active' | grep -oE '"(scrapeUrl|health)":"[^"]*"'
"scrapeUrl":"http://nodeweb_host:3000/metrics"
"health":"up"
"scrapeUrl":"http://nodewebsocket_host:3001/metrics"
"health":"up"
```

## MCP: tools/list

```
$ curl -s -X POST $MCP -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | grep -o '"name":"[a-z_]*"'
"name":"alunos_do_curso"
"name":"buscar_usuarios"
"name":"listar_cursos"
"name":"ultimas_mensagens_da_sala"
```

## MCP: tools/call buscar_usuarios

```
$ curl -s -X POST $MCP -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"buscar_usuarios","arguments":{"termo":"mariana duart"}}}'
event: message
data: {"result":{"content":[{"type":"text","text":"{\n  \"page\": 1,\n  \"limit\": 10,\n  \"total\": 1,\n  \"next\": null,\n  \"data\": [\n    {\n      \"id\": 14,\n      \"name\": \"Mariana Duarte\",\n      \"email\": \"mariana.duarte@exemplo.com\",\n      \"created_at\": \"2026-12-15T19:54:29.825Z\",\n      \"score\": 10.040882\n    }\n  ]\n}"}]},"jsonrpc":"2.0","id":2}
```

## MCP: tools/call alunos_do_curso (curso 3)

```
$ curl -s -X POST $MCP -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"alunos_do_curso","arguments":{"curso_id":3}}}' | head -c 600
event: message
data: {"result":{"content":[{"type":"text","text":"{\n  \"id\": 3,\n  \"name\": \"Banco de Dados\",\n  \"professor\": \"Gustavo T\",\n  \"created_at\": \"2026-12-15T19:54:29.835Z\",\n  \"updated_at\": \"2026-12-15T20:09:42.525Z\",\n  \"students\": [\n    {\n      \"id\": 3,\n      \"name\": \"Bruno Lima\"\n    },\n    {\n      \"id\": 8,\n      \"name\": \"Gabriela Nunes\"\n    },\n    {\n      \"id\": 11,\n      \"name\": \"Joao Pereira\"\n    },\n    {\n      \"id\": 16,\n      \"name\": \"Olivia Correia\"\n    },\n    {\n      \"id\": 19,\n      \"name\": \"Sabrina Freitas\"\
```

## Worker da fila sync-elastic (SyncElasticJob)

```
$ docker compose logs --no-log-prefix --tail=8 nodeworkersyncelastic-container
[SyncElasticJob] usuário 16 → Elasticsearch: updated
[SyncElasticJob] usuário 17 → Elasticsearch: updated
[SyncElasticJob] usuário 18 → Elasticsearch: updated
[SyncElasticJob] usuário 19 → Elasticsearch: updated
[SyncElasticJob] usuário 20 → Elasticsearch: updated
[SyncElasticJob] usuário 21 → Elasticsearch: updated
[SyncElasticJob] usuário 22 → Elasticsearch: updated
[SyncElasticJob] usuário 23 → Elasticsearch: updated
```

## Worker da fila save-message (SaveMessageJob)

```
$ docker compose logs --no-log-prefix --tail=8 nodeworkersavemessage-container
Worker pronto na fila "save-message". Jobs conhecidos: SaveMessageJob, SyncElasticJob
[SaveMessageJob] mensagem 15 do usuário 1 gravada na sala 3
[SaveMessageJob] mensagem 16 do usuário 1 gravada na sala 3
[SaveMessageJob] mensagem 17 do usuário 1 gravada na sala 3
[SaveMessageJob] mensagem 18 do usuário 8 gravada na sala 3
```

## Websocket: Events carregados e fila dinâmica ligada ao exchange

```
$ docker compose logs --no-log-prefix --tail=8 nodewebsocket-container
Fila dinâmica amq.gen-uHZ4708ug0bRYDHrqwybqQ ligada ao exchange notifications
Websocket na porta 3001. Exchange: notifications. Events: disconnect, chat:join, chat:message, chat:typing
Conectado: RWXMOkSglXqwBbq9AAAA (usuário 1)
Conectado: I3Du5z2JPHTi7yJoAAAB (usuário 8)
```
