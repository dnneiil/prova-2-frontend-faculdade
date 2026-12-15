import clientApi from "./_clientApi"
import type { LoginResponse } from "../types/api"
import type { LoginBody, User, UserCreate } from "../types/models"

/** POST /login (form urlencoded, como na aula) */
export const loginApi = async ({ email, password }: LoginBody): Promise<LoginResponse> => {
    const body = new URLSearchParams({ email, password })
    const { data } = await clientApi.post<LoginResponse>("/login", body)
    return data
}

/** POST /users: cadastro público */
export const registerApi = async (body: UserCreate): Promise<User> => {
    const { data } = await clientApi.post<User>("/users", body)
    return data
}
