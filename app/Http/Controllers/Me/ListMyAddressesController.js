import AddressService from '../../../Services/AddressService.js'

/** GET /me/addresses: os endereços do usuário do token (1×N), paginado */
export default async function ListMyAddressesController(request, response) {
    return response.json(await AddressService.list(request.userId, request.query))
}
