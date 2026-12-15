import UserService from '../../../Services/UserService.js'

/** POST /users (cadastro público, sem token): senha com bcrypt; o índice é atualizado pelo SyncElasticJob */
export default async function CreateUserController(request, response) {
    return response.status(201).json(await UserService.create(request.body))
}
