import { createEvent } from '../../../utils/event.js'
import { roomName } from '../../../utils/rooms.js'
import ChatService from '../../Services/ChatService.js'
import PresenceService from '../../Services/PresenceService.js'

/**
 * chat:join { roomId }: entra na sala de um curso. Não grava nada no banco.
 * Quem entra vem do TOKEN (socket.data.userId); a matrícula (N×N) é conferida pelo Service.
 * Depois de entrar, publica no exchange a lista de quem está online na sala (todos recebem).
 */
async function leaveCurrentRoom(socket, notify) {
    const previous = socket.data.roomId

    if (!previous) {
        return
    }

    socket.leave(roomName(previous))
    socket.data.roomId = null
    await PresenceService.leave(previous, socket.id)
    await notify('chat:online', { roomId: previous, users: await PresenceService.list(previous) })
}

export default createEvent({
    name: 'chat:join',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const { userId, name } = socket.data

        if (!await ChatService.canJoin(userId, roomId)) {
            socket.emit('chat:error', { message: 'Você não está matriculado neste curso' })
            return
        }

        if (socket.data.roomId === roomId) {
            return
        }

        await leaveCurrentRoom(socket, notify)

        socket.join(roomName(roomId))
        socket.data.roomId = roomId
        await PresenceService.join(roomId, socket.id, { id: userId, name })

        socket.emit('chat:joined', { roomId })
        await notify('chat:online', { roomId, users: await PresenceService.list(roomId) })
    }
})
