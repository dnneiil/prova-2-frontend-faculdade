import { Router } from 'express'
import ListCourseController from '../app/Http/Controllers/Course/ListCourseController.js'
import GetCourseController from '../app/Http/Controllers/Course/GetCourseController.js'
import CreateCourseController from '../app/Http/Controllers/Course/CreateCourseController.js'
import UpdateCourseController from '../app/Http/Controllers/Course/UpdateCourseController.js'
import DeleteCourseController from '../app/Http/Controllers/Course/DeleteCourseController.js'
import ListCourseMessagesController from '../app/Http/Controllers/Course/ListCourseMessagesController.js'

const router = Router()

router.get('/', ListCourseController)
router.post('/', CreateCourseController)
router.get('/:id', GetCourseController)
router.put('/:id', UpdateCourseController)
router.delete('/:id', DeleteCourseController)
router.get('/:id/messages', ListCourseMessagesController)

export default router
