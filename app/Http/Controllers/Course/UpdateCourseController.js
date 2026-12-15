import CourseService from '../../../Services/CourseService.js'

export default async function UpdateCourseController(request, response) {
    return response.json(await CourseService.update(request.params.id, request.body))
}
