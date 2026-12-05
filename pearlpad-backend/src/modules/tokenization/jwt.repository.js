import pool from "../../config/db.config.js";

export class JWTRepository {
    async storeToken (userId, tokenHash, type, expiresAt) {
        const result = await pool.query(
            'INSERT INTO tokens (user_id, token_hash, type, expires_at) VALUES ($1, $2, $3, $4) RETURNING id, user_id, type, expires_at', [userId, tokenHash, type, expiresAt]
        );
        return result.rows[0];
    };

    async consumeToken(tokenHash, type) {
        const result = await pool.query(
            'UPDATE tokens SET revoked_at = NOW() WHERE token_hash = $1 AND type = $2 AND revoked_at IS NULL AND expires_at > NOW() RETURNING id, user_id, type', [tokenHash, type]
        );
        return result.rows[0];
    };

    async revokeAllUserTokens(userId, type) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            await client.query(
                'SELECT id FROM users WHERE id = $1 FOR UPDATE', [userId]
            );
            const result = await client.query(
                `UPDATE tokens SET revoked_at = NOW() WHERE user_id = $1 AND type = $2 AND revoked_at IS NULL`, [userId, type]
            );

            await client.query('COMMIT');
            return result.rowCount;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    };

    async rotateRefreshToken({ oldTokenHash, userId, newTokenHash, newExpiresAt }) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            await client.query('SELECT id FROM users WHERE id = $1 FOR UPDATE', [userId]);
            const consumed = await client.query(
                `UPDATE tokens SET revoked_at = NOW() WHERE token_hash = $1 AND user_id = $2 AND type = 'refresh' AND revoked_at IS NULL AND expires_at > NOW() RETURNING id, user_id`, [oldTokenHash, userId]
            );

            if(consumed.rowCount === 0) {
                await client.query('ROLLBACK');
                return null;
            };

            await client.query(
                `INSERT INTO tokens (user_id, token_hash, type, expires_at) VALUES ($1, $2, $3, $4)`, [userId, newTokenHash, 'refresh', newExpiresAt]
            );

            await client.query('COMMIT');
            return consumed.rows[0];
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        };
    };
};