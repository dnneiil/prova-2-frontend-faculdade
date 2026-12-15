import AddressModel from '../Models/AddressModel.js'
import { notFound } from '../../utils/httpError.js'
import { parsePagination, toPaginated } from '../../utils/pagination.js'
import { requireFields, toId } from '../../utils/validation.js'

/**
 * Endereços do usuário (1×N). Toda função recebe o userId do TOKEN:
 * o dono nunca vem do corpo, e um usuário nunca enxerga o endereço de outro.
 */
const RULES = { name: {}, district: {}, city: {} }

async function findOwned(userId, addressId) {
    const address = await AddressModel.findOne({ where: { id: toId(addressId), id_user: userId } })

    if (!address) {
        throw notFound('Endereço não encontrado')
    }

    return address
}

async function list(userId, query) {
    const { page, limit, offset } = parsePagination(query, 20)
    const { rows, count } = await AddressModel.findAndCountAll({
        where: { id_user: userId },
        order: [['id', 'ASC']],
        limit,
        offset
    })

    return toPaginated({ rows: rows.map((row) => row.toJSON()), total: count, page, limit })
}

async function find(userId, addressId) {
    return (await findOwned(userId, addressId)).toJSON()
}

async function create(userId, body) {
    const values = requireFields(body, RULES)
    const address = await AddressModel.create({ ...values, id_user: userId })
    return address.toJSON()
}

async function update(userId, addressId, body) {
    const address = await findOwned(userId, addressId)
    const values = requireFields(body, RULES)
    await address.update(values)
    return address.toJSON()
}

async function remove(userId, addressId) {
    const address = await findOwned(userId, addressId)
    await address.destroy()
}

export default { list, find, create, update, remove }
