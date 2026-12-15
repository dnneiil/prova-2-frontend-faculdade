import { createEvent } from '../../../utils/event.js'
import ChatService from '../../Services/ChatService.js'
import SaveMessageJob from '../../Jobs/SaveMessageJob.js'

/**
 * chat:message { roomId, text }: o Event NÃO entrega nada na tela e NÃO grava no banco.
 * 1) publica no exchange (cada servidor websocket entrega a cópia da sua fila aos seus clientes da sala);
 * 2) despacha o SaveMessageJob na fila save-message (quem grava é o worker).
 * O autor vem do token (socket.data), nunca do payload.
 */
export default createEvent({
    name: 'chat:message',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const text = ChatService.normalizeText(payload?.text)

        if (!text || socket.data.roomId !== roomId) {
            return
        }

        const message = { roomId, userId: socket.data.userId, name: socket.data.name, text, sentAt: Date.now() }

        await notify('chat:message', message)
        await SaveMessageJob.dispatch({ roomId, userId: message.userId, text, sentAt: message.sentAt })
    }
})
