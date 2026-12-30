import pool from '../../config/db.config.js';

export class NotesRepository {
    async createNote(userId, data) {
        try {
            const {
                title,
                content,
                content_text,
                category
            } = data;

            const result = await pool.query(
                `INSERT INTO notes (user_id, title, content, content_text, category)
                VALUES ($1, $2, $3::jsonb, $4, $5)
                 RETURNING *`,
                [userId, title, JSON.stringify(content), content_text, category]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        };
    };

    async getNoteById(id, userId) {
        try {
            const result = await pool.query(
                'SELECT * FROM notes WHERE id = $1 AND user_id = $2',
                [id, userId]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        };
    };

    async getAllNotes(userId, filters = {}) {
        try {
            const conditions = ['user_id = $1'];
            const values = [userId];
            let counter = 2;

            if (filters.category !== undefined) {
                conditions.push(`category = $${counter++}`);
                values.push(filters.category);
            }

            if (filters.is_pinned !== undefined) {
                conditions.push(`is_pinned = $${counter++}`);
                values.push(filters.is_pinned);
            }

            if (filters.is_archived !== undefined) {
                conditions.push(`is_archived = $${counter++}`);
                values.push(filters.is_archived);
            }

            if (filters.is_trash !== undefined) {
                conditions.push(`is_trash = $${counter++}`);
                values.push(filters.is_trash);
            }

            if (filters.search !== undefined) {
                const escaped = filters.search.replace(/[\\%_]/g, '\\$&');
                conditions.push(
                    `(title ILIKE $${counter} ESCAPE '\\' OR content_text ILIKE $${counter} ESCAPE '\\')`
                );
                values.push(`%${escaped}%`);
                counter++;
            }

            const result = await pool.query(
                `SELECT * FROM notes
                WHERE ${conditions.join(' AND ')}
                ORDER BY is_pinned DESC, updated_at DESC`,
                values
            );
            return result.rows;
        } catch (error) {
            throw error;
        };
    };

    async updateNote(id, userId, data) {
        try {
            const values = [];
            const fields = [];
            let counter = 1;

            if (data.title !== undefined) {
                fields.push(`title = $${counter++}`);
                values.push(data.title);
            }

            if (data.content !== undefined) {
                fields.push(`content = $${counter++}::jsonb`);
                values.push(JSON.stringify(data.content));
            }

            if (data.content_text !== undefined) {
                fields.push(`content_text = $${counter++}`);
                values.push(data.content_text);
            }

            if (data.category !== undefined) {
                fields.push(`category = $${counter++}`);
                values.push(data.category);
            }

            fields.push('updated_at = NOW()');
            values.push(id, userId);

            const idParam = counter++;
            const userParam = counter;

            const result = await pool.query(
                `UPDATE notes
                SET ${fields.join(', ')}
                WHERE id = $${idParam} AND user_id = $${userParam} AND is_trash = FALSE
                 RETURNING *`,
                values
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        };
    };

    async pinNote(id, userId) {
        try {
            const result = await pool.query(
                `UPDATE notes
                SET is_pinned = NOT is_pinned,
                    is_archived = CASE WHEN NOT is_pinned THEN FALSE ELSE is_archived END,
                    updated_at = NOW()
                WHERE id = $1 AND user_id = $2 AND is_trash = FALSE
                 RETURNING *`,
                [id, userId]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        };
    };

    async archiveNote(id, userId) {
        try {
            const result = await pool.query(
                `UPDATE notes
                SET is_archived = NOT is_archived,
                    is_pinned = CASE WHEN NOT is_archived THEN FALSE ELSE is_pinned END,
                    updated_at = NOW()
                WHERE id = $1 AND user_id = $2 AND is_trash = FALSE
                 RETURNING *`,
                [id, userId]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        };
    };

    async trashNote(id, userId) {
        try {
            const result = await pool.query(
                `UPDATE notes
                SET is_trash = NOT is_trash,
                    is_pinned = FALSE,
                    is_archived = FALSE,
                    updated_at = NOW()
                WHERE id = $1 AND user_id = $2
                 RETURNING *`,
                [id, userId]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        };
    };

    async deleteNote(id, userId) {
        try {
            const result = await pool.query(
                'DELETE FROM notes WHERE id = $1 AND user_id = $2 RETURNING *',
                [id, userId]
            );
            return result.rows[0];
        } catch (error) {
            throw error;
        };
    };
};
