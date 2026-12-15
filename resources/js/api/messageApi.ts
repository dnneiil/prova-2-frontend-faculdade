import clientApi from "./_clientApi"
import type { ChatMessage } from "../types/chat"

/** GET /courses/:id/messages: histórico da sala (só quem é matriculado) */
export const listRoomMessagesApi = async (roomId: number, signal?: AbortSignal): Promise<ChatMessage[]> => {
    const { data } = await clientApi.get<ChatMessage[]>(`/courses/${roomId}/messages`, { params: { limit: 50 }, signal })
    return data
}
