import CourseService from '../../../Services/CourseService.js'

export default async function CreateCourseController(request, response) {
    return response.status(201).json(await CourseService.create(request.body))
}
