import { httpDuration } from '../../../utils/metrics.js'

/**
 * Mede cada requisição (método, rota e status) no histograma do Prometheus.
 * O label route é o PADRÃO da rota (/me/addresses/:id), nunca a URL com ids (cada valor novo vira uma série).
 */
export default function MetricsMiddleware(request, response, next) {
    const stopTimer = httpDuration.startTimer()

    response.on('finish', () => {
        const route = request.route ? `${request.baseUrl}${request.route.path}` : 'nao_encontrada'
        stopTimer({ method: request.method, route, status: String(response.statusCode) })
    })

    return next()
}
