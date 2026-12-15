/**
 * Models: um tipo por entidade, com o que a API REALMENTE devolve.
 * Campo que pode ser null é T | null; relação carregada é um array tipado.
 */

export type Address = {
    id: number
    id_user: number
    name: string
    district: string
    city: string
    created_at: string
    updated_at: string
}

export type Course = {
    id: number
    name: string
    professor: string
    created_at: string
    updated_at: string
}

export type User = {
    id: number
    name: string
    email: string
    picture: string | null
    created_at: string
    updated_at: string
}

/** GET /me: o usuário com as relações carregadas (1×N endereços e N×N cursos) */
export type Me = User & {
    addresses: Address[]
    courses: Course[]
}

/** Resultado da busca no Elasticsearch: só o que está no índice (nada sensível) */
export type UserSearchHit = Pick<User, "id" | "name" | "email"> & { score: number }

// ── Tipos DERIVADOS dos models (utility types), nunca reescritos à mão ──

type Timestamps = "created_at" | "updated_at"

export type UserCreate = Pick<User, "name" | "email"> & { password: string }
export type UserUpdate = Partial<Pick<User, "name" | "email"> & { password: string }>
export type LoginBody = Pick<UserCreate, "email" | "password">

export type AddressCreate = Omit<Address, "id" | "id_user" | Timestamps>
export type AddressUpdate = AddressCreate

export type CourseCreate = Omit<Course, "id" | Timestamps>
export type CourseUpdate = Partial<CourseCreate>
