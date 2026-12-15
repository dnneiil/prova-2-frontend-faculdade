/**
 * Fábrica da Tool: a unidade de execução do entrypoint _mcp.js.
 * name: snake_case, o identificador que a IA chama.
 * description: o PROMPT da tool. Diz o que faz, quando usar e quando NÃO usar.
 * input: schema zod (cada argumento com .describe()).
 * handle(args): a Tool só enxerga os argumentos; chama um Service e devolve um objeto.
 */
export function createTool({ name, description, input = {}, handle }) {
    if (!name || typeof name !== 'string' || !/^[a-z0-9_]+$/.test(name)) {
        throw new Error('Tool precisa receber um name válido em snake_case.')
    }

    if (!description || typeof description !== 'string') {
        throw new Error(`Tool ${name} precisa de uma description: é ela que a IA lê para escolher a tool.`)
    }

    if (typeof handle !== 'function') {
        throw new Error(`Tool ${name} precisa receber um handle(args) válido.`)
    }

    return { name, description, input, handle }
}
