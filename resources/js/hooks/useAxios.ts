import { useEffect, useRef, useState } from "react"
import { isCancel } from "axios"
import { getErrorMessage } from "../utils/getErrorMessage"

export type UseAxiosResult<T> = {
    data: T | null
    error: string
    isLoading: boolean
    refetch: () => void
    setData: (data: T | null) => void
}

/**
 * Hook genérico (Aula 09): roda uma função da pasta api/ e devolve os 3 estados.
 * - key === null: parado. key é primitiva (string), por isso pode ser dependência do efeito.
 * - a função fica numa REFERÊNCIA (uma função nova a cada render não dispara o efeito).
 * - a limpeza cancela a requisição anterior (AbortController): sem corrida.
 */
export function useAxios<T>(request: (signal: AbortSignal) => Promise<T>, key: string | null): UseAxiosResult<T> {
    const [data, setData] = useState<T | null>(null)
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(key !== null)
    const [attempt, setAttempt] = useState(0)
    const requestRef = useRef(request)

    useEffect(() => {
        requestRef.current = request
    })

    useEffect(() => {
        if (key === null) {
            setIsLoading(false)
            return
        }

        const controller = new AbortController()

        const load = async () => {
            setIsLoading(true)
            setError("")
            try {
                setData(await requestRef.current(controller.signal))
                setIsLoading(false)
            } catch (err) {
                if (isCancel(err)) {
                    return
                }
                setError(getErrorMessage(err, "Erro ao carregar os dados"))
                setIsLoading(false)
            }
        }

        load()

        return () => controller.abort()
    }, [key, attempt])

    const refetch = () => setAttempt((current) => current + 1)

    return { data, error, isLoading, refetch, setData }
}
