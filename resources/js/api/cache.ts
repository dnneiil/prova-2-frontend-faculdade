import type { AxiosResponse } from "axios"
import type { CacheStatus, WithCache } from "../types/api"

/** Junta o corpo da resposta com o cabeçalho X-Cache */
export const withCache = <T>(response: AxiosResponse<T>): WithCache<T> => {
    const header = String(response.headers["x-cache"] ?? "").toUpperCase()
    const cache: CacheStatus = header === "HIT" || header === "MISS" ? header : null
    return { result: response.data, cache }
}
