export const tokenization = {
    tableName: 'tokens',
    columns: {
        id: 'SERIAL PRIMARY KEY',
        user_id: 'INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE',
        token_hash: 'TEXT UNIQUE NOT NULL',
        type: "VARCHAR(20) NOT NULL CHECK (type IN('refresh', 'reset', 'activation'))",
        expires_at: 'TIMESTAMP NOT NULL',
        revoked_at: 'TIMESTAMP',
        created_at: 'TIMESTAMP DEFAULT NOW()'
    }
};

export const createTokenTable = `
    CREATE TABLE IF NOT EXISTS tokens (
        id              SERIAL PRIMARY KEY,
        user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash      TEXT UNIQUE NOT NULL,
        type            VARCHAR(20) NOT NULL CHECK (type IN('refresh', 'reset', 'activation')),
        expires_at      TIMESTAMP NOT NULL,
        revoked_at      TIMESTAMP,
        created_at      TIMESTAMP DEFAULT NOW()
    );
`