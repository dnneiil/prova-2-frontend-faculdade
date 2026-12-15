import type { CacheStatus } from "../types/api"

/** Selo de onde veio a listagem: Redis (HIT) ou Postgres (MISS) */
export function CacheBadge({ cache }: { cache: CacheStatus }) {
    if (!cache) {
        return null
    }
    const variant = cache === "HIT" ? "text-bg-success" : "text-bg-warning"
    const label = cache === "HIT" ? "HIT · veio do Redis" : "MISS · veio do Postgres"
    return <span className={`badge ${variant}`} title="Cabeçalho X-Cache">{label}</span>
}
