import { AxiosError } from "axios"
import clientApi from "./_clientApi"
import type { Me, UserUpdate } from "../types/models"

/** GET /me */
export const getMeApi = async (signal?: AbortSignal): Promise<Me> => {
    const { data } = await clientApi.get<Me>("/me", { signal })
    return data
}

/** PUT /me */
export const updateMeApi = async (body: UserUpdate): Promise<Me> => {
    const { data } = await clientApi.put<Me>("/me", body)
    return data
}

/** POST /me/picture (multipart/form-data, campo "image") */
export const uploadPictureApi = async (file: File): Promise<{ picture: string }> => {
    const form = new FormData()
    form.append("image", file)
    const { data } = await clientApi.post<{ picture: string }>("/me/picture", form)
    return data
}

/** GET /me/picture como blob: a rota exige o cookie e <img src> sozinho não serve. Sem foto (404) = null */
export const getPictureApi = async (signal?: AbortSignal): Promise<Blob | null> => {
    try {
        const { data } = await clientApi.get<Blob>("/me/picture", { responseType: "blob", signal })
        return data
    } catch (error) {
        if (error instanceof AxiosError && error.response?.status === 404) {
            return null
        }
        throw error
    }
}
