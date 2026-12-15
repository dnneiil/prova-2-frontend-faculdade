import dotenv from 'dotenv'
import initRelations from '../database/relations.js'

/**
 * Inicializador comum aos 5 entrypoints: variáveis de ambiente + relacionamentos do Sequelize.
 */
export default function app() {
    dotenv.config({ quiet: true })
    initRelations()
}
