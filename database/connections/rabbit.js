import { configDotenv } from 'dotenv'
import { connect as amqpConnect } from 'amqplib'
import { sleep } from '../../utils/sleep.js'

/**
 * RabbitMQ: filas de Jobs (worker) e exchange fanout (websocket).
 */
export default (() => {
    configDotenv({ quiet: true })

    const state = { connection: null, channel: null }

    const options = {
        protocol: 'amqp',
        hostname: process.env.RABBITMQ_HOST || 'rabbitmq_host',
        port: Number(process.env.RABBITMQ_PORT || 5672),
        username: process.env.RABBITMQ_USER,
        password: process.env.RABBITMQ_PASSWORD
    }

    const MAX_ATTEMPTS = 15
    const RETRY_SECONDS = 4

    const tryConnect = async (attempt) => {
        try {
            return await amqpConnect(options)
        } catch (error) {
            if (attempt >= MAX_ATTEMPTS) {
                throw error
            }
            console.warn(`RabbitMQ indisponível (tentativa ${attempt}/${MAX_ATTEMPTS}), nova tentativa em ${RETRY_SECONDS}s...`)
            await sleep(RETRY_SECONDS)
            return tryConnect(attempt + 1)
        }
    }

    const connect = async () => {
        if (state.connection) {
            return state.connection
        }
        state.connection = await tryConnect(1)
        state.connection.on('close', () => {
            state.connection = null
            state.channel = null
        })
        return state.connection
    }

    const isConnected = () => state.connection !== null

    const createChannel = async () => {
        if (state.channel) {
            return state.channel
        }
        const connection = await connect()
        state.channel = await connection.createChannel()
        return state.channel
    }

    // Exchange fanout: copia a mensagem para TODAS as filas ligadas a ele
    const assertExchange = async (exchange) => {
        const channel = await createChannel()
        await channel.assertExchange(exchange, 'fanout', { durable: false })
        return channel
    }

    // Producer do websocket: publica no exchange; quem entrega é o fanout
    const notify = async (exchange, event, payload) => {
        const channel = await assertExchange(exchange)
        return channel.publish(exchange, '', Buffer.from(JSON.stringify({ event, payload })))
    }

    // Consumer do websocket: fila DINÂMICA (nome vazio, exclusive) só deste processo, ligada ao exchange
    const subscribe = async (exchange, onNotification) => {
        const channel = await assertExchange(exchange)
        const { queue } = await channel.assertQueue('', { exclusive: true })
        await channel.bindQueue(queue, exchange, '')
        console.log(`Fila dinâmica ${queue} ligada ao exchange ${exchange}`)

        return channel.consume(queue, (message) => {
            if (!message) {
                return
            }
            const { event, payload } = JSON.parse(message.content.toString())
            onNotification(event, payload)
        }, { noAck: true })
    }

    const assertQueue = async (queue) => {
        const channel = await createChannel()
        await channel.assertQueue(queue, { durable: true })
        return channel
    }

    // Producer de Job: entrega a mensagem na fila (o worker consome)
    const publish = async (queue, message) => {
        const channel = await assertQueue(queue)
        return channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)), { persistent: true })
    }

    // Consumer de Job: uma mensagem por vez (prefetch 1), ack depois do handle
    const consume = async (queue, onMessage) => {
        const channel = await assertQueue(queue)
        await channel.prefetch(1)

        return channel.consume(queue, async (message) => {
            if (!message) {
                return
            }
            await onMessage(message)
            channel.ack(message)
        }, { noAck: false })
    }

    const close = async () => {
        const { channel, connection } = state
        state.channel = null
        state.connection = null

        if (channel) {
            await channel.close().catch(() => null)
        }
        if (connection) {
            await connection.close().catch(() => null)
        }
    }

    return { connect, isConnected, createChannel, assertExchange, notify, subscribe, assertQueue, publish, consume, close }
})()
