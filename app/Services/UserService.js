import bcrypt from 'bcrypt'
import fs from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import UserModel from '../Models/UserModel.js'
import AddressModel from '../Models/AddressModel.js'
import CourseModel from '../Models/CourseModel.js'
import CacheService from './CacheService.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'
import CONSTANTS from '../../bootstrap/config.js'
import { HttpError, badRequest, notFound } from '../../utils/httpError.js'
import { parsePagination, toPaginated } from '../../utils/pagination.js'
import { requireFields } from '../../utils/validation.js'

const BCRYPT_ROUNDS = 10
const CACHE_ENTITY = 'users'
export const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp']

const PUBLIC_ATTRIBUTES = ['id', 'name', 'email', 'picture', 'created_at', 'updated_at']

/** Depois de qualquer escrita: o índice do Elastic é atualizado pelo worker e a listagem em cache é apagada */
async function afterWrite(userId) {
    await Promise.all([
        SyncElasticJob.dispatch({ entity: 'user', id: userId }),
        CacheService.forget(CACHE_ENTITY)
    ])
}

function uniqueEmailError(error) {
    if (error?.name === 'SequelizeUniqueConstraintError') {
        return new HttpError(409, 'Este e-mail já está cadastrado')
    }
    return error
}

/** POST /users (cadastro público): grava a senha com hash bcrypt */
async function create(body) {
    const { name, email, password } = requireFields(body, {
        name: { max: 255 },
        email: { email: true },
        password: { min: 6, max: 72 }
    })

    const hash = await bcrypt.hash(password, BCRYPT_ROUNDS)
    const user = await UserModel.create({ name, email: email.toLowerCase(), password: hash })
        .catch((error) => { throw uniqueEmailError(error) })

    await afterWrite(user.id)

    return findById(user.id)
}

async function findById(userId) {
    const user = await UserModel.findByPk(userId, { attributes: PUBLIC_ATTRIBUTES })

    if (!user) {
        throw notFound('Usuário não encontrado')
    }

    return user.toJSON()
}

/** GET /me: o próprio usuário com os endereços (1×N) e os cursos (N×N) */
async function findMe(userId) {
    const user = await UserModel.findByPk(userId, {
        attributes: PUBLIC_ATTRIBUTES,
        include: [
            { model: AddressModel, as: 'addresses' },
            { model: CourseModel, as: 'courses', through: { attributes: [] } }
        ],
        order: [[{ model: AddressModel, as: 'addresses' }, 'id', 'ASC'], [{ model: CourseModel, as: 'courses' }, 'name', 'ASC']]
    })

    if (!user) {
        throw notFound('Usuário não encontrado')
    }

    return user.toJSON()
}

/** GET /users: diretório paginado, com cache-aside no Redis */
async function list(query) {
    const { page, limit, offset } = parsePagination(query)

    return CacheService.remember(CACHE_ENTITY, `list:page=${page}:limit=${limit}`, async () => {
        const { rows, count } = await UserModel.findAndCountAll({
            attributes: PUBLIC_ATTRIBUTES,
            order: [['name', 'ASC']],
            limit,
            offset
        })

        return toPaginated({ rows: rows.map((row) => row.toJSON()), total: count, page, limit })
    })
}

/** PUT /me: só nome, e-mail e (opcionalmente) a senha. O id vem do token, nunca do corpo */
async function updateMe(userId, body) {
    const values = requireFields(body, {
        name: { required: false },
        email: { required: false, email: true },
        password: { required: false, min: 6, max: 72 }
    })

    if (Object.keys(values).length === 0) {
        throw badRequest('Nada para atualizar: envie name, email ou password')
    }

    const changes = {
        ...values,
        ...(values.email ? { email: values.email.toLowerCase() } : {}),
        ...(values.password ? { password: await bcrypt.hash(values.password, BCRYPT_ROUNDS) } : {})
    }

    const [updated] = await UserModel.update(changes, { where: { id: userId } })
        .catch((error) => { throw uniqueEmailError(error) })

    if (updated === 0) {
        throw notFound('Usuário não encontrado')
    }

    await afterWrite(userId)

    return findMe(userId)
}

/** DELETE /me: apaga a conta (endereços, matrículas e mensagens vão junto, ON DELETE CASCADE) */
async function deleteMe(userId) {
    const user = await UserModel.findByPk(userId)

    if (!user) {
        throw notFound('Usuário não encontrado')
    }

    await removePictureFile(user.picture)
    await user.destroy()
    await afterWrite(userId)
}

async function removePictureFile(fileName) {
    if (!fileName) {
        return
    }
    await fs.unlink(path.join(CONSTANTS.STORAGE_USERS, path.basename(fileName))).catch(() => null)
}

/** POST /me/picture: grava no volume storage/users e guarda só o NOME do arquivo na entidade */
async function savePicture(userId, file) {
    const extension = path.extname(file?.name ?? '').toLowerCase()

    if (!IMAGE_EXTENSIONS.includes(extension)) {
        throw badRequest(`Extensão inválida. Permitidas: ${IMAGE_EXTENSIONS.join(', ')}`)
    }

    const user = await UserModel.findByPk(userId)

    if (!user) {
        throw notFound('Usuário não encontrado')
    }

    const fileName = `${userId}-${randomUUID()}${extension}`

    await fs.mkdir(CONSTANTS.STORAGE_USERS, { recursive: true })
    await file.mv(path.join(CONSTANTS.STORAGE_USERS, fileName))
    await removePictureFile(user.picture)

    user.picture = fileName
    await user.save()
    await CacheService.forget(CACHE_ENTITY)

    return { picture: fileName }
}

/** GET /me/picture: caminho do arquivo no disco (o Controller faz o sendFile) */
async function picturePath(userId) {
    const user = await UserModel.findByPk(userId, { attributes: ['id', 'picture'] })

    if (!user?.picture) {
        throw notFound('Este usuário ainda não tem foto')
    }

    return path.join(CONSTANTS.STORAGE_USERS, path.basename(user.picture))
}

/** Usado pelo reindex: todos os ids, sem carregar os registros inteiros */
async function allIds() {
    const rows = await UserModel.findAll({ attributes: ['id'], order: [['id', 'ASC']], raw: true })
    return rows.map(({ id }) => id)
}

export default { create, findById, findMe, list, updateMe, deleteMe, savePicture, picturePath, allIds, IMAGE_EXTENSIONS }
