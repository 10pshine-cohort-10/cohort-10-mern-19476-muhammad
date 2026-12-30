import React from 'react';
import { Button } from '../index.js';
import {
    Pin,
    Edit,
    Trash,
    Trash2,
    Archive,
    ArchiveRestore,
    RotateCcw
} from 'lucide-react';
import { useNotesModal } from '../../context/NotesModalContext.jsx';
import { getFormattedPreviewText } from '../Modals/NoteEditor.jsx';

function Note({
    note = null,
    title = 'Title',
    content = 'Hello World',
    category = 'Work',
    updated = '2h ago',
    bg = 'bg-blue-200',
    textColor = 'text-blue-500',
    className = ''
}) {
    const notesModal = useNotesModal();

    const resolvedTitle = note?.title ?? title;
    const resolvedContent = note
        ? getFormattedPreviewText(note.content, note.content_text ?? content)
        : content;
    const resolvedCategory = note?.category ?? category;
    const isPinned = Boolean(note?.is_pinned);
    const isArchived = Boolean(note?.is_archived);
    const isTrashed = Boolean(note?.is_trash);

    const handleCardClick = () => {
        if (note) {
            notesModal?.openViewModal(note);
        }
    };

    const handleCardKeyDown = (event) => {
        if (event.target !== event.currentTarget) return;
        if ((event.key === 'Enter' || event.key === ' ') && note) {
            event.preventDefault();
            notesModal?.openViewModal(note);
        }
    };

    return (
        <div
            role={note ? 'button' : undefined}
            tabIndex={note ? 0 : undefined}
            onClick={handleCardClick}
            onKeyDown={handleCardKeyDown}
            className={`bg-surface rounded-lg p-6 border border-subtle hover:shadow-lg duration-500 h-full flex flex-col justify-between ${
                note ? 'cursor-pointer' : ''
            } ${className}`}
        >
            <div>
                <div className='flex items-start justify-between gap-2'>
                    <h1 className='text-md font-bold mb-2 flex-1 line-clamp-1'>
                        {resolvedTitle}
                    </h1>
                    <div
                        className='shrink-0 flex items-center gap-0.5'
                        onClick={(e) => e.stopPropagation()}
                    >
                        {isTrashed ? (
                            <>
                                <Button
                                    type='button'
                                    title='Restore Note'
                                    aria-label='Restore Note'
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        notesModal?.openTrashModal(note);
                                    }}
                                    bgColor='bg-transparent'
                                    textColor='text-muted'
                                    className='!p-1 hover:text-emerald-600 duration-300'
                                >
                                    <RotateCcw size={14} />
                                </Button>
                                <Button
                                    type='button'
                                    title='Delete Forever'
                                    aria-label='Delete Forever'
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        notesModal?.openDeleteModal(note);
                                    }}
                                    bgColor='bg-transparent'
                                    textColor='text-muted'
                                    className='!p-1 hover:text-red-600 duration-300'
                                >
                                    <Trash2 size={14} />
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button
                                    type='button'
                                    title={isPinned ? 'Unpin Note' : 'Pin Note'}
                                    aria-label={isPinned ? 'Unpin Note' : 'Pin Note'}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        notesModal?.openPinModal(note);
                                    }}
                                    bgColor='bg-transparent'
                                    textColor={isPinned ? 'text-accent' : 'text-muted'}
                                    className='!p-1 hover:text-indigo-500 duration-300'
                                >
                                    <Pin
                                        size={14}
                                        className={isPinned ? 'fill-current' : ''}
                                    />
                                </Button>
                                <Button
                                    type='button'
                                    title={isArchived ? 'Restore from Archive' : 'Add to Archive'}
                                    aria-label={isArchived ? 'Restore from Archive' : 'Add to Archive'}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        notesModal?.openArchiveModal(note);
                                    }}
                                    bgColor='bg-transparent'
                                    textColor={isArchived ? 'text-amber-600' : 'text-muted'}
                                    className='!p-1 hover:text-amber-600 duration-300'
                                >
                                    {isArchived ? (
                                        <ArchiveRestore size={14} />
                                    ) : (
                                        <Archive size={14} />
                                    )}
                                </Button>
                                <Button
                                    type='button'
                                    title='Edit Note'
                                    aria-label='Edit Note'
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        notesModal?.openEditModal(note);
                                    }}
                                    bgColor='bg-transparent'
                                    textColor='text-muted'
                                    className='!p-1 hover:text-green-500 duration-300'
                                >
                                    <Edit size={14} />
                                </Button>
                                <Button
                                    type='button'
                                    title='Move to Trash'
                                    aria-label='Move to Trash'
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        notesModal?.openTrashModal(note);
                                    }}
                                    bgColor='bg-transparent'
                                    textColor='text-muted'
                                    className='!p-1 hover:text-red-500 duration-300'
                                >
                                    <Trash size={14} />
                                </Button>
                            </>
                        )}
                    </div>
                </div>
                <p className='text-xs text-muted mb-4 whitespace-pre-line line-clamp-3 min-h-[3rem]'>
                    {resolvedContent}
                </p>
            </div>
            <div className='mt-auto'>
                <h6
                    className={`text-xs font-semibold w-fit px-2 py-1 ${bg} ${textColor} text-center rounded-full mb-2`}
                >
                    {resolvedCategory}
                </h6>
                <p className='text-xs text-muted'>{updated}</p>
            </div>
        </div>
    );
}

export default Note;
