// Mensagens do chat: a sala é o curso (id_course) e o autor é o usuário do token (id_user).
// Quem grava é o SaveMessageJob, no worker da fila save-message, e nunca o websocket.
export async function up(db) {
    await db.query(`
        CREATE TABLE messages (
            id SERIAL PRIMARY KEY,
            id_course INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
            id_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            text TEXT NOT NULL,
            sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `)
    await db.query('CREATE INDEX messages_id_course_sent_at_index ON messages (id_course, sent_at DESC)')
}

export async function down(db) {
    await db.query('DROP TABLE IF EXISTS messages')
}
