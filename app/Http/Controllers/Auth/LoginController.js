import AuthService from '../../../Services/AuthService.js'

/** POST /login (público): e-mail e senha → { token, expiresIn }. O frontend grava o cookie auth_token */
export default async function LoginController(request, response) {
    return response.json(await AuthService.login(request.body))
}
