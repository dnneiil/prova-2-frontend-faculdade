import { register } from '../../../utils/metrics.js'

/** GET /metrics: o texto que o Prometheus coleta a cada 5 s (só pela rede interna) */
export default async function MetricsController(request, response) {
    response.set('Content-Type', register.contentType)
    return response.end(await register.metrics())
}
