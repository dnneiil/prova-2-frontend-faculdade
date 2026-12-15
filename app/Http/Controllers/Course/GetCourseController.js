import CourseService from '../../../Services/CourseService.js'

export default async function GetCourseController(request, response) {
    return response.json(await CourseService.find(request.params.id))
}
