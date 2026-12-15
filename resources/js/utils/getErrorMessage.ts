import { AxiosError } from "axios"
import type { ApiError } from "../types/api"

/** Mensagem legível: o campo "error" da API, ou o texto padrão */
export function getErrorMessage(error: unknown, fallback = "Algo deu errado. Tente de novo."): string {
    if (!(error instanceof AxiosError)) {
        return fallback
    }
    const data = error.response?.data as Partial<ApiError> | undefined
    return data?.error ?? fallback
}
