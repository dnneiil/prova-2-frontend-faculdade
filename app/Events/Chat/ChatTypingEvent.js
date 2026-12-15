import { createEvent } from '../../../utils/event.js'

/**
 * chat:typing { roomId }: efêmero. Não grava nada, só avisa a sala que alguém está digitando.
 * Quem digita vem do token (socket.data), não do payload.
 */
export default createEvent({
    name: 'chat:typing',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)

        if (!roomId || socket.data.roomId !== roomId) {
            return
        }

        await notify('chat:typing', { roomId, userId: socket.data.userId, name: socket.data.name })
    }
})
