import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

/**
 * defaultScope sem password: nenhuma consulta comum devolve a senha (nem /me, nem listagens, nem Tools).
 * Só o login usa o scope "withPassword", para o bcrypt.compare.
 */
const UserModel = sequelize.define('UserModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(255), allowNull: false },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    password: { type: DataTypes.TEXT, allowNull: false },
    picture: { type: DataTypes.TEXT, allowNull: true }
}, {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    defaultScope: { attributes: { exclude: ['password'] } },
    scopes: { withPassword: { attributes: { include: ['password'] } } }
})

// Garantia extra: mesmo um objeto carregado com senha não a leva para o JSON
UserModel.prototype.toJSON = function toJSON() {
    const { password, ...safe } = this.get({ plain: true })
    return safe
}

export default UserModel
