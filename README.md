# Prova 2 · Frontend · UNIFAAT 2026.2

## Grupo

| Integrante | Nome | RA | GitHub | O que fez |
| --- | --- | --- | --- | --- |
| 1 | Daniel Alves Pinheiro | 6325213 | https://github.com/dnneiil | Projeto inteiro (grupo de 1 pessoa): API, entrypoints, websocket, workers, MCP, Docker, observabilidade e as 9 views |

## Tema

**Faculdade** (o DW). Entidades: **Usuário**, **Endereço** e **Curso**. Relação 1×N: usuário → endereços. Relação N×N: usuário ↔ curso (a matrícula, pivô `user_courses`). Imagem: campo `picture` do usuário (a foto). O chat é a sala de um **curso**: só entra quem está matriculado nele.

## Como rodar (do zero)

Pré-requisito: Docker com Docker Compose v2. Nada de Node na máquina: o build do frontend acontece dentro do Docker.

```sh
git clone https://github.com/dnneiil/prova-2-frontend-faculdade.git
cd prova-2-frontend-faculdade
cp .env.example .env
```

Abra o `.env` e preencha as **4 linhas vazias** (qualquer valor serve). Exemplo:

```env
POSTGRES_PASSWORD=senha123
RABBITMQ_PASSWORD=senha123
JWT_SECRET=um-segredo-bem-comprido-para-o-jwt
GRAFANA_PASSWORD=admin123
```

Se esquecer alguma, o `docker compose` para com uma mensagem dizendo qual falta.

```sh
docker compose up -d --build

# espere uns 30 a 60 s (o Elasticsearch é o mais lento): todos "running"/"healthy"
docker compose ps

docker compose run --rm nodecommand-container node _command.js migrate
docker compose run --rm nodecommand-container node _command.js seed
docker compose run --rm nodecommand-container node _command.js reindex
```

- `migrate` cria as tabelas (users, addresses, courses, a pivô user_courses e messages).
- `seed` popula todas as entidades, inclusive a N×N e o chat, com o usuário de teste (senha com bcrypt).
- `reindex` **despacha um `SyncElasticJob` por usuário**. Quem indexa é o worker da fila `sync-elastic`.

Variáveis do `.env` que **precisam ser preenchidas**: `POSTGRES_PASSWORD`, `RABBITMQ_PASSWORD`, `JWT_SECRET`, `GRAFANA_PASSWORD`.

## Endereços

| O que | URL |
| --- | --- |
| Aplicação (Nginx) | http://localhost:8080 |
| Grafana | http://localhost:3002 (usuário `admin`, senha = `GRAFANA_PASSWORD` do `.env`) |
| Painel do RabbitMQ | http://localhost:15672 (usuário `faculdade`, senha = `RABBITMQ_PASSWORD` do `.env`) |
| Servidor MCP | http://localhost:3003/mcp |

**Portas publicadas e por quê:** 8080 (Nginx, a aplicação), 3003 (MCP, o harness da IA precisa), 3002 (Grafana) e 15672 (só o **painel** do RabbitMQ, e só em `127.0.0.1`, para ver filas e exchange na correção; a porta AMQP 5672 não é publicada). Postgres, Elasticsearch, Redis e Prometheus **não têm porta publicada**. Opcional, só para desenvolvimento: `docker compose --profile dev up -d` sobe o Vite com HMR em http://localhost:5173 (porta 5173).

## Usuário de teste

E-mail: `teste@exemplo.com` · Senha: `123456`

(Todos os outros usuários da seed usam a mesma senha, por exemplo `alice.souza@exemplo.com`.)

## As 9 views

| View | URL | Chamadas |
| --- | --- | --- |
| V1 Login e cadastro | `/login` | `POST /login`, `POST /users` |
| V2 Diretório de usuários (paginado, selo HIT/MISS) | `/users` | `GET /users?page=&limit=` |
| V3 Meu perfil | `/profile` | `GET /me`, `PUT /me` |
| V4 Minha foto | `/picture` | `POST /me/picture`, `GET /me/picture` (blob) |
| V5 Meus endereços (1×N) | `/addresses` | CRUD `/me/addresses` |
| V6 Cursos (CRUD) | `/courses` | CRUD `/courses` |
| V7 Minha matrícula (N×N) | `/enrollment` | `GET /courses` + `GET /me/courses` (Promise.all), `POST /me/courses` |
| V8 Busca | `/search` | `GET /search/users?q=` (debounce 300 ms) |
| V9 Chat da sala | `/chat` | websocket: `chat:join`, `chat:message`, `chat:typing` |

## API (o frontend chama com o prefixo `/api`, que o Nginx tira)

Públicas: `POST /login`, `POST /users`. **Todo o resto exige o cookie `auth_token`** (um único `AuthMiddleware`).

| Rota | Faz |
| --- | --- |
| `GET /users?page=&limit=` | diretório paginado (cache Redis, `X-Cache`) |
| `GET /me`, `PUT /me`, `DELETE /me` | o próprio perfil (o id vem do token) |
| `POST /me/picture`, `GET /me/picture` | upload validado (jpg, jpeg, png, gif, webp) e download da foto |
| `GET/POST /me/addresses`, `GET/PUT/DELETE /me/addresses/:id` | endereços do usuário do token |
| `GET /me/courses`, `POST /me/courses` `{courseIds}`, `POST /me/courses/:id`, `DELETE /me/courses/:id` | matrícula (associa e desassocia na N×N) |
| `GET/POST /courses`, `GET/PUT/DELETE /courses/:id` | CRUD de cursos (cache Redis, `X-Cache`) |
| `GET /courses/:id/messages` | histórico do chat da sala (só matriculado) |
| `GET /search/users?q=` | busca no Elasticsearch (multi_match + fuzziness), paginada |
| `GET /metrics` | métricas do Prometheus (só rede interna) |

## Resultados das provas

Os resultados de todos os testes abaixo (redes, portas recusando, cache, busca, `/metrics`, MCP e os logs dos workers) foram gerados com o projeto no ar e estão em **[docs/provas.md](docs/provas.md)**. Para gerar de novo:

```sh
bash scripts/provas.sh
```

Prints:

- Duas abas conversando no chat: [docs/img/chat.png](docs/img/chat.png)
- Painel do Grafana com tráfego: [docs/img/grafana.png](docs/img/grafana.png)

![Chat em duas abas](docs/img/chat.png)

![Painel do Grafana](docs/img/grafana.png)

## Como provar cada servidor

Para os `curl` com login, pegue um token primeiro:

```sh
TOKEN=$(curl -s -X POST http://localhost:8080/api/login -d 'email=teste@exemplo.com&password=123456' | sed -E 's/.*"token":"([^"]+)".*/\1/')
```

| Item | Comando ou clique | Resultado esperado |
| --- | --- | --- |
| Redes (fronteira) | `docker network inspect prova2_edge-network --format '{{range .Containers}}{{.Name}} {{end}}'` | nginx, nodeweb, nodewebsocket, nodemcp, grafana |
| Redes (dados) | `docker network inspect prova2_data-network --format '{{range .Containers}}{{.Name}} {{end}}'` | nodeweb, nodewebsocket, nodemcp, os 2 workers, postgres, rabbitmq, elasticsearch, redis, prometheus, grafana |
| Banco escondido (host) | `nc -zv localhost 5432` · `nc -zv localhost 9200` · `nc -zv localhost 6379` | recusa (connection refused) |
| Nginx fora dos dados | `docker compose exec nginx-container nc -zv postgres_host 5432` | falha (o nome nem resolve: o Nginx não está na data-network) |
| nodeweb é a ponte | `docker compose exec nodeweb-container nc -zv postgres_host 5432` | conecta (`succeeded`) |
| Volume de estáticos | `docker compose down -v && docker compose up -d --build` | o site volta sozinho em http://localhost:8080 (o `down -v` apaga também o banco: rode de novo migrate, seed e reindex) |
| Sem token | `curl -i http://localhost:8080/api/me` | `401 {"error":"Token ausente"}` |
| API contextual | `curl -s --cookie "auth_token=$TOKEN" http://localhost:8080/api/me` | o usuário de teste, **sem** `password` |
| Fila e worker (Elastic) | `docker compose logs nodeworkersyncelastic-container` | `[SyncElasticJob] usuário N → Elasticsearch: created` (um por usuário, depois do reindex) |
| Fila e worker (chat) | `docker compose logs nodeworkersavemessage-container` | `[SaveMessageJob] mensagem N do usuário N gravada na sala N` |
| Sem worker, sem índice | `docker compose stop nodeworkersyncelastic-container`, cadastre um usuário em `/login` → "Criar conta", busque por ele em `/search`, depois `docker compose start nodeworkersyncelastic-container` | só aparece na busca depois que o worker volta |
| Websocket | duas abas: uma com `teste@exemplo.com`, outra (janela anônima) com `alice.souza@exemplo.com`; em `/enrollment` deixe as duas no mesmo curso; em `/chat` escolha esse curso nas duas | mensagem aparece nas duas, "fulano está digitando…" e a lista de online |
| Elasticsearch | `/search` e digite `mariana duart`, ou `curl -s --cookie "auth_token=$TOKEN" 'http://localhost:8080/api/search/users?q=mariana%20duart'` | encontra "Mariana Duarte" (fuzziness) no formato paginado |
| Cache Redis | `curl -si --cookie "auth_token=$TOKEN" 'http://localhost:8080/api/courses?page=1' \| grep -i x-cache` duas vezes | `X-Cache: MISS` e depois `X-Cache: HIT` (criar/editar/excluir curso volta a dar MISS) |
| /metrics fechado | `curl -i http://localhost:8080/api/metrics` e `curl -i http://localhost:8080/metrics` | `404` nos dois |
| /metrics interno | `docker compose exec prometheus-container wget -qO- http://nodeweb_host:3000/metrics \| grep -E '^(cache_|jobs_)'` | `cache_hits_total`, `cache_misses_total`, `jobs_dispatched_total` |
| MCP (lista) | ver abaixo | as 4 Tools |
| Observabilidade | http://localhost:3002 → painel "Prova 2 · API, Cache e Jobs" (navegue pelas views para gerar tráfego) | req/s por rota, taxa de erro 4xx/5xx, hit ratio do cache, Jobs por minuto |

### MCP

`tools/list`:

```sh
curl -s -X POST http://localhost:3003/mcp \
  -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

Resultado: `alunos_do_curso`, `buscar_usuarios`, `listar_cursos`, `ultimas_mensagens_da_sala`, cada uma com a description (quando usar e quando não usar) e o schema dos argumentos.

`tools/call`:

```sh
curl -s -X POST http://localhost:3003/mcp \
  -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"buscar_usuarios","arguments":{"termo":"mariana duart"}}}'
```

Resultado: a página do Elasticsearch com "Mariana Duarte" (id, nome e e-mail, sem senha).

Num harness (Claude Code):

```sh
claude mcp add --transport http faculdade http://localhost:3003/mcp
```

Pergunta: *"Quem está matriculado em Banco de Dados?"* → a IA chama `listar_cursos` (para achar o id do curso) e depois `alunos_do_curso`. Pergunta: *"O que falaram por último no chat de Desenvolvimento Frontend?"* → `listar_cursos` e depois `ultimas_mensagens_da_sala`.

## Onde está cada coisa

| Peça | Onde |
| --- | --- |
| 5 entrypoints | `_web.js`, `_websocket.js`, `_worker.js`, `_command.js`, `_mcp.js` |
| Fábricas | `utils/event.js` (`createEvent`), `utils/job.js` (`createJob`), `utils/tool.js` (`createTool`), `utils/command.js` (`createCommand`) |
| Loaders | `utils/loadEvents.js`, `utils/loadJobs.js`, `utils/loadCommands.js`, `utils/loadTools.js` (unidade nova = arquivo novo) |
| Controllers e Middlewares | `app/Http/Controllers`, `app/Http/Middlewares` (`AuthMiddleware` único, `ParseCookiesMiddleware`, `MetricsMiddleware`, `SocketAuthMiddleware` do handshake) |
| Events (chat) | `app/Events/Chat`: `ChatJoinEvent`, `ChatMessageEvent`, `ChatTypingEvent` (+ `ChatDisconnectEvent` para a presença) |
| Jobs | `app/Jobs`: `SaveMessageJob` (fila `save-message`), `SyncElasticJob` (fila `sync-elastic`) |
| Commands | `app/Commands`: `migrate`, `migrate:rollback`, `seed`, `reindex` |
| Tools (MCP) | `app/Tools`: `buscar_usuarios`, `listar_cursos`, `alunos_do_curso`, `ultimas_mensagens_da_sala` |
| Regra de negócio | `app/Services` (compartilhada por Controller, Event, Job, Command e Tool) |
| Frontend | `resources/` (Vite, `root: 'resources'`): `js/api`, `js/components`, `js/hooks`, `js/pages`, `js/types` |
| Tipagem | `resources/js/types/models.ts` (models e tipos derivados), `types/api.ts` (`Paginated<T>`), `types/chat.ts` (eventos do websocket) |
| Generics | `Paginated<T>`, `useAxios<T>`, `usePaginated<T>`, `useDebounce<T>`, `createCrudApi<T, TCreate, TUpdate>`, `DataTable<T>`, `EntityForm<TForm>` |

## Diagramas

- Modelo de dados: [docs/modelo.md](docs/modelo.md)
- Arquitetura: [docs/arquitetura.md](docs/arquitetura.md)

## O que não ficou pronto

Nada.
