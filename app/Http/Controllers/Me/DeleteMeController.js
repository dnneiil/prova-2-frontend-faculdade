import UserService from '../../../Services/UserService.js'

/** DELETE /me: apaga a própria conta */
export default async function DeleteMeController(request, response) {
    await UserService.deleteMe(request.userId)
    return response.status(204).end()
}
