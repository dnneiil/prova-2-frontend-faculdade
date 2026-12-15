import CourseService from '../../../Services/CourseService.js'

export default async function DeleteCourseController(request, response) {
    await CourseService.remove(request.params.id)
    return response.status(204).end()
}
