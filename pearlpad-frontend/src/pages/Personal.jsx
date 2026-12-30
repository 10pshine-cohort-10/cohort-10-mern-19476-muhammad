import { ShieldUser } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { NothingHere, Note, ErrorState } from '../components';
import api from '../config/axios.config.js';
import { normalizedDate, setBgColor, setTextColor } from '../common/functions';
import ArchiveSkeleton from '../components/Notes/ArchiveSkeleton.jsx';

function Personal() {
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
                'Unable to load personal notes. Please try again.'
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
        return <ErrorState heading='Life & Everyday' message={error} onRetry={fetchData} />;
    }

    const isPersonal = notes.filter(
        (note) => note.category === 'Personal' && note.is_archived === false && note.is_trash === false
    );

    if (isPersonal.length === 0) {
        return (
            <NothingHere
                heading='Life & Everyday'
                nothing='Nothing in Personal yet'
                text='Keep grocery lists, routines, goals, and everyday reminders here.'
            />
        );
    }

    return (
        <>
            <div className='mb-4'>
                <h1 className='text-2xl font-bold'>Life & Everyday</h1>
                <p className='text-muted text-xs mt-1'>Lists, plans, reflections, and personal reminders.</p>
            </div>
            <div>
                <h6 className='text-xs text-muted flex gap-2'><ShieldUser size={14} />PERSONAL</h6>
                <div className='grid grid-cols-3 gap-3 mt-3'>
                    {isPersonal.map((note) => (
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

export default Personal;
