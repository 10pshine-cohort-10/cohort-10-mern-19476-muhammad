import React from 'react';
import { NotepadText } from 'lucide-react';

function NothingHere({text = 'Share your first thought of the day', nothing = '', heading = ''}) {
    return (
        <>
        <div>
            <h1 className='text-2xl font-bold mb-4'>{heading}</h1>
        </div>
        <div className='min-h-[calc(100vh-11rem)] flex flex-col items-center justify-center bg-surface p-5 rounded-lg text-center mb-4'>
            <div className='bg-indigo-200 p-5 rounded-full mb-3'>
                <NotepadText color="#4f39f6" size={40}/>
            </div>
            <h1 className='text-2xl font-extrabold'>{nothing}</h1>
            <p className='text-xs text-muted mt-2'>{text}</p>
        </div>
    </>
    )
}

export default NothingHere