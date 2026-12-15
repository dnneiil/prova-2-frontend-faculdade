import { useEffect, useRef, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { io } from "socket.io-client"
import type { Socket } from "socket.io-client"
import { getMeApi } from "../api/meApi"
import { listRoomMessagesApi } from "../api/messageApi"
import { useAxios } from "../hooks/useAxios"
import type { ChatMessage, ClientToServerEvents, OnlineUser, ServerToClientEvents, TypingPayload } from "../types/chat"
import { logout } from "../utils/auth"
import { getErrorMessage } from "../utils/getErrorMessage"
import { Alert } from "./Alert"
import { Loading } from "./Loading"

type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>

const TYPING_SHOW_MS = 3000
const TYPING_THROTTLE_MS = 1500

const formatTime = (sentAt: number): string =>
    new Date(sentAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })

/**
 * V9: chat da sala do curso. A sala é um curso com o qual o usuário tem a N×N (matrícula).
 * O mesmo cookie auth_token abre o túnel (withCredentials): quem eu sou vem do token, nunca do payload.
 */
export function ChatApp() {
    const { data: me, error: meError, isLoading } = useAxios(getMeApi, "me")
    const [roomId, setRoomId] = useState<number | null>(null)
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [online, setOnline] = useState<OnlineUser[]>([])
    const [typing, setTyping] = useState<TypingPayload | null>(null)
    const [text, setText] = useState("")
    const [error, setError] = useState("")
    const [isConnected, setIsConnected] = useState(false)
    const [isJoined, setIsJoined] = useState(false)

    const socketRef = useRef<ChatSocket | null>(null)
    const listRef = useRef<HTMLDivElement>(null)
    const lastTypingRef = useRef(0)
    const roomIdRef = useRef<number | null>(null)
    const myIdRef = useRef<number | null>(null)

    // Efeito 1: abre o túnel uma vez; a limpeza desliga os listeners e desconecta
    useEffect(() => {
        const socket: ChatSocket = io({ withCredentials: true, transports: ["websocket"] })

        const handleConnect = () => {
            setIsConnected(true)
            if (roomIdRef.current) {
                socket.emit("chat:join", { roomId: roomIdRef.current })
            }
        }
        const handleDisconnect = () => {
            setIsConnected(false)
            setIsJoined(false)
        }
        const handleConnectError = (err: Error) => {
            if (err.message.startsWith("Token")) {
                logout()
                return
            }
            setError("Não foi possível conectar ao chat")
        }
        const handleMessage = (message: ChatMessage) => {
            if (message.roomId !== roomIdRef.current) {
                return
            }
            setMessages((current) => [...current, message])
            setTyping((current) => (current?.userId === message.userId ? null : current))
        }
        const handleOnline = ({ roomId: onlineRoom, users }: { roomId: number; users: OnlineUser[] }) => {
            if (onlineRoom !== roomIdRef.current) {
                return
            }
            setOnline(users)
            // Entrei de verdade quando eu mesmo apareço na lista de online da sala
            setIsJoined(users.some(({ userId }) => userId === myIdRef.current))
        }
        const handleTyping = (payload: TypingPayload) => {
            if (payload.roomId !== roomIdRef.current) {
                return
            }
            setTyping(payload)
        }

        socket.on("connect", handleConnect)
        socket.on("disconnect", handleDisconnect)
        socket.on("connect_error", handleConnectError)
        socket.on("chat:message", handleMessage)
        socket.on("chat:online", handleOnline)
        socket.on("chat:typing", handleTyping)
        socketRef.current = socket

        return () => {
            socket.removeAllListeners()
            socket.disconnect()
            socketRef.current = null
        }
    }, [])

    // Guarda o meu id numa referência: os listeners do socket (criados uma vez) leem o valor atual
    useEffect(() => {
        myIdRef.current = me?.id ?? null
    }, [me])

    // Efeito 2: ao escolher a sala, entra nela (chat:join) e carrega o histórico; a limpeza cancela a requisição
    useEffect(() => {
        roomIdRef.current = roomId
        setMessages([])
        setOnline([])
        setTyping(null)
        setIsJoined(false)

        if (!roomId) {
            return
        }

        socketRef.current?.emit("chat:join", { roomId })

        const controller = new AbortController()
        const loadHistory = async () => {
            try {
                const history = await listRoomMessagesApi(roomId, controller.signal)
                setMessages((current) => [...history, ...current.filter(({ sentAt }) => sentAt > (history.at(-1)?.sentAt ?? 0))])
            } catch (err) {
                if (controller.signal.aborted) {
                    return
                }
                setError(getErrorMessage(err, "Falha ao carregar o histórico"))
            }
        }
        loadHistory()

        return () => controller.abort()
    }, [roomId])

    // Efeito 3: "fulano está digitando…" some sozinho depois de 3 s
    useEffect(() => {
        if (!typing) {
            return
        }
        const timer = setTimeout(() => setTyping(null), TYPING_SHOW_MS)
        return () => clearTimeout(timer)
    }, [typing])

    // Efeito 4: rola só a caixa de mensagens até o fim
    useEffect(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" })
    }, [messages])

    const handleRoomChange = (event: ChangeEvent<HTMLSelectElement>) => {
        setError("")
        setRoomId(Number(event.target.value) || null)
    }

    const handleTextChange = (event: ChangeEvent<HTMLInputElement>) => {
        setText(event.target.value)
        const now = Date.now()
        if (!roomId || now - lastTypingRef.current < TYPING_THROTTLE_MS) {
            return
        }
        lastTypingRef.current = now
        socketRef.current?.emit("chat:typing", { roomId })
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const trimmed = text.trim()
        if (!trimmed || !roomId || !isJoined) {
            return
        }
        socketRef.current?.emit("chat:message", { roomId, text: trimmed })
        setText("")
    }

    const handleCloseError = () => setError("")

    if (isLoading) {
        return <Loading />
    }

    if (meError || !me) {
        return <Alert variant="danger" message={meError || "Falha ao carregar o usuário"} />
    }

    const isTypingVisible = typing !== null && typing.userId !== me.id
    const statusClass = isConnected ? "text-bg-success" : "text-bg-secondary"

    return (
        <div className="row g-4">
            <div className="col-lg-8">
                <Alert variant="danger" message={error} onClose={handleCloseError} />
                <div className="card">
                    <div className="card-header d-flex gap-2 align-items-center flex-wrap">
                        <select className="form-select w-auto" value={roomId ?? ""} onChange={handleRoomChange}>
                            <option value="">Escolha a sala (seus cursos)</option>
                            {me.courses.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                        </select>
                        <span className={`badge ms-auto ${statusClass}`}>{isConnected ? "conectado" : "conectando..."}</span>
                    </div>
                    <div ref={listRef} className="card-body" style={{ height: "55vh", overflowY: "auto" }}>
                        {me.courses.length === 0 && <p className="text-muted">Você não está matriculado em nenhum curso. Vá em <a href="/enrollment">Matrícula</a>.</p>}
                        {me.courses.length > 0 && !roomId && <p className="text-muted">Escolha uma sala para entrar.</p>}
                        {roomId && messages.length === 0 && <p className="text-muted">Nenhuma mensagem ainda. Escreva a primeira.</p>}
                        {messages.map((message) => {
                            const isMine = message.userId === me.id
                            return (
                                <div key={`${message.sentAt}-${message.userId}-${message.id ?? message.text}`} className={`d-flex flex-column mb-2 ${isMine ? "align-items-end" : "align-items-start"}`}>
                                    <small className="text-muted">{isMine ? "você" : message.name} · {formatTime(message.sentAt)}</small>
                                    <span className={`rounded-3 px-3 py-2 ${isMine ? "bg-primary text-white" : "bg-body-secondary"}`} style={{ maxWidth: "75%", whiteSpace: "pre-wrap" }}>{message.text}</span>
                                </div>
                            )
                        })}
                    </div>
                    <div className="px-3 small text-muted" style={{ minHeight: "1.5em" }}>{isTypingVisible && `${typing?.name} está digitando…`}</div>
                    <form className="card-footer d-flex gap-2" onSubmit={handleSubmit}>
                        <input className="form-control" value={text} onChange={handleTextChange} placeholder="Digite uma mensagem..." maxLength={500} disabled={!isJoined} />
                        <button type="submit" className="btn btn-primary" disabled={!isJoined || !text.trim()}>Enviar</button>
                    </form>
                </div>
            </div>
            <div className="col-lg-4">
                <div className="card">
                    <div className="card-header"><strong>Online na sala ({online.length})</strong></div>
                    <ul className="list-group list-group-flush">
                        {online.length === 0 && <li className="list-group-item text-muted">Ninguém por aqui.</li>}
                        {online.map(({ userId, name }) => (
                            <li key={userId} className="list-group-item">🟢 {name}{userId === me.id ? " (você)" : ""}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    )
}
