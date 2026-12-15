import CourseService from '../../../Services/CourseService.js'

/** GET /courses?page=&limit=: paginado, com cache-aside (X-Cache: HIT ou MISS) */
export default async function ListCourseController(request, response) {
    const { value, isHit } = await CourseService.list(request.query)
    response.set('X-Cache', isHit ? 'HIT' : 'MISS')
    return response.json(value)
}
