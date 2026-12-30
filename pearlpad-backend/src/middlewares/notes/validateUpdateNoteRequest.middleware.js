import { NOTE_CATEGORIES } from '../../modules/notes/notes.entity.js';

const FORBIDDEN_STATUS_FIELDS = ['is_pinned', 'is_archived', 'is_trash'];

const isEmptyContent = (content) =>
    Array.isArray(content) ? content.length === 0 : Object.keys(content).length === 0;

export const validateUpdateNoteDto = (data) => {
    const errors = {};

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return {
            isValid: false,
            errors: { message: 'At least one field is required to update' }
        };
    }

    FORBIDDEN_STATUS_FIELDS.forEach((field) => {
        if (data[field] !== undefined) {
            errors[field] = `${field} cannot be updated here!`;
        }
    });

    if (
        Object.keys(errors).length === 0 &&
        data.title === undefined &&
        data.content === undefined &&
        data.content_text === undefined &&
        data.category === undefined
    ) {
        return {
            isValid: false,
            errors: { message: 'At least one field is required to update' }
        };
    }

    if (data.title !== undefined) {
        if (typeof data.title !== 'string') {
            errors.title = 'Title must be a string!';
        } else if (data.title.trim().length === 0) {
            errors.title = 'Title cannot be empty';
        } else if (data.title.trim().length > 150) {
            errors.title = 'Title must be 150 characters or less';
        }
    }

    if (data.content !== undefined) {
        if (data.content === null || typeof data.content !== 'object') {
            errors.content = 'Content must be a valid JSON object!';
        } else if (isEmptyContent(data.content)) {
            errors.content = 'Content cannot be empty!';
        }
    }

    if (data.content_text !== undefined) {
        if (typeof data.content_text !== 'string') {
            errors.content_text = 'Content text must be a string!';
        } else if (data.content_text.trim().length === 0) {
            errors.content_text = 'Content text cannot be empty';
        }
    }

    if (data.category !== undefined) {
        if (typeof data.category !== 'string' || !NOTE_CATEGORIES.includes(data.category)) {
            errors.category = `Category must be one of: ${NOTE_CATEGORIES.join(', ')}`;
        }
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};
