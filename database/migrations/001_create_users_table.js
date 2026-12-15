// Usuário: a senha é sempre o HASH do bcrypt (nunca texto puro); picture guarda o NOME do arquivo em storage/users
export async function up(db) {
    await db.query(`
        CREATE TABLE users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            password TEXT NOT NULL,
            picture TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
    `)
}

export async function down(db) {
    await db.query('DROP TABLE IF EXISTS users')
}
