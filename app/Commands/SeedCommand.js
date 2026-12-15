import bcrypt from 'bcrypt'
import sequelize from '../../database/connections/sequelize.js'
import UserModel from '../Models/UserModel.js'
import AddressModel from '../Models/AddressModel.js'
import CourseModel from '../Models/CourseModel.js'
import UserCourseModel from '../Models/UserCourseModel.js'
import MessageModel from '../Models/MessageModel.js'
import CacheService from '../Services/CacheService.js'
import redis from '../../database/connections/redis.js'
import { createCommand } from '../../utils/command.js'
import { TEST_USER, USERS, COURSES, ADDRESSES, MESSAGES } from '../../database/seeds/data.js'

/**
 * node _command.js seed
 * Popula todas as entidades: usuários (senha com bcrypt), endereços (1×N), cursos, matrículas (N×N)
 * e algumas mensagens de chat. Inclui o usuário de teste do README.
 * Idempotente: apaga os dados antes de inserir. O índice do Elastic é populado depois, pelo reindex.
 */
export default createCommand({
    name: 'seed',
    description: 'Popula o banco com dados de teste (inclui o usuário de teste do README)',
    handle: async () => {
        try {
            await sequelize.transaction(async (transaction) => {
                await sequelize.query('TRUNCATE messages, user_courses, addresses, courses, users RESTART IDENTITY CASCADE', { transaction })

                const hash = await bcrypt.hash(TEST_USER.password, 10)
                const users = await UserModel.bulkCreate(
                    [TEST_USER, ...USERS].map(({ name, email }) => ({ name, email, password: hash })),
                    { transaction, returning: true }
                )
                console.log(`✓ ${users.length} usuários (senha com bcrypt)`)

                const courses = await CourseModel.bulkCreate(COURSES, { transaction, returning: true })
                console.log(`✓ ${courses.length} cursos`)

                // Cada usuário ganha 1 endereço; os de índice par (o de teste incluso) ganham 2
                const addresses = users.flatMap((user, index) => {
                    const picks = index % 2 === 0 ? [index, index + 5] : [index]
                    return picks.map((pick) => ({ ...ADDRESSES[pick % ADDRESSES.length], id_user: user.id }))
                })
                await AddressModel.bulkCreate(addresses, { transaction })
                console.log(`✓ ${addresses.length} endereços (1×N)`)

                // O usuário de teste está nos 3 primeiros cursos; os outros em 2 cursos cada, em rodízio
                const enrollments = users.flatMap((user, index) => {
                    const picks = index === 0 ? [0, 1, 2] : [index % courses.length, (index + 3) % courses.length]
                    return [...new Set(picks)].map((pick) => ({ id_user: user.id, id_course: courses[pick].id }))
                })
                await UserCourseModel.bulkCreate(enrollments, { transaction })
                console.log(`✓ ${enrollments.length} matrículas (N×N)`)

                const enrolledIn = (courseId) => enrollments.filter(({ id_course }) => id_course === courseId).map(({ id_user }) => id_user)
                const now = Date.now()
                const messages = MESSAGES.map((text, index) => {
                    const course = courses[index % 3]
                    const members = enrolledIn(course.id)
                    return { id_course: course.id, id_user: members[index % members.length], text, sent_at: new Date(now - (MESSAGES.length - index) * 60000) }
                })
                await MessageModel.bulkCreate(messages, { transaction })
                console.log(`✓ ${messages.length} mensagens de chat`)
            })

            await Promise.all([CacheService.forget('users'), CacheService.forget('courses')])

            console.log(`Seed concluída. Login de teste: ${TEST_USER.email} / ${TEST_USER.password}`)
            console.log('Próximo passo: node _command.js reindex (popula o Elasticsearch pelo worker)')
        } finally {
            await sequelize.close()
            await redis.close().catch(() => null)
        }
    }
})
