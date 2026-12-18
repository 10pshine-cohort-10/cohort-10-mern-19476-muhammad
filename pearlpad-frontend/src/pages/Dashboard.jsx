import React from 'react';
import { Note } from '../components';
import { Pin, StickyNote } from 'lucide-react';
import data from '../common/notes.json';
import { setBgColor, setTextColor } from '../common/functions';

const notes = data;
function Dashboard() {
    return (
        <>
            <div>
                <h6 className='text-xs text-muted flex gap-2'><Pin  size={14}/>PINNED</h6>
                <div className='grid grid-cols-3 gap-3 mt-3'>
                    <Note category='Personal' bg={setBgColor('Personal')} textColor={setTextColor('Personal')}/>
                    <Note category='Ideas' bg={setBgColor('Ideas')} textColor={setTextColor('Ideas')}/>
                </div>
            </div>
            <div className='mt-5'>
                <h6 className='text-xs text-muted flex gap-2'><StickyNote size={14}/>ALL NOTES</h6>
                <div className='grid grid-cols-3 gap-3 mt-3 mb-5'>
                    {notes.map((note) => (
                        <Note title={note.title} content={note.content} category={note.category} updated={note.updated} bg={setBgColor(note.category)} textColor={setTextColor(note.category)}/>
                    ))}
                </div>
            </div>
        </>
    )
}

export default Dashboard