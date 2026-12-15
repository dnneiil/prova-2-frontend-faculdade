import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

/** Model da tabela pivô da N×N usuário ↔ curso (a matrícula) */
const UserCourseModel = sequelize.define('UserCourseModel', {
    id_user: { type: DataTypes.INTEGER, primaryKey: true },
    id_course: { type: DataTypes.INTEGER, primaryKey: true }
}, {
    tableName: 'user_courses',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
})

export default UserCourseModel
