import { useEffect, useState } from "react"

/** Devolve o valor só depois de `delay` ms sem mudanças (a limpeza cancela o timer anterior) */
export function useDebounce<T>(value: T, delay = 300): T {
    const [debounced, setDebounced] = useState<T>(value)

    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay)
        return () => clearTimeout(timer)
    }, [value, delay])

    return debounced
}
