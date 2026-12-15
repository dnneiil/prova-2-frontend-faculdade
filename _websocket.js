import { Command } from 'commander'
import { createServer } from 'node:http'
import path from 'node:path'
import { Server } from 'socket.io'
import app from './bootstrap/app.js'
import CONSTANTS from './bootstrap/config.js'
import loadEvents from './utils/loadEvents.js'
import rabbit from './database/connections/rabbit.js'
import SocketAuthMiddleware from './app/Http/Middlewares/SocketAuthMiddleware.js'
import { roomName } from './utils/rooms.js'
import { register, websocketConnections } from './utils/metrics.js'

/**
 * Entrypoint websocket (container nodewebsocket): segura os túneis (Socket.IO) e distribui pelo RabbitMQ.
 * Unidade de execução: Event, em app/Events/<Domínio>. O entrypoint não conhece nenhum Event.
 *
 * Caminho de uma mensagem: navegador → Event → exchange fanout → fila DINÂMICA de cada servidor → clientes da sala.
 */
app()

const program = new Command()
    .name('websocket')
    .option('--exchange <exchange>', 'Exchange fanout que este servidor assina', 'notifications')
    .option('--port <port>', 'Porta (só dentro da rede)', '3001')
    .parse(process.argv)

const { exchange, port } = program.opts()

const events = await loadEvents(path.join(CONSTANTS.DIR, 'app', 'Events'))

// A porta não é publicada: o Nginx repassa /socket.io/ e o Prometheus lê /metrics pela data-network
const httpServer = createServer(async (request, response) => {
    if (request.url !== '/metrics' || request.headers['x-real-ip']) {
        response.writeHead(404).end()
        return
    }
    response.writeHead(200, { 'Content-Type': register.contentType }).end(await register.metrics())
})

const io = new Server(httpServer, { serveClient: false })

await rabbit.connect()

// O Event só enxerga notify: o exchange fica preso aqui
const notify = (event, payload) => rabbit.notify(exchange, event, payload)

// Handshake: só abre com o JWT do cookie auth_token (userId do token em socket.data.userId)
io.use(SocketAuthMiddleware)

io.on('connection', (socket) => {
    websocketConnections.inc()
    console.log(`Conectado: ${socket.id} (usuário ${socket.data.userId})`)

    for (const event of Object.values(events)) {
        socket.on(event.name, (payload) => {
            event.handle(payload, { socket, notify }).catch((error) => {
                console.error(`Erro no Event ${event.name}:`, error)
            })
        })
    }
})

// Volta do exchange: cada servidor entrega a SUA cópia aos SEUS clientes daquela sala
await rabbit.subscribe(exchange, (event, payload) => {
    if (!payload?.roomId) {
        io.emit(event, payload)
        return
    }
    io.to(roomName(payload.roomId)).emit(event, payload)
})

const shutdown = async () => {
    console.log('Encerrando websocket...')
    io.close()
    await rabbit.close()
    process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

httpServer.listen(Number(port), () => {
    console.log(`Websocket na porta ${port}. Exchange: ${exchange}. Events: ${Object.keys(events).join(', ')}`)
})
