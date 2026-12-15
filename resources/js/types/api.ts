/** Generics compartilhados por todas as chamadas de API */

/** O formato paginado da prova; T é o tipo do item */
export type Paginated<T> = {
    page: number
    limit: number
    total: number
    next: number | null
    data: T[]
}

/** De onde veio a listagem (cabeçalho X-Cache): Redis (HIT), Postgres (MISS) ou sem cache */
export type CacheStatus = "HIT" | "MISS" | null

/** Uma resposta da API junto do estado do cache */
export type WithCache<T> = {
    result: T
    cache: CacheStatus
}

/** Resposta do POST /login */
export type LoginResponse = {
    token: string
    expiresIn: number
}

/** Corpo de erro da API */
export type ApiError = {
    error: string
    details?: string[]
}

/** Toda entidade com id (restrição dos generics) */
export type WithId = { id: number }
