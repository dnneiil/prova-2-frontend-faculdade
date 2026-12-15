import ChatService from '../../Services/ChatService.js'
import { parseCookies, AUTH_COOKIE } from '../../../utils/cookies.js'
import { verifyToken } from '../../../utils/token.js'

/**
 * Handshake do websocket (io.use): a conexão só abre com o JWT do cookie auth_token,
 * que o navegador manda sozinho na abertura (socket.handshake.headers.cookie).
 * O userId do token fica em socket.data.userId: o cliente NUNCA diz quem ele é no payload.
 */
export default async function SocketAuthMiddleware(socket, next) {
    const cookies = parseCookies(socket.handshake.headers.cookie)
    const { userId, error } = verifyToken(cookies[AUTH_COOKIE])

    if (error) {
        return next(new Error(error))
    }

    const user = await ChatService.author(userId).catch(() => null)

    if (!user) {
        return next(new Error('Token inválido'))
    }

    socket.data.userId = user.id
    socket.data.name = user.name
    socket.data.roomId = null
    return next()
}
