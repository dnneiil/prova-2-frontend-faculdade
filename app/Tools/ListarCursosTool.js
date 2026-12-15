import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import CourseService from '../Services/CourseService.js'

export default createTool({
    name: 'listar_cursos',
    description:
        'Lista os cursos da faculdade (id, nome e professor), em ordem alfabética e paginado; filtra opcionalmente por trecho do nome. ' +
        'USE quando perguntarem quais cursos existem, quem é o professor de um curso ou o id de um curso ' +
        '(o id é necessário para alunos_do_curso e ultimas_mensagens_da_sala). ' +
        'NÃO USE para procurar pessoas (use buscar_usuarios) nem para ver quem está matriculado (use alunos_do_curso).',
    input: {
        nome: z.string().optional().describe('Trecho do nome do curso para filtrar (sem diferenciar maiúsculas). Se omitido, lista todos.'),
        pagina: z.number().int().min(1).default(1).describe('Página (começa em 1). Padrão: 1.'),
        limite: z.number().int().min(1).max(50).default(20).describe('Cursos por página (1 a 50). Padrão: 20.')
    },
    handle: async ({ nome, pagina, limite }) => {
        const { value } = await CourseService.list({ name: nome, page: pagina, limit: limite })
        return value
    }
})
