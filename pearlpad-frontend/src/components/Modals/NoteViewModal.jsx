import React from 'react';
import Modal from './Modal.jsx';
import { contentJsonToHtml } from './NoteEditor.jsx';
import { normalizedDate, setBgColor, setTextColor } from '../../common/functions.js';

function NoteViewModal({ isOpen = false, onClose, note = null }) {
    const hasNote = Boolean(note);
    const safeHtml = hasNote
        ? contentJsonToHtml(note.content, note.content_text || '', {
            readOnlyCheckboxes: true
        })
        : '';
    const bg = (hasNote && setBgColor(note.category)) || 'bg-slate-100';
    const textColor = (hasNote && setTextColor(note.category)) || 'text-slate-600';

    return (
        <Modal
            isOpen={isOpen && hasNote}
            onClose={onClose}
            title={note?.title || 'Untitled Note'}
            maxWidth='max-w-2xl'
        >
            {hasNote && (
                <div className='flex flex-col'>
                    <div
                        className='note-editor-content note-readonly-content px-6 py-5 text-sm text-primary leading-relaxed min-h-[140px] max-h-[60vh] overflow-y-auto break-words'
                        dangerouslySetInnerHTML={{ __html: safeHtml }}
                    />

                    <div className='px-6 py-4 border-t border-subtle bg-canvas flex items-center justify-between gap-4'>
                        <span
                            className={`text-xs font-semibold px-2.5 py-1 ${bg} ${textColor} rounded-full`}
                        >
                            {note.category}
                        </span>
                        <span className='text-xs text-muted'>
                            Updated at: {normalizedDate(note.updated_at)}
                        </span>
                    </div>
                </div>
            )}
        </Modal>
    );
}

export default NoteViewModal;
