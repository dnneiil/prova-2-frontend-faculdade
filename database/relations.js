import UserModel from '../app/Models/UserModel.js'
import AddressModel from '../app/Models/AddressModel.js'
import CourseModel from '../app/Models/CourseModel.js'
import UserCourseModel from '../app/Models/UserCourseModel.js'
import MessageModel from '../app/Models/MessageModel.js'

const state = { isReady: false }

export default function initRelations() {
    if (state.isReady) {
        return
    }
    state.isReady = true

    // 1×N: um usuário tem muitos endereços; o endereço pertence a um usuário
    UserModel.hasMany(AddressModel, { foreignKey: 'id_user', as: 'addresses' })
    AddressModel.belongsTo(UserModel, { foreignKey: 'id_user', as: 'user' })

    // N×N: usuário ↔ curso, pela pivô user_courses (UserCourseModel)
    UserModel.belongsToMany(CourseModel, { through: UserCourseModel, foreignKey: 'id_user', otherKey: 'id_course', as: 'courses' })
    CourseModel.belongsToMany(UserModel, { through: UserCourseModel, foreignKey: 'id_course', otherKey: 'id_user', as: 'students' })

    // Mensagem do chat: pertence a um curso (a sala) e a um usuário (o autor)
    MessageModel.belongsTo(UserModel, { foreignKey: 'id_user', as: 'user' })
    MessageModel.belongsTo(CourseModel, { foreignKey: 'id_course', as: 'course' })
    CourseModel.hasMany(MessageModel, { foreignKey: 'id_course', as: 'messages' })
}
