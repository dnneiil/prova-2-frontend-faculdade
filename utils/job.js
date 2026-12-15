import rabbit from '../database/connections/rabbit.js'
import { jobsDispatched } from './metrics.js'

/**
 * Fábrica do Job: a unidade de execução do entrypoint _worker.js.
 * name: identifica o Job dentro da mensagem. queue: a fila em que ele é entregue (um worker por fila).
 * handle(payload): o Job só enxerga o payload (só dados) e chama um Service.
 * dispatch(payload): quem despacha (Controller, Event, Command) só entrega a mensagem na fila e segue.
 */
export function createJob({ name, queue, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Job precisa receber um name válido.')
    }

    if (!queue || typeof queue !== 'string') {
        throw new Error(`Job ${name} precisa receber a queue em que é entregue.`)
    }

    if (typeof handle !== 'function') {
        throw new Error(`Job ${name} precisa receber um handle(payload) válido.`)
    }

    const dispatch = async (payload = {}) => {
        // Fecha só a conexão que o próprio dispatch abriu: no websocket (e no reindex) ela já está aberta
        const wasConnected = rabbit.isConnected()

        try {
            await rabbit.publish(queue, { job: name, payload })
            jobsDispatched.inc({ job: name, queue })
        } finally {
            if (!wasConnected) {
                await rabbit.close()
            }
        }
    }

    return { name, queue, handle, dispatch }
}
