import clientApi from "./_clientApi"
import type { Course } from "../types/models"

/** GET /me/courses: os cursos do usuário do token */
export const getMyCoursesApi = async (signal?: AbortSignal): Promise<Course[]> => {
    const { data } = await clientApi.get<Course[]>("/me/courses", { signal })
    return data
}

/** POST /me/courses { courseIds }: envia o array de ids (associa e desassocia de uma vez) */
export const setMyCoursesApi = async (courseIds: number[]): Promise<Course[]> => {
    const { data } = await clientApi.post<Course[]>("/me/courses", { courseIds })
    return data
}

/** DELETE /me/courses/:id */
export const detachCourseApi = async (courseId: number): Promise<Course[]> => {
    const { data } = await clientApi.delete<Course[]>(`/me/courses/${courseId}`)
    return data
}
