/**
 * /metrics é só da rede interna. Toda requisição que passa pelo Nginx chega com X-Real-IP
 * (o Nginx já devolve 404 para /metrics e /api/metrics; isto é a segunda tranca).
 * O Prometheus coleta direto em nodeweb_host:3000, pela data-network, sem esse cabeçalho.
 */
export default function InternalOnlyMiddleware(request, response, next) {
    if (request.headers['x-real-ip'] || request.headers['x-forwarded-for']) {
        return response.status(404).json({ error: 'Rota não encontrada' })
    }

    return next()
}
