import { AUTH_COOKIE } from '../../../utils/cookies.js'
import { verifyToken } from '../../../utils/token.js'

/**
 * O ÚNICO middleware de autenticação: protege tudo, menos POST /login e POST /users.
 * Lê o JWT do cookie auth_token, distingue ausente, inválido e expirado (sempre 401)
 * e coloca o id do token em request.userId (a API Contextual usa só ele).
 */
export default function AuthMiddleware(request, response, next) {
    const { userId, error } = verifyToken(request.cookies?.[AUTH_COOKIE])

    if (error) {
        return response.status(401).json({ error })
    }

    request.userId = userId
    return next()
}
