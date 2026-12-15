import UserService from '../../../Services/UserService.js'

/** POST /me/picture (multipart/form-data, campo "image"): grava no volume e guarda o nome no usuário */
export default async function UploadPictureController(request, response) {
    return response.status(201).json(await UserService.savePicture(request.userId, request.files.image))
}
