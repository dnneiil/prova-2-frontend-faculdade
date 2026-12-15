import ChatService from '../../../Services/ChatService.js'

/** GET /courses/:id/messages: histórico do chat da sala; só para quem está matriculado (N×N) */
export default async function ListCourseMessagesController(request, response) {
    return response.json(await ChatService.historyFor(request.userId, request.params.id, request.query.limit))
}
