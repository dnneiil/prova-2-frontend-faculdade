import jwt from 'jsonwebtoken'

/**
 * Assina e confere o JWT. Usado pelo AuthService (login), pelo AuthMiddleware e pelo handshake do websocket.
 */
export function signToken(userId, expiresInSeconds) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: expiresInSeconds })
}

/**
 * Devolve { userId } se o token é válido, ou { error } com o motivo: 'Token ausente', 'Token inválido', 'Token expirado'.
 */
export function verifyToken(token) {
    if (!token) {
        return { error: 'Token ausente' }
    }

    try {
        const { id } = jwt.verify(token, process.env.JWT_SECRET)
        return { userId: Number(id) }
    } catch (error) {
        const message = (error.name === 'TokenExpiredError') ? 'Token expirado' : 'Token inválido'
        return { error: message }
    }
}
