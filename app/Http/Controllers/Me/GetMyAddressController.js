import AddressService from '../../../Services/AddressService.js'

/** GET /me/addresses/:id: só acha se o endereço for do usuário do token */
export default async function GetMyAddressController(request, response) {
    return response.json(await AddressService.find(request.userId, request.params.id))
}
