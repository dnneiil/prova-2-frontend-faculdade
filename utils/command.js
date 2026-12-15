/**
 * Fábrica do Command: a unidade de execução do entrypoint _command.js.
 * name: o que se digita no terminal (node _command.js migrate).
 * handle(options): faz o trabalho chamando Services; ao terminar, o processo encerra.
 */
export function createCommand({ name, description = '', options = [], handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Command precisa receber um name válido.')
    }

    if (typeof handle !== 'function') {
        throw new Error(`Command ${name} precisa receber um handle(options) válido.`)
    }

    return { name, description, options, handle }
}
