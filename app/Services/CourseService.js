import { Op } from 'sequelize'
import CourseModel from '../Models/CourseModel.js'
import UserModel from '../Models/UserModel.js'
import UserCourseModel from '../Models/UserCourseModel.js'
import CacheService from './CacheService.js'
import { HttpError, badRequest, notFound } from '../../utils/httpError.js'
import { parsePagination, toPaginated } from '../../utils/pagination.js'
import { requireFields, toId } from '../../utils/validation.js'

/**
 * Cursos (terceira entidade) e a matrícula (N×N usuário ↔ curso, pivô user_courses).
 * A listagem tem cache-aside; toda escrita em curso invalida o cache.
 */
const CACHE_ENTITY = 'courses'
const RULES = { name: {}, professor: {} }

function uniqueNameError(error) {
    if (error?.name === 'SequelizeUniqueConstraintError') {
        return new HttpError(409, 'Já existe um curso com esse nome')
    }
    return error
}

async function findModel(courseId) {
    const course = await CourseModel.findByPk(toId(courseId))

    if (!course) {
        throw notFound('Curso não encontrado')
    }

    return course
}

async function list(query) {
    const { page, limit, offset } = parsePagination(query)
    const search = String(query?.name ?? '').trim()
    const cacheKey = `list:page=${page}:limit=${limit}:name=${search.toLowerCase()}`

    return CacheService.remember(CACHE_ENTITY, cacheKey, async () => {
        const where = search ? { name: { [Op.iLike]: `%${search}%` } } : {}
        const { rows, count } = await CourseModel.findAndCountAll({ where, order: [['name', 'ASC']], limit, offset })

        return toPaginated({ rows: rows.map((row) => row.toJSON()), total: count, page, limit })
    })
}

async function find(courseId) {
    return (await findModel(courseId)).toJSON()
}

async function create(body) {
    const values = requireFields(body, RULES)
    const course = await CourseModel.create(values).catch((error) => { throw uniqueNameError(error) })
    await CacheService.forget(CACHE_ENTITY)
    return course.toJSON()
}

async function update(courseId, body) {
    const course = await findModel(courseId)
    const values = requireFields(body, RULES)
    await course.update(values).catch((error) => { throw uniqueNameError(error) })
    await CacheService.forget(CACHE_ENTITY)
    return course.toJSON()
}

async function remove(courseId) {
    const course = await findModel(courseId)
    await course.destroy()
    await CacheService.forget(CACHE_ENTITY)
}

/** Alunos de um curso (usado pela Tool alunos_do_curso). Sem e-mail, sem senha */
async function students(courseId) {
    const course = await CourseModel.findByPk(toId(courseId), {
        include: [{ model: UserModel, as: 'students', attributes: ['id', 'name'], through: { attributes: [] } }]
    })

    if (!course) {
        throw notFound('Curso não encontrado')
    }

    return course.toJSON()
}

// ── N×N: matrícula do usuário do TOKEN ─────────────────────────────

async function myCourses(userId) {
    const user = await UserModel.findByPk(userId, {
        attributes: ['id'],
        include: [{ model: CourseModel, as: 'courses', through: { attributes: [] } }],
        order: [[{ model: CourseModel, as: 'courses' }, 'name', 'ASC']]
    })

    return user ? user.toJSON().courses : []
}

/** Confere se todos os ids existem; devolve os ids normalizados (sem repetição) */
async function assertCoursesExist(ids) {
    const unique = [...new Set(ids.map((id) => toId(id, 'courseId')))]
    const found = await CourseModel.count({ where: { id: unique } })

    if (found !== unique.length) {
        throw badRequest('Algum curso informado não existe')
    }

    return unique
}

/** POST /me/courses { courseIds: [...] }: a matrícula passa a ser exatamente esse conjunto */
async function setMyCourses(userId, courseIds) {
    if (!Array.isArray(courseIds)) {
        throw badRequest('courseIds precisa ser um array de ids')
    }

    const ids = await assertCoursesExist(courseIds)
    const user = await UserModel.findByPk(userId)

    if (!user) {
        throw notFound('Usuário não encontrado')
    }

    await user.setCourses(ids)

    return myCourses(userId)
}

/** POST /me/courses/:id: associa um curso */
async function attach(userId, courseId) {
    const [id] = await assertCoursesExist([courseId])
    await UserCourseModel.findOrCreate({ where: { id_user: userId, id_course: id } })
    return myCourses(userId)
}

/** DELETE /me/courses/:id: desassocia um curso */
async function detach(userId, courseId) {
    const removed = await UserCourseModel.destroy({ where: { id_user: userId, id_course: toId(courseId) } })

    if (removed === 0) {
        throw notFound('Você não está matriculado neste curso')
    }

    return myCourses(userId)
}

/** A regra da sala do chat: só entra quem tem a relação N×N com o curso */
async function isEnrolled(userId, courseId) {
    const count = await UserCourseModel.count({ where: { id_user: userId, id_course: courseId } })
    return count > 0
}

export default { list, find, create, update, remove, students, myCourses, setMyCourses, attach, detach, isEnrolled }
