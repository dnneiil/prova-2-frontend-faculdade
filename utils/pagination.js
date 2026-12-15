const MAX_LIMIT = 50

/** ?page=&limit= → { page, limit, offset }, com limites seguros */
export function parsePagination(query = {}, defaultLimit = 10) {
    const page = Math.max(1, Number.parseInt(query.page, 10) || 1)
    const askedLimit = Number.parseInt(query.limit, 10) || defaultLimit
    const limit = Math.min(MAX_LIMIT, Math.max(1, askedLimit))

    return { page, limit, offset: (page - 1) * limit }
}

/** O formato paginado da prova: { page, limit, total, next, data } */
export function toPaginated({ rows, total, page, limit }) {
    const next = (page * limit < total) ? page + 1 : null

    return { page, limit, total, next, data: rows }
}
