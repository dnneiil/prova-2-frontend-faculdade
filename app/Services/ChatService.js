import MessageModel from '../Models/MessageModel.js'
import UserModel from '../Models/UserModel.js'
import CourseService from './CourseService.js'
import { forbidden } from '../../utils/httpError.js'
import { toId } from '../../utils/validation.js'

/**
 * Regras do chat da sala do curso. Usado pelos Events (websocket), pelo SaveMessageJob (worker),
 * pelo Controller do histórico e pela Tool ultimas_mensagens_da_sala.
 */
const MAX_TEXT = 500

/** Só quem tem a N×N com o curso entra (e lê o histórico). Nunca confia no que o cliente afirma */
async function assertMember(userId, roomId) {
    const id = toId(roomId, 'roomId')

    if (!await CourseService.isEnrolled(userId, id)) {
        throw forbidden('Você não está matriculado neste curso')
    }

    return id
}

async function canJoin(userId, roomId) {
    const id = Number(roomId)

    if (!Number.isInteger(id) || id < 1) {
        return false
    }

    return CourseService.isEnrolled(userId, id)
}

/** Texto limpo e limitado; vazio = null (o Event ignora) */
function normalizeText(text) {
    const value = String(text ?? '').trim().slice(0, MAX_TEXT)
    return value || null
}

/** Nome de quem está conectado (o userId vem do token do handshake) */
async function author(userId) {
    const user = await UserModel.findByPk(userId, { attributes: ['id', 'name'] })
    return user ? { id: user.id, name: user.name } : null
}

/** Grava no Postgres: só o worker da fila save-message chama */
async function saveMessage({ roomId, userId, text, sentAt }) {
    const message = await MessageModel.create({
        id_course: roomId,
        id_user: userId,
        text,
        sent_at: new Date(sentAt)
    })

    return message.toJSON()
}

function toChatMessage(message) {
    return {
        id: message.id,
        roomId: message.id_course,
        userId: message.id_user,
        name: message.user?.name ?? 'ex-aluno',
        text: message.text,
        sentAt: new Date(message.sent_at).getTime()
    }
}

/** Últimas mensagens da sala, da mais antiga para a mais nova (pronto para a tela) */
async function lastMessages(roomId, limit = 50) {
    const size = Math.min(100, Math.max(1, Number(limit) || 50))
    const messages = await MessageModel.findAll({
        where: { id_course: toId(roomId, 'roomId') },
        include: [{ model: UserModel, as: 'user', attributes: ['id', 'name'] }],
        order: [['sent_at', 'DESC'], ['id', 'DESC']],
        limit: size
    })

    return messages.map(toChatMessage).reverse()
}

/** GET /courses/:id/messages: o histórico, só para quem é da sala */
async function historyFor(userId, roomId, limit) {
    const id = await assertMember(userId, roomId)
    return lastMessages(id, limit)
}

export default { assertMember, canJoin, normalizeText, author, saveMessage, lastMessages, historyFor }
