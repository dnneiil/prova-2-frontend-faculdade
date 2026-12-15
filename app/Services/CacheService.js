import redis from '../../database/connections/redis.js'
import CONSTANTS from '../../bootstrap/config.js'
import { cacheHits, cacheMisses } from '../../utils/metrics.js'

/**
 * Cache-aside das listagens no Redis.
 * remember: lê do Redis (HIT); se não achar (MISS), chama o loader (Postgres), grava com TTL e devolve.
 * forget: apaga TODAS as chaves de listagem de uma entidade (chamado em todo POST, PUT e DELETE).
 * As chaves de cada entidade ficam num SET (cache:<entidade>:keys) para a invalidação saber o que apagar.
 */
const keysOf = (entity) => `cache:${entity}:keys`

async function remember(entity, key, loader, ttlSeconds = CONSTANTS.CACHE_TTL_SECONDS) {
    const fullKey = `cache:${entity}:${key}`
    const cached = await redis.get(fullKey).catch((error) => {
        console.error('Cache indisponível, lendo do banco:', error.message)
        return null
    })

    if (cached) {
        cacheHits.inc({ entity })
        return { value: JSON.parse(cached), isHit: true }
    }

    cacheMisses.inc({ entity })
    const value = await loader()

    await Promise.all([
        redis.set(fullKey, JSON.stringify(value), ttlSeconds),
        redis.sAdd(keysOf(entity), fullKey)
    ]).catch((error) => console.error('Falha ao gravar no cache:', error.message))

    return { value, isHit: false }
}

async function forget(entity) {
    try {
        const keys = await redis.sMembers(keysOf(entity))
        await redis.del(...keys, keysOf(entity))
    } catch (error) {
        console.error('Falha ao invalidar o cache:', error.message)
    }
}

export default { remember, forget }
