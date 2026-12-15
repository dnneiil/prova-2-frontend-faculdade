import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import ElasticService from '../Services/ElasticService.js'

export default createTool({
    name: 'buscar_usuarios',
    description:
        'Busca usuários (alunos) pelo NOME ou E-MAIL no índice do Elasticsearch, tolerando erro de digitação ' +
        '(ex.: "mariana duart" encontra "Mariana Duarte"). Devolve id, nome e e-mail, paginado. ' +
        'USE quando a pergunta trouxer um nome ou e-mail (ou parte dele) e quiser saber quem é, se existe ou o id de alguém. ' +
        'NÃO USE para listar cursos (use listar_cursos), para saber quem está matriculado num curso (use alunos_do_curso) ' +
        'nem para ler o chat (use ultimas_mensagens_da_sala). Nunca devolve senha.',
    input: {
        termo: z.string().min(1).describe('Nome ou e-mail (ou um pedaço) de quem procurar. Ex.: "joao", "carla.mendes".'),
        pagina: z.number().int().min(1).default(1).describe('Página do resultado (começa em 1). Padrão: 1.'),
        limite: z.number().int().min(1).max(50).default(10).describe('Resultados por página (1 a 50). Padrão: 10.')
    },
    handle: async ({ termo, pagina, limite }) => ElasticService.search(termo, { page: pagina, limit: limite })
})
