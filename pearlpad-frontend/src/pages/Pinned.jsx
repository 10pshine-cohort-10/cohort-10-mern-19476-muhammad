import { Pin } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { NothingHere, Note, ErrorState } from '../components';
import api from '../config/axios.config.js';
import { normalizedDate, setBgColor, setTextColor } from '../common/functions';
import ArchiveSkeleton from '../components/Notes/ArchiveSkeleton.jsx';

function Pinned() {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const notesRes = await api.get('/api/v1/notes/');
            const fetchedNotes = Array.isArray(notesRes.data?.data) ? notesRes.data.data : [];
            setNotes(fetchedNotes);
        } catch (err) {
            setError(
                err?.response?.data?.responseMessage ||
                err?.response?.data?.message ||
                'Unable to load pinned notes. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (loading) {
        return <ArchiveSkeleton />;
    }

    if (error) {
        return <ErrorState heading='Top of Mind' message={error} onRetry={fetchData} />;
    }

    const pinned = notes.filter(
        (note) => note.is_pinned === true && note.is_trash === false && note.is_archived === false
    );

    if (pinned.length === 0) {
        return (
            <NothingHere
                heading='Top of Mind'
                nothing='Nothing pinned yet'
                text='Pin your most important notes so they stay right at the top.'
            />
        );
    }

    return (
        <>
            <div className='mb-4'>
                <h1 className='text-2xl font-bold'>Top of Mind</h1>
                <p className='text-muted text-xs mt-1'>Your most important notes, kept front and center.</p>
            </div>
            <div>
                <h6 className='text-xs text-muted flex gap-2'><Pin size={14} />PINNED</h6>
                <div className='grid grid-cols-3 gap-3 mt-3'>
                    {pinned.map((note) => (
                        <Note
                            key={note.id}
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

export default Pinned;
