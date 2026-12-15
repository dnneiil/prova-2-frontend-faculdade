import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import CourseService from '../Services/CourseService.js'

export default createTool({
    name: 'alunos_do_curso',
    description:
        'Mostra um curso e a lista de alunos matriculados nele (a relação N×N usuário ↔ curso): id e nome de cada aluno. ' +
        'USE quando perguntarem quem faz, quem está matriculado ou quantos alunos tem um curso. Precisa do id do curso: ' +
        'se só tiver o nome, chame listar_cursos antes. ' +
        'NÃO USE para buscar uma pessoa pelo nome (use buscar_usuarios) nem para ler o que foi dito no chat (use ultimas_mensagens_da_sala). ' +
        'Não devolve e-mail nem senha.',
    input: {
        curso_id: z.number().int().min(1).describe('Id do curso (veja listar_cursos).')
    },
    handle: async ({ curso_id: courseId }) => {
        const course = await CourseService.students(courseId)
        return { ...course, total_alunos: course.students.length }
    }
})
