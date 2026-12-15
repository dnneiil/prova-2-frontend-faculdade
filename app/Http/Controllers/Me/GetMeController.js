import UserService from '../../../Services/UserService.js'

/** GET /me: quem é o usuário vem do cookie (request.userId), nunca da URL */
export default async function GetMeController(request, response) {
    return response.json(await UserService.findMe(request.userId))
}
