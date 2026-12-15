import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import ChatService from '../Services/ChatService.js'

export default createTool({
    name: 'ultimas_mensagens_da_sala',
    description:
        'Lê as últimas mensagens gravadas no chat da sala de um curso (autor, texto e horário), da mais antiga para a mais nova. ' +
        'USE quando perguntarem o que foi dito, combinado ou perguntado no chat de um curso, ou quem falou por último. ' +
        'Precisa do id do curso (a sala é o curso): se só tiver o nome, chame listar_cursos antes. ' +
        'NÃO USE para listar cursos nem para saber quem está matriculado (use alunos_do_curso).',
    input: {
        curso_id: z.number().int().min(1).describe('Id do curso cuja sala de chat será lida (veja listar_cursos).'),
        limite: z.number().int().min(1).max(100).default(20).describe('Quantas mensagens trazer (1 a 100). Padrão: 20.')
    },
    handle: async ({ curso_id: courseId, limite }) => {
        const messages = await ChatService.lastMessages(courseId, limite)
        return messages.map(({ name, text, sentAt }) => ({ autor: name, texto: text, enviada_em: new Date(sentAt).toISOString() }))
    }
})
