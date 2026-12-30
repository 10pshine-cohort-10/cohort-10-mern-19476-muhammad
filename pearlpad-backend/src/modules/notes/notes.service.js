import { NotesRepository } from './notes.repository.js';
import { NOTE_CATEGORIES } from './notes.entity.js';
import { validateIntegerValues, notFound } from '../../common/errors/commonErrors.js';

const createBadRequestError = (message) => {
    const err = new Error(message);
    err.statusCode = 400;
    return err;
};

const parseBooleanFilter = (value, name) => {
    if (value === undefined) return undefined;
    if (typeof value === 'boolean') return value;
    if (value === 'true') return true;
    if (value === 'false') return false;
    throw createBadRequestError(`Invalid ${name} filter! Must be 'true' or 'false'`);
};

const extractPlainText = (node) => {
    if (!node || typeof node !== 'object') return '';
    if (Array.isArray(node)) {
        return node.map(extractPlainText).filter(Boolean).join(' ').trim();
    }
    const parts = [];
    if (typeof node.text === 'string') parts.push(node.text);
    if (typeof node.insert === 'string') parts.push(node.insert);
    if (Array.isArray(node.content)) parts.push(extractPlainText(node.content));
    if (Array.isArray(node.ops)) parts.push(extractPlainText(node.ops));
    if (Array.isArray(node.children)) parts.push(extractPlainText(node.children));
    return parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
};

export class NotesService {
    constructor() {
        this.notesRepository = new NotesRepository();
    };

    async getNoteById(id, user_id) {
        try {
            const parseId = Number(id);
            const parseUserId = Number(user_id);
            validateIntegerValues(parseId, 'Note ID');
            validateIntegerValues(parseUserId, 'User ID');

            const note = await this.notesRepository.getNoteById(parseId, parseUserId);
            notFound(note, 'Note');
            return note;
        } catch (error) {
            throw error;
        };
    };

    async getAllNotes(user_id, query = {}) {
        try {
            const parseUserId = Number(user_id);
            validateIntegerValues(parseUserId, 'User ID');

            const filters = {};

            if (query.category !== undefined && query.category !== '') {
                if (!NOTE_CATEGORIES.includes(query.category)) {
                    throw createBadRequestError(
                        `Invalid category! Must be one of: ${NOTE_CATEGORIES.join(', ')}`
                    );
                }
                filters.category = query.category;
            }

            const isPinned = parseBooleanFilter(query.is_pinned, 'is_pinned');
            if (isPinned !== undefined) filters.is_pinned = isPinned;

            const isArchived = parseBooleanFilter(query.is_archived, 'is_archived');
            if (isArchived !== undefined) filters.is_archived = isArchived;

            const isTrash = parseBooleanFilter(query.is_trash, 'is_trash');
            if (isTrash !== undefined) filters.is_trash = isTrash;

            if (typeof query.search === 'string' && query.search.trim().length > 0) {
                filters.search = query.search.trim();
            }

            return await this.notesRepository.getAllNotes(parseUserId, filters);
        } catch (error) {
            throw error;
        };
    };

    async createNote(user_id, data) {
        try {
            const parseUserId = Number(user_id);
            validateIntegerValues(parseUserId, 'User ID');

            const contentText =
                data.content_text !== undefined
                    ? data.content_text.trim()
                    : extractPlainText(data.content);

            const note = await this.notesRepository.createNote(parseUserId, {
                title: data.title.trim(),
                content: data.content,
                content_text: contentText,
                category: data.category
            });
            return note;
        } catch (error) {
            throw error;
        };
    };

    async handleEmptyMutationResult(parseId, parseUserId, action) {
        try {
            const currentNote = await this.notesRepository.getNoteById(parseId, parseUserId);
            notFound(currentNote, 'Note');

            if (currentNote.is_trash) {
                throw createBadRequestError(`Cannot ${action} a note in trash. Restore it first!`);
            }

            const err = new Error('Note update conflict: please retry');
            err.statusCode = 409;
            throw err;
        } catch (error) {
            throw error;
        };
    };

    async updateNote(id, user_id, data) {
        try {
            const parseId = Number(id);
            const parseUserId = Number(user_id);
            validateIntegerValues(parseId, 'Note ID');
            validateIntegerValues(parseUserId, 'User ID');

            const existingNote = await this.notesRepository.getNoteById(parseId, parseUserId);
            notFound(existingNote, 'Note');

            if (existingNote.is_trash) {
                throw createBadRequestError('Cannot edit a note in trash. Restore it first!');
            }

            const updatePayload = {};
            if (data.title !== undefined) updatePayload.title = data.title.trim();
            if (data.content !== undefined) {
                updatePayload.content = data.content;
                if (data.content_text === undefined) {
                    updatePayload.content_text = extractPlainText(data.content);
                }
            }
            if (data.content_text !== undefined) {
                updatePayload.content_text = data.content_text.trim();
            }
            if (data.category !== undefined) {
                updatePayload.category = data.category;
            }

            const updatedNote = await this.notesRepository.updateNote(
                parseId,
                parseUserId,
                updatePayload
            );
            if (!updatedNote) {
                await this.handleEmptyMutationResult(parseId, parseUserId, 'edit');
            }
            return updatedNote;
        } catch (error) {
            throw error;
        };
    };

    async pinNote(id, user_id) {
        try {
            const parseId = Number(id);
            const parseUserId = Number(user_id);
            validateIntegerValues(parseId, 'Note ID');
            validateIntegerValues(parseUserId, 'User ID');

            const existingNote = await this.notesRepository.getNoteById(parseId, parseUserId);
            notFound(existingNote, 'Note');

            if (existingNote.is_trash) {
                throw createBadRequestError('Cannot pin a note in trash. Restore it first!');
            }

            const updatedNote = await this.notesRepository.pinNote(parseId, parseUserId);
            if (!updatedNote) {
                await this.handleEmptyMutationResult(parseId, parseUserId, 'pin');
            }
            return updatedNote;
        } catch (error) {
            throw error;
        };
    };

    async archiveNote(id, user_id) {
        try {
            const parseId = Number(id);
            const parseUserId = Number(user_id);
            validateIntegerValues(parseId, 'Note ID');
            validateIntegerValues(parseUserId, 'User ID');

            const existingNote = await this.notesRepository.getNoteById(parseId, parseUserId);
            notFound(existingNote, 'Note');

            if (existingNote.is_trash) {
                throw createBadRequestError('Cannot archive a note in trash. Restore it first!');
            }

            const updatedNote = await this.notesRepository.archiveNote(parseId, parseUserId);
            if (!updatedNote) {
                await this.handleEmptyMutationResult(parseId, parseUserId, 'archive');
            }
            return updatedNote;
        } catch (error) {
            throw error;
        };
    };

    async trashNote(id, user_id) {
        try {
            const parseId = Number(id);
            const parseUserId = Number(user_id);
            validateIntegerValues(parseId, 'Note ID');
            validateIntegerValues(parseUserId, 'User ID');

            const updatedNote = await this.notesRepository.trashNote(parseId, parseUserId);
            notFound(updatedNote, 'Note');
            return updatedNote;
        } catch (error) {
            throw error;
        };
    };

    async deleteNote(id, user_id) {
        try {
            const parseId = Number(id);
            const parseUserId = Number(user_id);
            validateIntegerValues(parseId, 'Note ID');
            validateIntegerValues(parseUserId, 'User ID');

            const deletedNote = await this.notesRepository.deleteNote(parseId, parseUserId);
            notFound(deletedNote, 'Note');
            return deletedNote;
        } catch (error) {
            throw error;
        };
    };
};
