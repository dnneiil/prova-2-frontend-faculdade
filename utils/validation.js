import { badRequest } from './httpError.js'

/** Texto obrigatório, aparado e com tamanho máximo. Lança 400 com a lista de erros. */
export function requireFields(body, rules) {
    const errors = []
    const values = {}

    for (const [field, { required = true, max = 255, min = 1, email = false }] of Object.entries(rules)) {
        const raw = body?.[field]
        const value = (typeof raw === 'string') ? raw.trim() : raw

        if (value === undefined || value === null || value === '') {
            if (required) {
                errors.push(`${field} é obrigatório`)
            }
            continue
        }

        if (typeof value !== 'string') {
            errors.push(`${field} precisa ser texto`)
            continue
        }

        if (value.length < min || value.length > max) {
            errors.push(`${field} precisa ter entre ${min} e ${max} caracteres`)
            continue
        }

        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            errors.push(`${field} não é um e-mail válido`)
            continue
        }

        values[field] = value
    }

    if (errors.length > 0) {
        throw badRequest(errors.join('; '), errors)
    }

    return values
}

/** Id inteiro e positivo (vindo da URL ou do payload) */
export function toId(value, field = 'id') {
    const id = Number(value)

    if (!Number.isInteger(id) || id < 1) {
        throw badRequest(`${field} inválido`)
    }

    return id
}
