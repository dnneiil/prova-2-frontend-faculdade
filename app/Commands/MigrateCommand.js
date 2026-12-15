import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import postgres from '../../database/connections/postgres.js'
import CONSTANTS from '../../bootstrap/config.js'
import { createCommand } from '../../utils/command.js'
import { ensureMigrationsTable, getExecutedMigrations } from '../../utils/migrationUtils.js'

/**
 * node _command.js migrate
 * Cria as tabelas de todas as entidades (users, addresses, courses, a pivô user_courses e messages).
 * Cada migration roda numa transação; as já executadas ficam na tabela migrations e não rodam de novo.
 */
async function runMigration(migrationsPath, file, batch) {
    const migration = await import(pathToFileURL(path.join(migrationsPath, file)).href)

    if (typeof migration.up !== 'function') {
        throw new Error(`Migration ${file} não possui função up()`)
    }

    await postgres.query('BEGIN')

    try {
        await migration.up(postgres)
        await postgres.query('INSERT INTO migrations (name, batch) VALUES ($1, $2)', [file, batch])
        await postgres.query('COMMIT')
        console.log(`✓ ${file}`)
    } catch (error) {
        await postgres.query('ROLLBACK')
        throw error
    }
}

export default createCommand({
    name: 'migrate',
    description: 'Executa as migrations pendentes (cria as tabelas)',
    handle: async () => {
        try {
            await ensureMigrationsTable(postgres)

            const migrationsPath = path.join(CONSTANTS.DIR, 'database', 'migrations')
            const files = (await fs.readdir(migrationsPath)).filter((file) => file.endsWith('.js')).sort()
            const executed = (await getExecutedMigrations(postgres)).map(({ name }) => name)
            const pending = files.filter((file) => !executed.includes(file))

            if (pending.length === 0) {
                console.log('Nenhuma migration pendente.')
                return
            }

            const { rows } = await postgres.query('SELECT COALESCE(MAX(batch), 0) + 1 AS next FROM migrations')

            for (const file of pending) {
                await runMigration(migrationsPath, file, rows[0].next)
            }

            console.log('Migrations finalizadas.')
        } finally {
            await postgres.close()
        }
    }
})
