import React, { useCallback, useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import Modal from './Modal.jsx';
import NoteEditor from './NoteEditor.jsx';
import Button from '../Button.jsx';
import api from '../../config/axios.config.js';

const CATEGORY_OPTIONS = [
    {
        value: 'Work',
        dotColor: '#4082fb',
        activeClass: 'bg-blue-50 border-blue-400 text-blue-700 ring-2 ring-blue-100',
        idleClass: 'bg-surface border-subtle text-primary hover:bg-canvas'
    },
    {
        value: 'Personal',
        dotColor: '#29b667',
        activeClass: 'bg-green-50 border-green-400 text-green-700 ring-2 ring-green-100',
        idleClass: 'bg-surface border-subtle text-primary hover:bg-canvas'
    },
    {
        value: 'Study',
        dotColor: '#a558e9',
        activeClass: 'bg-purple-50 border-purple-400 text-purple-700 ring-2 ring-purple-100',
        idleClass: 'bg-surface border-subtle text-primary hover:bg-canvas'
    },
    {
        value: 'Ideas',
        dotColor: '#f4b228',
        activeClass: 'bg-amber-50 border-amber-400 text-amber-700 ring-2 ring-amber-100',
        idleClass: 'bg-surface border-subtle text-primary hover:bg-canvas'
    }
];

function NoteFormModal({
    isOpen = false,
    onClose,
    initialNote = null,
    defaultCategory = 'Work',
    onSaved
}) {
    const isEditMode = Boolean(initialNote?.id);

    const [title, setTitle] = useState('');
    const [category, setCategory] = useState(defaultCategory);
    const [content, setContent] = useState(null);
    const [contentText, setContentText] = useState('');
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        if (initialNote) {
            setTitle(initialNote.title || '');
            setCategory(initialNote.category || 'Work');
            setContent(initialNote.content || null);
            setContentText(initialNote.content_text || '');
        } else {
            setTitle('');
            setCategory(defaultCategory || 'Work');
            setContent(null);
            setContentText('');
        }
        setErrors({});
        setIsSubmitting(false);
    }, [isOpen, initialNote, defaultCategory]);

    const handleEditorChange = useCallback(({ content: nextContent, contentText: nextText }) => {
        setContent(nextContent);
        setContentText(nextText);
        setErrors((prev) => {
            if (!prev.content && !prev.content_text) return prev;
            const copy = { ...prev };
            delete copy.content;
            delete copy.content_text;
            return copy;
        });
    }, []);

    const validateForm = () => {
        const nextErrors = {};
        const trimmedTitle = title.trim();
        const trimmedText = contentText.trim();

        if (!trimmedTitle) {
            nextErrors.title = 'Note title is required';
        } else if (trimmedTitle.length > 150) {
            nextErrors.title = 'Title must be 150 characters or less';
        }

        const hasChecklist = Array.isArray(content?.content) &&
            content.content.some((block) => block.type === 'taskItem');

        if (!trimmedText && !hasChecklist) {
            nextErrors.content = 'Note content cannot be empty';
        }

        if (!category) {
            nextErrors.category = 'Please select a category';
        }

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!validateForm()) return;

        setIsSubmitting(true);
        setErrors({});

        const resolvedText = contentText.trim() || title.trim();
        const resolvedContent =
            content && typeof content === 'object' && Object.keys(content).length > 0
                ? content
                : {
                      type: 'doc',
                      version: 1,
                      content: [
                          {
                              type: 'paragraph',
                              content: [{ type: 'text', text: resolvedText }]
                          }
                      ]
                  };

        const payload = {
            title: title.trim(),
            category,
            content: resolvedContent,
            content_text: resolvedText
        };

        try {
            const response = isEditMode
                ? await api.patch(`/api/v1/notes/${initialNote.id}`, payload)
                : await api.post('/api/v1/notes/', payload);

            const savedNote = response.data?.data;
            if (typeof onSaved === 'function') {
                onSaved(savedNote);
            }
            if (typeof onClose === 'function') {
                onClose();
            }
        } catch (err) {
            const serverErrors = err?.response?.data?.errors;
            if (serverErrors && typeof serverErrors === 'object') {
                setErrors({
                    ...serverErrors,
                    form: serverErrors.message || null
                });
            } else {
                setErrors({
                    form:
                        err?.response?.data?.responseMessage ||
                        err?.response?.data?.message ||
                        'Failed to save note. Please try again.'
                });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? 'Edit Note' : 'Create New Note'}
            subtitle={
                isEditMode
                    ? 'Refine your thoughts, formatting, or category.'
                    : 'Format your thoughts with fonts, colors, lists, and checkboxes.'
            }
            maxWidth='max-w-2xl'
            disableClose={isSubmitting}
        >
            <form onSubmit={handleSubmit} className='px-6 py-5 space-y-4'>
                {errors.form && (
                    <div
                        role='alert'
                        className='text-xs text-danger bg-red-50 border border-red-200 rounded-lg px-3 py-2'
                    >
                        {errors.form}
                    </div>
                )}

                {/* Title Field */}
                <div>
                    <div className='flex items-center justify-between mb-1.5'>
                        <label
                            htmlFor='note-title-input'
                            className='text-xs font-semibold text-primary uppercase tracking-wide'
                        >
                            Title
                        </label>
                        <span className='text-[11px] text-muted'>{title.length}/150</span>
                    </div>
                    <input
                        id='note-title-input'
                        type='text'
                        maxLength={150}
                        disabled={isSubmitting}
                        value={title}
                        onChange={(e) => {
                            setTitle(e.target.value);
                            if (errors.title) {
                                setErrors((prev) => ({ ...prev, title: null }));
                            }
                        }}
                        placeholder='Give your note a clear title...'
                        className='w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-subtle text-sm font-semibold text-primary placeholder:font-normal placeholder:text-muted focus:outline-none focus:bg-surface focus:border-accent transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed'
                    />
                    {errors.title && (
                        <p className='text-xs text-danger mt-1'>{errors.title}</p>
                    )}
                </div>

                {/* Rich-Text Editor */}
                <div>
                    <label className='block text-xs font-semibold text-primary uppercase tracking-wide mb-1.5'>
                        Content
                    </label>
                    <NoteEditor
                        key={isEditMode ? `edit-${initialNote.id}` : 'create-new'}
                        initialContent={initialNote?.content ?? null}
                        initialText={initialNote?.content_text ?? ''}
                        disabled={isSubmitting}
                        onChange={handleEditorChange}
                    />
                    {(errors.content || errors.content_text) && (
                        <p className='text-xs text-danger mt-1'>
                            {errors.content || errors.content_text}
                        </p>
                    )}
                </div>

                {/* Category Selector Below Editor */}
                <div>
                    <label className='block text-xs font-semibold text-primary uppercase tracking-wide mb-2'>
                        Category
                    </label>
                    <div className='grid grid-cols-2 sm:grid-cols-4 gap-2'>
                        {CATEGORY_OPTIONS.map((option) => {
                            const isSelected = category === option.value;
                            return (
                                <button
                                    key={option.value}
                                    type='button'
                                    disabled={isSubmitting}
                                    onClick={() => {
                                        setCategory(option.value);
                                        if (errors.category) {
                                            setErrors((prev) => ({ ...prev, category: null }));
                                        }
                                    }}
                                    aria-pressed={isSelected}
                                    className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed ${
                                        isSelected ? option.activeClass : option.idleClass
                                    }`}
                                >
                                    <span className='flex items-center gap-2'>
                                        <span
                                            className='w-2.5 h-2.5 rounded-full shrink-0'
                                            style={{ backgroundColor: option.dotColor }}
                                        />
                                        {option.value}
                                    </span>
                                    {isSelected && <Check size={13} />}
                                </button>
                            );
                        })}
                    </div>
                    {errors.category && (
                        <p className='text-xs text-danger mt-1'>{errors.category}</p>
                    )}
                </div>

                {/* Footer Actions */}
                <div className='pt-3 border-t border-subtle flex items-center justify-end gap-2.5'>
                    <Button
                        type='button'
                        onClick={onClose}
                        disabled={isSubmitting}
                        bgColor='bg-canvas'
                        textColor='text-primary'
                        className='text-xs font-semibold border border-subtle hover:bg-slate-100 transition-colors duration-200 disabled:opacity-50'
                    >
                        Cancel
                    </Button>
                    <Button
                        type='submit'
                        disabled={isSubmitting}
                        bgColor='bg-accent'
                        textColor='text-white'
                        className='text-xs font-semibold hover:bg-accent-hover transition-colors duration-200 disabled:opacity-60'
                    >
                        {isSubmitting
                            ? isEditMode
                                ? 'Saving...'
                                : 'Creating...'
                            : isEditMode
                              ? 'Save Changes'
                              : 'Create Note'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

export default NoteFormModal;
