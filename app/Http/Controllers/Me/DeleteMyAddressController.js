import AddressService from '../../../Services/AddressService.js'

/** DELETE /me/addresses/:id */
export default async function DeleteMyAddressController(request, response) {
    await AddressService.remove(request.userId, request.params.id)
    return response.status(204).end()
}
