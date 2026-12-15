import path from 'node:path'
import UserService from '../../Services/UserService.js'

/**
 * Valida o upload antes do Controller: um arquivo no campo "image", com extensão jpg, jpeg, png, gif ou webp.
 */
export default function VerifyImageMiddleware(request, response, next) {
    const image = request.files?.image

    if (!image) {
        return response.status(400).json({ error: 'Envie a imagem no campo "image" (multipart/form-data)' })
    }

    if (Array.isArray(image)) {
        return response.status(400).json({ error: 'Envie apenas uma imagem' })
    }

    if (image.truncated) {
        return response.status(413).json({ error: 'Imagem maior que o limite de 5 MB' })
    }

    const extension = path.extname(image.name).toLowerCase()

    if (!UserService.IMAGE_EXTENSIONS.includes(extension)) {
        return response.status(400).json({ error: `Extensão inválida. Permitidas: ${UserService.IMAGE_EXTENSIONS.join(', ')}` })
    }

    return next()
}
