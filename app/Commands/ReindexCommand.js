import sequelize from '../../database/connections/sequelize.js'
import rabbit from '../../database/connections/rabbit.js'
import UserService from '../Services/UserService.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'
import { createCommand } from '../../utils/command.js'

/**
 * node _command.js reindex
 * Lê os usuários do Postgres e DESPACHA um SyncElasticJob por registro na fila sync-elastic.
 * Este Command não escreve no índice: quem indexa é sempre o worker (docker compose logs nodeworkersyncelastic-container).
 */
export default createCommand({
    name: 'reindex',
    description: 'Despacha um SyncElasticJob por usuário (o worker da fila sync-elastic indexa)',
    handle: async () => {
        try {
            const ids = await UserService.allIds()

            await rabbit.connect()

            for (const id of ids) {
                await SyncElasticJob.dispatch({ entity: 'user', id })
            }

            console.log(`✓ ${ids.length} SyncElasticJob despachados na fila ${SyncElasticJob.queue}`)
        } finally {
            await rabbit.close()
            await sequelize.close()
        }
    }
})
