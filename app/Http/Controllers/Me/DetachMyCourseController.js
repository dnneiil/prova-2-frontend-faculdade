import CourseService from '../../../Services/CourseService.js'

/** DELETE /me/courses/:id: desfaz a matrícula do usuário do token */
export default async function DetachMyCourseController(request, response) {
    return response.json(await CourseService.detach(request.userId, request.params.id))
}
