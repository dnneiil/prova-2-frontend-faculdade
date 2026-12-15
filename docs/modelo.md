# Modelo de dados

Tema: **Faculdade**. Entidades: **Usuário**, **Endereço** e **Curso**, mais a tabela pivô **user_courses** (matrícula) e **messages** (chat).

- **1×N**: um usuário tem muitos endereços (`addresses.id_user → users.id`)
- **N×N**: usuário ↔ curso, pela pivô `user_courses` (Model `UserCourseModel`)
- **Imagem**: `users.picture` guarda o **nome** do arquivo gravado no volume `storage-volume` (`storage/users/`)
- **Chat**: a sala é um curso; cada mensagem pertence a um curso e a um usuário

```mermaid
erDiagram
    USERS ||--o{ ADDRESSES : "tem (1×N)"
    USERS ||--o{ USER_COURSES : "se matricula"
    COURSES ||--o{ USER_COURSES : "recebe (N×N)"
    COURSES ||--o{ MESSAGES : "é a sala de"
    USERS ||--o{ MESSAGES : "escreve"

    USERS {
        int id PK
        varchar name
        varchar email UK
        text password "hash bcrypt"
        text picture "nome do arquivo (nullable)"
        timestamptz created_at
        timestamptz updated_at
    }
    ADDRESSES {
        int id PK
        int id_user FK
        varchar name
        varchar district
        varchar city
        timestamptz created_at
        timestamptz updated_at
    }
    COURSES {
        int id PK
        varchar name UK
        varchar professor
        timestamptz created_at
        timestamptz updated_at
    }
    USER_COURSES {
        int id_user PK,FK
        int id_course PK,FK
        timestamptz created_at
        timestamptz updated_at
    }
    MESSAGES {
        int id PK
        int id_course FK
        int id_user FK
        text text
        timestamptz sent_at
    }
```

## Índice do Elasticsearch

Índice `users`, `_id` = id do Postgres. Campos: `id`, `name`, `email`, `created_at`. **A senha nunca entra no índice.**
Quem escreve: só o `SyncElasticJob` (fila `sync-elastic`).
