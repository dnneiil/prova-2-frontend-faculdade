import { createJob } from '../../utils/job.js'
import CONSTANTS from '../../bootstrap/config.js'
import ChatService from '../Services/ChatService.js'

/**
 * Fila save-message. Despachado pelo Event chat:message: o websocket só distribui;
 * gravar a mensagem no Postgres é trabalho deste Job, num worker, fora do túnel.
 */
export default createJob({
    name: 'SaveMessageJob',
    queue: CONSTANTS.QUEUES.SAVE_MESSAGE,
    handle: async (payload) => {
        const message = await ChatService.saveMessage(payload)
        console.log(`[SaveMessageJob] mensagem ${message.id} do usuário ${payload.userId} gravada na sala ${payload.roomId}`)
    }
})
