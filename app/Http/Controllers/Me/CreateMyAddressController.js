import AddressService from '../../../Services/AddressService.js'

/** POST /me/addresses: o dono é o usuário do token (id_user nunca vem do corpo) */
export default async function CreateMyAddressController(request, response) {
    return response.status(201).json(await AddressService.create(request.userId, request.body))
}
