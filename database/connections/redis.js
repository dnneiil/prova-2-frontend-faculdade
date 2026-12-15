import { configDotenv } from 'dotenv'
import { createClient } from 'redis'

/**
 * Redis (cache e presença do chat). Conecta só no primeiro uso: importar o módulo não derruba o processo.
 */
export default (() => {
    configDotenv({ quiet: true })

    const host = process.env.REDIS_HOST || 'redis_host'
    const port = process.env.REDIS_PORT || '6379'

    const client = createClient({ url: `redis://${host}:${port}` })

    client.on('error', (error) => console.error('Redis:', error.message))

    const state = { connecting: null }

    const connect = async () => {
        state.connecting = state.connecting ?? client.connect().catch((error) => {
            state.connecting = null
            throw error
        })
        await state.connecting
        return client
    }

    const get = async (key) => (await connect()).get(key)

    // ttlSeconds: a chave expira sozinha (o TTL do cache)
    const set = async (key, value, ttlSeconds) => (await connect()).set(key, value, { expiration: { type: 'EX', value: ttlSeconds } })

    const del = async (...keys) => {
        if (keys.length === 0) {
            return 0
        }
        return (await connect()).del(keys)
    }

    const sAdd = async (key, member) => (await connect()).sAdd(key, member)
    const sMembers = async (key) => (await connect()).sMembers(key)

    const hSet = async (key, field, value) => (await connect()).hSet(key, field, value)
    const hDel = async (key, field) => (await connect()).hDel(key, field)
    const hVals = async (key) => (await connect()).hVals(key)

    const close = async () => {
        if (!state.connecting) {
            return
        }
        state.connecting = null
        await client.quit()
    }

    return { connect, get, set, del, sAdd, sMembers, hSet, hDel, hVals, close }
})()
