import UserService from '../../../Services/UserService.js'

/** GET /users?page=&limit=: diretório paginado, com cache-aside (X-Cache: HIT ou MISS) */
export default async function ListUserController(request, response) {
    const { value, isHit } = await UserService.list(request.query)
    response.set('X-Cache', isHit ? 'HIT' : 'MISS')
    return response.json(value)
}
