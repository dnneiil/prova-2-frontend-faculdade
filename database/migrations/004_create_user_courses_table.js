// Tabela pivô da N×N usuário ↔ curso (a matrícula). Chave primária composta: ninguém se matricula duas vezes
export async function up(db) {
    await db.query(`
        CREATE TABLE user_courses (
            id_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            id_course INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id_user, id_course)
        )
    `)
}

export async function down(db) {
    await db.query('DROP TABLE IF EXISTS user_courses')
}
