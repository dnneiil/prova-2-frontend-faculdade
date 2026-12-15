/**
 * Fábrica do Event: a unidade de execução do entrypoint _websocket.js.
 * name: o nome que viaja pelo túnel (socket.emit('chat:message', ...)).
 * handle(payload, { socket, notify }): o Event só enxerga o socket de quem mandou e o notify (exchange).
 */
export function createEvent({ name, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Event precisa receber um name válido.')
    }

    if (typeof handle !== 'function') {
        throw new Error('Event precisa receber um handle(payload, context) válido.')
    }

    return { name, handle }
}
