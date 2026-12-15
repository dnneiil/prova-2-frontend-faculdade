import UserService from '../../../Services/UserService.js'

/**
 * GET /me/picture: devolve o arquivo da foto. Exige o cookie, por isso a view baixa com o Axios
 * (responseType: "blob") e mostra com URL.createObjectURL: <img src> não manda o token sozinho.
 */
export default async function GetPictureController(request, response) {
    const filePath = await UserService.picturePath(request.userId)
    response.set('Cache-Control', 'no-store')
    return response.sendFile(filePath)
}
