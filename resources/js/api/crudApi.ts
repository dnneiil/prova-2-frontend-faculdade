import clientApi from "./_clientApi"
import { withCache } from "./cache"
import type { Paginated, WithCache, WithId } from "../types/api"

/**
 * Fábrica genérica: o mesmo código tipado atende qualquer recurso (cursos, meus endereços...).
 * T é o model; TCreate e TUpdate são os corpos derivados dele (Omit/Partial).
 * Cada função é uma rota, com entrada e saída tipadas.
 */
export const createCrudApi = <T extends WithId, TCreate, TUpdate = Partial<TCreate>>(resource: string) => ({
    list: async (page: number, limit = 10, signal?: AbortSignal): Promise<WithCache<Paginated<T>>> => {
        const response = await clientApi.get<Paginated<T>>(`/${resource}`, { params: { page, limit }, signal })
        return withCache(response)
    },
    find: async (id: number): Promise<T> => {
        const { data } = await clientApi.get<T>(`/${resource}/${id}`)
        return data
    },
    create: async (body: TCreate): Promise<T> => {
        const { data } = await clientApi.post<T>(`/${resource}`, body)
        return data
    },
    update: async (id: number, body: TUpdate): Promise<T> => {
        const { data } = await clientApi.put<T>(`/${resource}/${id}`, body)
        return data
    },
    remove: async (id: number): Promise<void> => {
        await clientApi.delete(`/${resource}/${id}`)
    }
})

export type CrudApi<T extends WithId, TCreate, TUpdate = Partial<TCreate>> = ReturnType<typeof createCrudApi<T, TCreate, TUpdate>>
