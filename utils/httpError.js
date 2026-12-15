/**
 * Erro com status HTTP: os Services lançam, o ErrorHandlerMiddleware transforma em resposta.
 * Assim o Controller continua fino (valida, chama o Service, responde).
 */
export class HttpError extends Error {
    constructor(status, message, details = undefined) {
        super(message)
        this.name = 'HttpError'
        this.status = status
        this.details = details
    }
}

export const badRequest = (message, details) => new HttpError(400, message, details)
export const forbidden = (message) => new HttpError(403, message)
export const notFound = (message) => new HttpError(404, message)
