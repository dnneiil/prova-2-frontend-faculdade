import axios, { AxiosError } from "axios"
import { clearToken, redirectToLogin } from "../utils/auth"

/**
 * O ÚNICO cliente Axios. baseURL "/api": o Nginx tira o prefixo e repassa ao nodeweb.
 * withCredentials: o navegador manda o cookie auth_token sozinho (sem cabeçalho Authorization à mão).
 * Todo 401 (fora do próprio login) apaga o cookie e volta ao login.
 */
const clientApi = axios.create({
    baseURL: "/api",
    withCredentials: true
})

clientApi.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        const isUnauthorized = error instanceof AxiosError && error.response?.status === 401
        const isLoginCall = error instanceof AxiosError && error.config?.url === "/login"

        if (isUnauthorized && !isLoginCall) {
            clearToken()
            redirectToLogin()
        }
        return Promise.reject(error)
    }
)

export default clientApi
