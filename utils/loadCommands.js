import { loadModules, indexByName } from './loadModules.js'

/** app/Commands → registra cada Command no commander */
export default async function loadCommands(commandsPath, program) {
    const commands = Object.values(indexByName(await loadModules(commandsPath), 'Command'))

    for (const definition of commands) {
        const command = program.command(definition.name).description(definition.description ?? '')

        for (const option of definition.options ?? []) {
            command.option(...option)
        }

        command.action(async (options) => {
            try {
                await definition.handle(options)
                process.exit(0)
            } catch (error) {
                console.error(error)
                process.exit(1)
            }
        })
    }

    return commands
}
