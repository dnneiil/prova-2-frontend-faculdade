export default function NotFoundController(request, response) {
    return response.status(404).json({ error: 'Rota não encontrada' })
}
