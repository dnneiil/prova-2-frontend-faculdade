import clientApi from "./_clientApi"
import type { Paginated } from "../types/api"
import type { UserSearchHit } from "../types/models"

/** GET /search/users?q=: Elasticsearch */
export const searchUsersApi = async (q: string, page = 1, signal?: AbortSignal): Promise<Paginated<UserSearchHit>> => {
    const { data } = await clientApi.get<Paginated<UserSearchHit>>("/search/users", { params: { q, page, limit: 10 }, signal })
    return data
}
