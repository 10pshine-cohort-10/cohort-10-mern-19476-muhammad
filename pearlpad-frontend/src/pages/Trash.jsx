import { Trash } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { NothingHere, Note, ErrorState } from '../components';
import api from '../config/axios.config.js';
import { filterNotesByTitle, normalizedDate, setBgColor, setTextColor } from '../common/functions';
import ArchiveSkeleton from '../components/Notes/ArchiveSkeleton.jsx';
import { useNotesModal } from '../context/NotesModalContext.jsx';
import { useOutletContext } from 'react-router-dom';

function TrashPage() {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const hasLoadedRef = useRef(false);
    const latestRequestIdRef = useRef(0);
    const activeAbortRef = useRef(null);
    const notesModal = useNotesModal();
    const refreshVersion = notesModal?.refreshVersion ?? 0;

    const { searchQuery = '' } = useOutletContext() || {};

    const fetchData = useCallback(async (showSkeleton = false) => {
        const requestId = ++latestRequestIdRef.current;
        activeAbortRef.current?.abort();
        const controller = new AbortController();
        activeAbortRef.current = controller;

        if (showSkeleton || !hasLoadedRef.current) {
            setLoading(true);
        }
        setError(null);

        try {
            const notesRes = await api.get('/api/v1/notes/', { signal: controller.signal });
            if (requestId !== latestRequestIdRef.current) return;

            const fetchedNotes = Array.isArray(notesRes.data?.data) ? notesRes.data.data : [];
            setNotes(fetchedNotes);
            hasLoadedRef.current = true;
        } catch (err) {
            if (requestId !== latestRequestIdRef.current) return;
            setError(
                err?.response?.data?.responseMessage ||
                err?.response?.data?.message ||
                'Unable to load trashed notes. Please try again.'
            );
        } finally {
            if (requestId === latestRequestIdRef.current) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        fetchData();
        return () => {
            latestRequestIdRef.current += 1;
            activeAbortRef.current?.abort();
        };
    }, [fetchData, refreshVersion]);

    if (loading) {
        return <ArchiveSkeleton />;
    }

    if (error) {
        return <ErrorState heading='Recently Deleted' message={error} onRetry={() => fetchData(true)} />;
    }

    const isTrash = notes.filter((note) => note.is_trash === true);

    if (isTrash.length === 0) {
        return (
            <NothingHere
                heading='Recently Deleted'
                nothing='Trash is squeaky clean'
                text="Deleted notes show up here before they're removed permanently."
            />
        );
    };

    const matchedTrashNotes = filterNotesByTitle(isTrash, searchQuery);

    if (matchedTrashNotes.length === 0) {
    return (
        <NothingHere
            heading='Recently Deleted'
            nothing='Not Found'
            text={`No Trash notes starting with "${searchQuery.trim()}" were found.`}
        />
    );
}

    return (
        <>
            <div className='mb-4'>
                <h1 className='text-2xl font-bold'>Recently Deleted</h1>
                <p className='text-muted text-xs mt-1'>Notes waiting to be restored or cleared for good.</p>
            </div>
            <div>
                <h6 className='text-xs text-muted flex gap-2'><Trash size={14} />TRASH</h6>
                <div className='grid grid-cols-3 gap-3 mt-3 mb-5'>
                    {matchedTrashNotes.map((note) => (
                        <Note
                            key={note.id}
                            note={note}
                            title={note.title}
                            content={note.content_text}
                            category={note.category}
                            updated={`Updated at: ${normalizedDate(note.updated_at)}`}
                            bg={setBgColor(note.category)}
                            textColor={setTextColor(note.category)}
                        />
                    ))}
                </div>
            </div>
        </>
    );
}

export default TrashPage;
