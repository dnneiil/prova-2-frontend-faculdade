import CourseService from '../../../Services/CourseService.js'

/** POST /me/courses { courseIds: number[] }: a matrícula passa a ser exatamente esse conjunto (associa e desassocia) */
export default async function SetMyCoursesController(request, response) {
    return response.json(await CourseService.setMyCourses(request.userId, request.body?.courseIds))
}
