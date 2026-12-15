import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const CONSTANTS = Object.freeze({
    DIR: ROOT,
    STORAGE_USERS: path.join(ROOT, 'storage', 'users'),
    JWT_EXPIRES_IN: Number(process.env.JWT_EXPIRES_IN || 86400),
    CACHE_TTL_SECONDS: Number(process.env.CACHE_TTL_SECONDS || 60),
    QUEUES: Object.freeze({
        SAVE_MESSAGE: 'save-message',
        SYNC_ELASTIC: 'sync-elastic'
    })
})

export default CONSTANTS
