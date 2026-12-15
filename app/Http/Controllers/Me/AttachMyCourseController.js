import CourseService from '../../../Services/CourseService.js'

/** POST /me/courses/:id: matricula o usuário do token num curso */
export default async function AttachMyCourseController(request, response) {
    return response.status(201).json(await CourseService.attach(request.userId, request.params.id))
}
