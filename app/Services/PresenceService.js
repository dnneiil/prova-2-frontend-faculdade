import redis from '../../database/connections/redis.js'

/**
 * Quem está online em cada sala. Fica no Redis (um HASH por sala: socketId → usuário),
 * então a lista vale para TODAS as réplicas do websocket, não só para a que recebeu a conexão.
 */
const keyOf = (roomId) => `presence:course:${roomId}`

async function join(roomId, socketId, user) {
    await redis.hSet(keyOf(roomId), socketId, JSON.stringify({ userId: user.id, name: user.name }))
}

async function leave(roomId, socketId) {
    await redis.hDel(keyOf(roomId), socketId)
}

/** Lista sem repetição: o mesmo usuário com duas abas aparece uma vez */
async function list(roomId) {
    const values = await redis.hVals(keyOf(roomId))
    const byUser = new Map(values.map((value) => JSON.parse(value)).map((user) => [user.userId, user]))

    return [...byUser.values()].sort((a, b) => a.name.localeCompare(b.name))
}

export default { join, leave, list }
