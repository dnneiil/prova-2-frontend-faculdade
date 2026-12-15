import clientApi from "./_clientApi"
import { withCache } from "./cache"
import type { Paginated, WithCache } from "../types/api"
import type { User } from "../types/models"

/** GET /users?page=&limit=: diretório paginado (com X-Cache) */
export const listUsersApi = async (page: number, limit = 10, signal?: AbortSignal): Promise<WithCache<Paginated<User>>> => {
    const response = await clientApi.get<Paginated<User>>("/users", { params: { page, limit }, signal })
    return withCache(response)
}
