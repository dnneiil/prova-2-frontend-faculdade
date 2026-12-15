import { Registry, Histogram, Counter, collectDefaultMetrics } from 'prom-client'

/**
 * Métricas no formato do Prometheus. Cada processo tem o seu registro:
 * o nodeweb expõe em GET /metrics (Controller) e o nodewebsocket na própria porta interna.
 * Quem busca (pull) é o Prometheus, pela data-network; quem desenha é o Grafana.
 */
export const register = new Registry()

collectDefaultMetrics({ register })

// Duração (e contagem) de cada requisição HTTP: o _count do histograma dá req/s por rota e status
export const httpDuration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duração das requisições HTTP em segundos',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.005, 0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
    registers: [register]
})

export const cacheHits = new Counter({
    name: 'cache_hits_total',
    help: 'Leituras de listagem servidas pelo Redis (HIT)',
    labelNames: ['entity'],
    registers: [register]
})

export const cacheMisses = new Counter({
    name: 'cache_misses_total',
    help: 'Leituras de listagem que foram ao Postgres (MISS)',
    labelNames: ['entity'],
    registers: [register]
})

export const jobsDispatched = new Counter({
    name: 'jobs_dispatched_total',
    help: 'Jobs entregues nas filas do RabbitMQ, por Job e fila',
    labelNames: ['job', 'queue'],
    registers: [register]
})

// Bônus: conexões de websocket aceitas desde a subida (o rate() mostra conexões/s)
export const websocketConnections = new Counter({
    name: 'websocket_connections_total',
    help: 'Conexões de websocket aceitas (handshake com JWT válido)',
    registers: [register]
})
