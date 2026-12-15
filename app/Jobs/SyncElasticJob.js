import { createJob } from '../../utils/job.js'
import CONSTANTS from '../../bootstrap/config.js'
import ElasticService from '../Services/ElasticService.js'

/**
 * Fila sync-elastic. O ÚNICO lugar que escreve no índice do Elasticsearch.
 * Despachado pelo cadastro (POST /users), pelo PUT /me, pelo DELETE /me e pelo Command reindex.
 * O payload carrega só dados (o id); o Service lê o estado atual no Postgres e espelha no índice.
 */
export default createJob({
    name: 'SyncElasticJob',
    queue: CONSTANTS.QUEUES.SYNC_ELASTIC,
    handle: async ({ id }) => {
        const result = await ElasticService.sync(id)
        console.log(`[SyncElasticJob] usuário ${id} → Elasticsearch: ${result}`)
    }
})
