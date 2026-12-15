/**
 * O token vive SÓ no cookie auth_token (path=/, SameSite=Strict). Nada de localStorage, sessionStorage ou variável global.
 */
const COOKIE = "auth_token"

export const getToken = (): string | null => {
    const pair = document.cookie.split("; ").find((item) => item.startsWith(`${COOKIE}=`))
    return pair?.split("=")[1] ?? null
}

export const saveToken = (token: string, maxAgeSeconds: number): void => {
    document.cookie = `${COOKIE}=${token}; path=/; max-age=${maxAgeSeconds}; SameSite=Strict`
}

export const clearToken = (): void => {
    document.cookie = `${COOKIE}=; path=/; max-age=0; SameSite=Strict`
}

type JwtPayload = { id?: number; exp?: number }

/** Lê o "exp" do JWT (só para decidir se mostra a tela; quem valida de verdade é o servidor) */
const readPayload = (token: string): JwtPayload | null => {
    try {
        const base64 = token.split(".")[1]?.replace(/-/g, "+").replace(/_/g, "/") ?? ""
        return JSON.parse(atob(base64)) as JwtPayload
    } catch {
        return null
    }
}

export const hasValidToken = (): boolean => {
    const token = getToken()
    const exp = token ? readPayload(token)?.exp : undefined
    return typeof exp === "number" && exp * 1000 > Date.now()
}

export const redirectToLogin = (): void => {
    window.location.href = "/login"
}

/** Sair: apaga o cookie (max-age=0) e volta ao login */
export const logout = (): void => {
    clearToken()
    redirectToLogin()
}
