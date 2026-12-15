import AddressService from '../../../Services/AddressService.js'

/** PUT /me/addresses/:id */
export default async function UpdateMyAddressController(request, response) {
    return response.json(await AddressService.update(request.userId, request.params.id, request.body))
}
