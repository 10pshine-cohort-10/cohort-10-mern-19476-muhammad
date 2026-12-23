export const NOTE_CATEGORIES = ['Work', 'Personal', 'Study', 'Ideas'];

export const Note = {
    tableName: 'notes',
    columns: {
        id: 'SERIAL PRIMARY KEY',
        user_id: 'INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE',
        title: 'VARCHAR(150) NOT NULL',
        content: 'JSONB NOT NULL',
        content_text: "TEXT NOT NULL DEFAULT ''",
        category: "VARCHAR(30) NOT NULL CHECK (category IN ('Work', 'Personal', 'Study', 'Ideas'))",
        is_pinned: 'BOOLEAN NOT NULL DEFAULT FALSE',
        is_archived: 'BOOLEAN NOT NULL DEFAULT FALSE',
        is_trash: 'BOOLEAN NOT NULL DEFAULT FALSE',
        created_at: 'TIMESTAMP DEFAULT NOW()',
        updated_at: 'TIMESTAMP DEFAULT NOW()'
    }
};

export const createNotesTable = `
    CREATE TABLE IF NOT EXISTS notes (
        id              SERIAL PRIMARY KEY,
        user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title           VARCHAR(150) NOT NULL,
        content         JSONB NOT NULL,
        content_text    TEXT NOT NULL DEFAULT '',
        category        VARCHAR(30) NOT NULL CHECK (category IN ('Work', 'Personal', 'Study', 'Ideas')),
        is_pinned       BOOLEAN NOT NULL DEFAULT FALSE,
        is_archived     BOOLEAN NOT NULL DEFAULT FALSE,
        is_trash        BOOLEAN NOT NULL DEFAULT FALSE,
        created_at      TIMESTAMP DEFAULT NOW(),
        updated_at      TIMESTAMP DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);
`;
