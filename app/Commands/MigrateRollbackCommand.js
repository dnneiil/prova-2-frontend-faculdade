import path from 'node:path'
import { pathToFileURL } from 'node:url'
import postgres from '../../database/connections/postgres.js'
import CONSTANTS from '../../bootstrap/config.js'
import { createCommand } from '../../utils/command.js'
import { ensureMigrationsTable } from '../../utils/migrationUtils.js'

/**
 * node _command.js migrate:rollback
 * Desfaz o último lote de migrations (em ordem inversa).
 */
export default createCommand({
    name: 'migrate:rollback',
    description: 'Desfaz o último lote de migrations',
    handle: async () => {
        try {
            await ensureMigrationsTable(postgres)

            const { rows } = await postgres.query(
                'SELECT name FROM migrations WHERE batch = (SELECT MAX(batch) FROM migrations) ORDER BY id DESC'
            )

            if (rows.length === 0) {
                console.log('Nada para desfazer.')
                return
            }

            for (const { name } of rows) {
                const migration = await import(pathToFileURL(path.join(CONSTANTS.DIR, 'database', 'migrations', name)).href)
                await postgres.query('BEGIN')
                await migration.down(postgres)
                await postgres.query('DELETE FROM migrations WHERE name = $1', [name])
                await postgres.query('COMMIT')
                console.log(`↩ ${name}`)
            }
        } finally {
            await postgres.close()
        }
    }
})
