import { Note, DashboardSkeleton, NothingHere, ErrorState } from '../components';
import { Pin, StickyNote } from 'lucide-react';
import { filterNotesByTitle, normalizedDate, setBgColor, setTextColor } from '../common/functions';
import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../config/axios.config';
import { useNotesModal } from '../context/NotesModalContext.jsx';
import { useOutletContext } from 'react-router-dom';

function Dashboard() {
    const [user_name, setUserName] = useState('User');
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
            const [userResult, notesResult] = await Promise.allSettled([
                api.get('/api/v1/users/getMe', { signal: controller.signal }),
                api.get('/api/v1/notes/', { signal: controller.signal })
            ]);

            if (requestId !== latestRequestIdRef.current) return;

            if (userResult.status === 'fulfilled') {
                const user = userResult.value.data?.data;
                if (user?.first_name || user?.last_name) {
                    setUserName(`${user.first_name ?? ''} ${user.last_name ?? ''}`.trim());
                }
            }

            if (notesResult.status === 'rejected') {
                throw notesResult.reason;
            }

            const fetchedNotes = Array.isArray(notesResult.value.data?.data)
                ? notesResult.value.data.data
                : [];
            setNotes(fetchedNotes);
            hasLoadedRef.current = true;
        } catch (err) {
            if (requestId !== latestRequestIdRef.current) return;
            setError(
                err?.response?.data?.responseMessage ||
                err?.response?.data?.message ||
                'Unable to load your notes. Please check your connection and try again.'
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
        return <DashboardSkeleton />;
    }

    if (error) {
        return (
            <ErrorState
                heading={`Welcome Back ${user_name}`}
                message={error}
                onRetry={() => fetchData(true)}
            />
        );
    }

    const activeNotes = notes.filter(
        (note) => note.is_archived === false && note.is_trash === false
    );

    if (activeNotes.length === 0) {
        return (
            <NothingHere
                heading={`Welcome Back ${user_name}`}
                nothing='Your canvas is blank'
                text='Create your first note to capture thoughts, plans, and ideas.'
            />
        );
    };

    const matchedNotes = filterNotesByTitle(activeNotes, searchQuery);

    if(matchedNotes.length === 0) {
        return (
            <NothingHere
                heading={`Welcome Back ${user_name}`}
                nothing='Not Found'
                text={`No notes starting with "${searchQuery.trim()}" were found.`}
            />
        );
    };

    const isPinned = activeNotes.filter((note) => note.is_pinned === true);

    return (
        <>
            <div className='mb-4'>
                <h1 className='text-2xl font-bold'>Welcome Back {user_name}</h1>
                <p className='text-muted text-xs mt-1'>Everything you have captured, all in one place.</p>
            </div>
            {isPinned.length > 0 && (
                <div>
                    <h6 className='text-xs text-muted flex gap-2'><Pin size={14} />PINNED</h6>
                    <div className='grid grid-cols-3 gap-3 mt-3'>
                        {isPinned.map((note) => (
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
            )}
            <div className='mt-5'>
                <h6 className='text-xs text-muted flex gap-2'><StickyNote size={14} />ALL NOTES</h6>
                <div className='grid grid-cols-3 gap-3 mt-3 mb-5'>
                    {matchedNotes.map((note) => (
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

export default Dashboard;
