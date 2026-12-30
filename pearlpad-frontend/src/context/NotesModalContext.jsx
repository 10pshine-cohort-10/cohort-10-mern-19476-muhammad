import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Pin, Archive, Trash2, RotateCcw } from 'lucide-react';
import NoteFormModal from '../components/Modals/NoteFormModal.jsx';
import ConfirmModal from '../components/Modals/ConfirmModal.jsx';
import NoteViewModal from '../components/Modals/NoteViewModal.jsx';
import api from '../config/axios.config.js';

const NotesModalContext = createContext(null);

const buildConfirmConfig = (action, note) => {
    const safeTitle = note?.title ? `"${note.title}"` : 'this note';

    switch (action) {
        case 'pin':
            return note?.is_pinned
                ? {
                    title: 'Unpin Note',
                    message: `Remove ${safeTitle} from your pinned notes?`,
                    confirmLabel: 'Unpin Note',
                    variant: 'primary',
                    icon: <Pin size={20} />
                }
                : {
                    title: 'Pin Note',
                    message: `Pin ${safeTitle} so it stays at the top of your workspace?`,
                    confirmLabel: 'Pin Note',
                    variant: 'primary',
                    icon: <Pin size={20} />
                };

        case 'archive':
            return note?.is_archived
                ? {
                    title: 'Restore from Archive',
                    message: `Move ${safeTitle} back to your active notes?`,
                    confirmLabel: 'Restore Note',
                    variant: 'primary',
                    icon: <RotateCcw size={20} />
                }
                : {
                    title: 'Archive Note',
                    message: `Tuck ${safeTitle} away into your archive vault?`,
                    confirmLabel: 'Add to Archive',
                    variant: 'primary',
                    icon: <Archive size={20} />
                };

        case 'trash':
            return note?.is_trash
                ? {
                    title: 'Restore Note',
                    message: `Restore ${safeTitle} from Trash back to All Notes?`,
                    confirmLabel: 'Restore Note',
                    variant: 'primary',
                    icon: <RotateCcw size={20} />
                }
                : {
                    title: 'Move to Trash',
                    message: `Move ${safeTitle} to Trash? You can restore it anytime from Recently Deleted.`,
                    confirmLabel: 'Move to Trash',
                    variant: 'danger',
                    icon: <Trash2 size={20} />
                };

        case 'delete':
            return {
                title: 'Delete Forever',
                message: `Permanently delete ${safeTitle}? This action cannot be undone.`,
                confirmLabel: 'Delete Forever',
                variant: 'danger',
                icon: <Trash2 size={20} />
            };

        default:
            return null;
    }
};

export function NotesModalProvider({ children }) {
    const [refreshVersion, setRefreshVersion] = useState(0);

    const [viewNote, setViewNote] = useState(null);

    const [formState, setFormState] = useState({
        isOpen: false,
        initialNote: null,
        defaultCategory: 'Work'
    });

    const [confirmState, setConfirmState] = useState({
        isOpen: false,
        action: null,
        note: null,
        isLoading: false,
        error: null
    });

    const bumpRefresh = useCallback(() => {
        setRefreshVersion((prev) => prev + 1);
    }, []);

    const openViewModal = useCallback((note) => {
        if (!note) return;
        setViewNote(note);
    }, []);

    const closeViewModal = useCallback(() => {
        setViewNote(null);
    }, []);

    const openCreateModal = useCallback((defaultCategory = 'Work') => {
        const validCategory =
            typeof defaultCategory === 'string' ? defaultCategory : 'Work';
        setFormState({
            isOpen: true,
            initialNote: null,
            defaultCategory: validCategory
        });
    }, []);

    const openEditModal = useCallback((note) => {
        if (!note) return;
        setFormState({
            isOpen: true,
            initialNote: note,
            defaultCategory: note.category || 'Work'
        });
    }, []);

    const closeFormModal = useCallback(() => {
        setFormState((prev) => ({ ...prev, isOpen: false }));
    }, []);

    const openConfirmAction = useCallback((action, note) => {
        if (!note?.id) return;
        setConfirmState({
            isOpen: true,
            action,
            note,
            isLoading: false,
            error: null
        });
    }, []);

    const openPinModal = useCallback(
        (note) => openConfirmAction('pin', note),
        [openConfirmAction]
    );

    const openArchiveModal = useCallback(
        (note) => openConfirmAction('archive', note),
        [openConfirmAction]
    );

    const openTrashModal = useCallback(
        (note) => openConfirmAction('trash', note),
        [openConfirmAction]
    );

    const openDeleteModal = useCallback(
        (note) => openConfirmAction('delete', note),
        [openConfirmAction]
    );

    const closeConfirmModal = useCallback(() => {
        setConfirmState((prev) =>
            prev.isLoading
                ? prev
                : { isOpen: false, action: null, note: null, isLoading: false, error: null }
        );
    }, []);

    const executeConfirmAction = useCallback(async () => {
        const { action, note } = confirmState;
        if (!action || !note?.id) return;

        setConfirmState((prev) => ({ ...prev, isLoading: true, error: null }));

        try {
            if (action === 'pin') {
                await api.patch(`/api/v1/notes/${note.id}/pin`);
            } else if (action === 'archive') {
                await api.patch(`/api/v1/notes/${note.id}/archive`);
            } else if (action === 'trash') {
                await api.patch(`/api/v1/notes/${note.id}/trash`);
            } else if (action === 'delete') {
                await api.delete(`/api/v1/notes/${note.id}`);
            }

            setConfirmState({
                isOpen: false,
                action: null,
                note: null,
                isLoading: false,
                error: null
            });
            bumpRefresh();
        } catch (err) {
            setConfirmState((prev) => ({
                ...prev,
                isLoading: false,
                error:
                    err?.response?.data?.responseMessage ||
                    err?.response?.data?.message ||
                    'Action failed. Please try again.'
            }));
        }
    }, [confirmState, bumpRefresh]);

    const confirmConfig = buildConfirmConfig(confirmState.action, confirmState.note);

    const contextValue = useMemo(
        () => ({
            refreshVersion,
            bumpRefresh,
            openViewModal,
            openCreateModal,
            openEditModal,
            openPinModal,
            openArchiveModal,
            openTrashModal,
            openDeleteModal
        }),
        [
            refreshVersion,
            bumpRefresh,
            openViewModal,
            openCreateModal,
            openEditModal,
            openPinModal,
            openArchiveModal,
            openTrashModal,
            openDeleteModal
        ]
    );

    return (
        <NotesModalContext.Provider value={contextValue}>
            {children}

            <NoteViewModal
                isOpen={Boolean(viewNote)}
                onClose={closeViewModal}
                note={viewNote}
            />

            <NoteFormModal
                isOpen={formState.isOpen}
                onClose={closeFormModal}
                initialNote={formState.initialNote}
                defaultCategory={formState.defaultCategory}
                onSaved={bumpRefresh}
            />

            <ConfirmModal
                isOpen={confirmState.isOpen}
                onClose={closeConfirmModal}
                title={confirmConfig?.title || 'Confirm Action'}
                message={confirmConfig?.message || ''}
                confirmLabel={confirmConfig?.confirmLabel || 'Confirm'}
                variant={confirmConfig?.variant || 'primary'}
                icon={confirmConfig?.icon || null}
                isLoading={confirmState.isLoading}
                error={confirmState.error}
                onConfirm={executeConfirmAction}
            />
        </NotesModalContext.Provider>
    );
}

export const useNotesModal = () => {
    const context = useContext(NotesModalContext);
    return context;
};
