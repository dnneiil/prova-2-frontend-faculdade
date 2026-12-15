/**
 * Último middleware: transforma o erro lançado pelo Service em resposta.
 * HttpError → o status dele; JSON malformado → 400; o resto → 500 (sem vazar detalhes).
 */
// eslint-disable-next-line no-unused-vars
export default function ErrorHandlerMiddleware(error, request, response, next) {
    if (error?.name === 'HttpError') {
        return response.status(error.status).json({ error: error.message, details: error.details })
    }

    if (error?.type === 'entity.parse.failed') {
        return response.status(400).json({ error: 'JSON inválido no corpo da requisição' })
    }

    console.error(error)
    return response.status(500).json({ error: 'Erro interno do servidor' })
}
