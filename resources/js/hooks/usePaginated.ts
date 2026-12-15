import { useState } from "react"
import { useAxios } from "./useAxios"
import type { CacheStatus, Paginated, WithCache } from "../types/api"

/**
 * Peça genérica própria: paginação de QUALQUER listagem que devolve WithCache<Paginated<T>>.
 * Guarda a página atual e expõe "Anterior"/"Próxima" (a próxima depende do campo next da API).
 */
export function usePaginated<T>(
    fetchPage: (page: number, signal: AbortSignal) => Promise<WithCache<Paginated<T>>>,
    name: string
) {
    const [page, setPage] = useState(1)
    const { data, error, isLoading, refetch } = useAxios(
        (signal) => fetchPage(page, signal),
        `${name}:${page}`
    )

    const result: Paginated<T> | null = data?.result ?? null
    const cache: CacheStatus = data?.cache ?? null
    const isNextAvailable = result?.next !== null && result?.next !== undefined
    const isPreviousAvailable = page > 1

    const goNext = () => {
        if (!isNextAvailable) {
            return
        }
        setPage(result?.next ?? page)
    }

    const goPrevious = () => setPage((current) => Math.max(1, current - 1))

    return { page, setPage, result, items: result?.data ?? [], cache, error, isLoading, refetch, isNextAvailable, isPreviousAvailable, goNext, goPrevious }
}
