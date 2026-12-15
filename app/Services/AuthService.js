import bcrypt from 'bcrypt'
import UserModel from '../Models/UserModel.js'
import CONSTANTS from '../../bootstrap/config.js'
import { HttpError } from '../../utils/httpError.js'
import { signToken } from '../../utils/token.js'
import { requireFields } from '../../utils/validation.js'

/**
 * Login: confere a senha com bcrypt.compare e devolve um JWT com expiração.
 * Quem grava o cookie auth_token é o frontend (path=/, SameSite=Strict, max-age = expiresIn).
 */
async function login(body) {
    const { email, password } = requireFields(body, { email: { email: true }, password: {} })

    const user = await UserModel.scope('withPassword').findOne({ where: { email: email.toLowerCase() } })
    const isValid = user ? await bcrypt.compare(password, user.password) : false

    if (!isValid) {
        throw new HttpError(401, 'E-mail ou senha inválidos')
    }

    const expiresIn = CONSTANTS.JWT_EXPIRES_IN

    return { token: signToken(user.id, expiresIn), expiresIn }
}

export default { login }
