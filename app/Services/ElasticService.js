import elastic from '../../database/connections/elastic.js'
import UserModel from '../Models/UserModel.js'
import { parsePagination, toPaginated } from '../../utils/pagination.js'

/**
 * Índice "users" no Elasticsearch. O Postgres é a fonte da verdade; o Elastic guarda só o que a busca precisa.
 * Campo sensível (password) NUNCA entra no documento.
 * Quem ESCREVE no índice: só o SyncElasticJob (worker da fila sync-elastic), chamando sync().
 * Quem LÊ: o SearchUserController e a Tool buscar_usuarios, chamando search().
 */
const INDEX = 'users'

const MAPPING = {
    mappings: {
        properties: {
            id: { type: 'integer' },
            name: { type: 'text', fields: { keyword: { type: 'keyword' } } },
            email: { type: 'text', fields: { keyword: { type: 'keyword' } } },
            created_at: { type: 'date' }
        }
    }
}

const isStatus = (...statuses) => ({ validateStatus: (status) => statuses.includes(status) })

/** Cria o índice com o mapeamento na primeira escrita (HEAD 404 → PUT) */
async function ensureIndex() {
    const { status } = await elastic.head(`/${INDEX}`, isStatus(200, 404))

    if (status === 200) {
        return
    }

    await elastic.put(`/${INDEX}`, MAPPING, isStatus(200, 400))
}

/** O documento: só id, nome, e-mail e data. Sem senha, sem nada sensível */
function toDocument(user) {
    return { id: user.id, name: user.name, email: user.email, created_at: user.created_at }
}

/**
 * Espelha um usuário pelo id: lê o estado ATUAL no Postgres.
 * Existe → index (upsert, o _id é o id do Postgres). Não existe mais → delete.
 */
async function sync(userId) {
    await ensureIndex()

    const user = await UserModel.findByPk(userId)

    if (!user) {
        const { data } = await elastic.delete(`/${INDEX}/_doc/${userId}`, isStatus(200, 404))
        return data.result
    }

    const { data } = await elastic.put(`/${INDEX}/_doc/${user.id}?refresh=true`, toDocument(user))
    return data.result
}

/**
 * GET /search/users?q=: multi_match em nome e e-mail, com tolerância a erro de digitação (fuzziness).
 * Devolve o formato paginado da prova. Índice ainda não criado = lista vazia.
 */
async function search(q, query = {}) {
    const term = String(q ?? '').trim()
    const { page, limit, offset } = parsePagination(query)

    if (!term) {
        return toPaginated({ rows: [], total: 0, page, limit })
    }

    const { status, data } = await elastic.post(`/${INDEX}/_search`, {
        from: offset,
        size: limit,
        track_total_hits: true,
        query: {
            multi_match: {
                query: term,
                fields: ['name^2', 'email'],
                fuzziness: 'AUTO',
                operator: 'and'
            }
        }
    }, isStatus(200, 404))

    if (status === 404) {
        return toPaginated({ rows: [], total: 0, page, limit })
    }

    const rows = data.hits.hits.map((hit) => ({ ...hit._source, id: Number(hit._id), score: hit._score }))

    return toPaginated({ rows, total: data.hits.total.value, page, limit })
}

export default { INDEX, ensureIndex, toDocument, sync, search }
