import { createEvent } from '../../../utils/event.js'
import PresenceService from '../../Services/PresenceService.js'

/**
 * disconnect: evento reservado do Socket.IO (a aba fechou ou a rede caiu).
 * Tira o socket da presença da sala e publica a lista atualizada. Não grava nada no banco.
 */
export default createEvent({
    name: 'disconnect',
    handle: async (reason, { socket, notify }) => {
        const roomId = socket.data.roomId

        if (!roomId) {
            return
        }

        await PresenceService.leave(roomId, socket.id)
        await notify('chat:online', { roomId, users: await PresenceService.list(roomId) })
    }
})
