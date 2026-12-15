import UserService from '../../../Services/UserService.js'

// antes: PUT /users/:id  (o cliente diz quem ele é)
// agora: PUT /me         (o cookie diz quem ele é)
export default async function UpdateMeController(request, response) {
    return response.json(await UserService.updateMe(request.userId, request.body))
}
