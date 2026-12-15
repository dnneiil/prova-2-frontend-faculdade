# Arquitetura

Cada caixa abaixo é um serviço do `docker-compose.yml` (mesmos nomes).

## Containers, redes e portas

```mermaid
flowchart LR
    browser(["Navegador"])
    ia(["IA / harness MCP"])

    subgraph edge["edge-network (fronteira)"]
        nginx["nginx-container<br/>:8080 publicada"]
        grafana["grafana-container<br/>:3002 publicada"]
        hmr["nodevitehmr-container<br/>vite (HMR, só profile dev)<br/>:5173 publicada"]
    end

    subgraph ponte["nas DUAS redes (ponte)"]
        web["nodeweb-container<br/>_web.js → Controller"]
        ws["nodewebsocket-container<br/>_websocket.js → Event"]
        mcp["nodemcp-container<br/>_mcp.js → Tool<br/>:3003 publicada"]
    end

    subgraph data["data-network (dados) · sem portas publicadas"]
        w1["nodeworkersavemessage-container<br/>_worker.js --queue=save-message → Job"]
        w2["nodeworkersyncelastic-container<br/>_worker.js --queue=sync-elastic → Job"]
        cmd["nodecommand-container (efêmero)<br/>_command.js → Command"]
        pg[("postgres-container")]
        es[("elasticsearch-container")]
        redis[("redis-container")]
        rabbit[("rabbitmq-container<br/>painel 127.0.0.1:15672")]
        prom["prometheus-container"]
    end

    subgraph semrede["sem rede (network_mode: none)"]
        vite["nodevitecompiler-container<br/>vite build --watch"]
    end

    vol[/"public-volume"/]

    browser -->|"/ (estáticos)"| nginx
    browser -->|"/api/* e /socket.io/"| nginx
    browser --> grafana
    ia -->|"POST /mcp"| mcp

    hmr -.->|"/api e /socket.io (dev)"| nginx
    vite -->|escreve| vol
    vol -->|"lê (ro)"| nginx

    nginx -->|"/api/ (tira o prefixo)"| web
    nginx -->|"/socket.io/"| ws

    web --> pg & redis & es
    web -->|"SyncElasticJob"| rabbit
    ws -->|"exchange + SaveMessageJob"| rabbit
    ws --> pg & redis
    mcp --> pg & es & redis
    rabbit --> w1 & w2
    w1 --> pg
    w2 --> pg & es
    cmd --> pg
    cmd -->|"reindex: SyncElasticJob"| rabbit
    prom -->|"pull /metrics"| web & ws
    grafana -->|consulta| prom
```

| Container | edge-network | data-network | Porta publicada |
| --- | --- | --- | --- |
| nginx-container | sim | não | 8080 |
| nodevitecompiler-container | não | não | não |
| nodevitehmr-container (só com `--profile dev`) | sim | não | 5173 |
| nodeweb-container, nodewebsocket-container | sim | sim (ponte) | não |
| nodemcp-container | sim | sim (ponte) | 3003 |
| nodeworkersavemessage-container, nodeworkersyncelastic-container, nodecommand-container | não | sim | não |
| postgres, elasticsearch, redis | não | sim | não |
| rabbitmq-container | não | sim | só o painel, em 127.0.0.1:15672 |
| prometheus-container | não | sim | não |
| grafana-container | sim | sim (lê o Prometheus) | 3002 |

## Entrypoints e unidades de execução

| Entrypoint | Container | Unidade | Pasta | Loader |
| --- | --- | --- | --- | --- |
| `_web.js` | nodeweb-container | Controller (+ Middleware) | `app/Http/Controllers` | rotas em `routes/` |
| `_websocket.js` | nodewebsocket-container | Event | `app/Events/Chat` | `utils/loadEvents.js` |
| `_worker.js --queue=x` | um por fila | Job | `app/Jobs` | `utils/loadJobs.js` |
| `_command.js` | nodecommand-container (efêmero) | Command | `app/Commands` | `utils/loadCommands.js` |
| `_mcp.js` | nodemcp-container | Tool | `app/Tools` | `utils/loadTools.js` |

Regra de negócio fica em `app/Services` e é compartilhada (ex.: `ElasticService.sync` é chamado pelo Job; `ElasticService.search` pelo Controller e pela Tool).

## Caminho de uma mensagem do chat

```mermaid
sequenceDiagram
    participant A as Navegador (aba A)
    participant N as nginx
    participant WS as nodewebsocket (Event chat:message)
    participant X as exchange "notifications" (fanout)
    participant Q as fila dinâmica de cada servidor websocket
    participant B as Navegadores da sala
    participant SM as fila save-message
    participant W as nodeworkersavemessage (SaveMessageJob)
    participant PG as Postgres

    A->>N: socket.emit("chat:message", {roomId, text}) + cookie auth_token
    N->>WS: /socket.io/ (Upgrade)
    WS->>X: notify("chat:message", {roomId, userId do token, name, text})
    X->>Q: cópia para cada fila ligada
    Q->>B: io.to("course:roomId").emit("chat:message")
    WS->>SM: SaveMessageJob.dispatch({roomId, userId, text, sentAt})
    SM->>W: consome
    W->>PG: INSERT INTO messages
```
