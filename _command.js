import { Command } from 'commander'
import path from 'node:path'
import app from './bootstrap/app.js'
import CONSTANTS from './bootstrap/config.js'
import loadCommands from './utils/loadCommands.js'

/**
 * Entrypoint de linha de comando (container efêmero nodecommand: docker compose run --rm).
 * Unidade de execução: Command, em app/Commands. Ex.: node _command.js migrate
 */
app()

const program = new Command().name('command').description('Commands da aplicação').version('1.0.0')

await loadCommands(path.join(CONSTANTS.DIR, 'app', 'Commands'), program)

await program.parseAsync(process.argv)
