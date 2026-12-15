import CourseService from '../../../Services/CourseService.js'

/** GET /me/courses: os cursos em que o usuário do token está matriculado (N×N) */
export default async function ListMyCoursesController(request, response) {
    return response.json(await CourseService.myCourses(request.userId))
}
