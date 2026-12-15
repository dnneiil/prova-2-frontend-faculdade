import ElasticService from '../../../Services/ElasticService.js'

/** GET /search/users?q=&page=&limit=: busca no Elasticsearch (multi_match + fuzziness), formato paginado */
export default async function SearchUserController(request, response) {
    return response.json(await ElasticService.search(request.query.q, request.query))
}
