import { createCrudApi } from "./crudApi"
import type { Course, CourseCreate, CourseUpdate } from "../types/models"

/** /courses: CRUD completo da terceira entidade */
export const courseApi = createCrudApi<Course, CourseCreate, CourseUpdate>("courses")
