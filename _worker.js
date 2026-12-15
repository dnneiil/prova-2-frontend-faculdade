import { Command } from 'commander'
import path from 'node:path'
import app from './bootstrap/app.js'
import CONSTANTS from './bootstrap/config.js'
import loadJobs from './utils/loadJobs.js'
import rabbit from './database/connections/rabbit.js'

/**
 * Entrypoint worker (um container por fila): node _worker.js --queue=save-message
 * Unidade de execução: Job, em app/Jobs. O entrypoint não conhece nenhum Job: o loader varre a pasta.
 */
app()

const program = new Command()
    .name('worker')
    .description('Consome uma fila do RabbitMQ e roda os Jobs dela')
    .requiredOption('--queue <queue>', 'Nome da fila')
    .parse(process.argv)

const { queue } = program.opts()
const jobs = await loadJobs(path.join(CONSTANTS.DIR, 'app', 'Jobs'))

const shutdown = async () => {
    console.log('Encerrando worker...')
    await rabbit.close()
    process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

await rabbit.connect()

console.log(`Worker pronto na fila "${queue}". Jobs conhecidos: ${Object.keys(jobs).join(', ')}`)

// Lê { job, payload } da mensagem; mensagem ilegível ou Job desconhecido é descartado (ack) com log
const readMessage = (message) => {
    try {
        return JSON.parse(message.content.toString())
    } catch {
        return {}
    }
}

await rabbit.consume(queue, async (message) => {
    const { job: jobName, payload } = readMessage(message)
    const job = jobs[jobName]

    if (!job) {
        console.error(`Job desconhecido na fila ${queue}: ${jobName}`)
        return
    }

    try {
        await job.handle(payload)
    } catch (error) {
        console.error(`Erro no ${jobName}:`, error.message)
    }
})
