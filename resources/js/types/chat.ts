/**
 * Os eventos do websocket tipados de ponta a ponta. O Socket do Socket.IO recebe as duas
 * interfaces como parâmetros de tipo: Socket<ServerToClientEvents, ClientToServerEvents>.
 */

export type ChatMessage = {
    id?: number
    roomId: number
    userId: number
    name: string
    text: string
    sentAt: number
}

export type OnlineUser = {
    userId: number
    name: string
}

export type TypingPayload = {
    roomId: number
    userId: number
    name: string
}

/** O que o navegador ENVIA: os 3 Events do servidor (app/Events/Chat) */
export interface ClientToServerEvents {
    "chat:join": (payload: { roomId: number }) => void
    "chat:message": (payload: { roomId: number; text: string }) => void
    "chat:typing": (payload: { roomId: number }) => void
}

/** O que o navegador RECEBE: só o que volta do exchange (o Event nunca responde direto) */
export interface ServerToClientEvents {
    "chat:online": (payload: { roomId: number; users: OnlineUser[] }) => void
    "chat:message": (payload: ChatMessage) => void
    "chat:typing": (payload: TypingPayload) => void
}
