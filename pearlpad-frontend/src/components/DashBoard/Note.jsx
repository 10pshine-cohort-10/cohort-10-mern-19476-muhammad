import React from 'react';
import { Button } from '../index.js';
import { Pin, Edit, Trash } from 'lucide-react';

function Note({title = 'Title', content = 'Hello World', category = 'Work', updated = '2h ago', bg = 'bg-blue-200', textColor = 'text-blue-500', className = ''}) {

    return (
        <div className={`bg-surface rounded-lg p-6 border border-subtle hover:shadow-lg duration-500 ${className}`}>
            <div className='flex'>
                <h1 className='text-md font-bold mb-2 w-80'>{title}</h1>
                <div className='w-20'>
                    <Button bgColor='bg-transparent' textColor='text-muted'cla
                    className='!p-0 mx-1 hover:text-indigo-500 duration-500'><Pin size={14}/></Button>
                    <Button bgColor='bg-transparent' textColor='text-muted'cla
                    className='!p-0 mx-1 hover:text-green-500 duration-500'><Edit size={14}/></Button>
                    <Button bgColor='bg-transparent' textColor='text-muted'cla
                    className='!p-0 mx-1 hover:text-red-500 duration-500'><Trash size={14}/></Button>
                </div>
            </div>            
            <p className='text-xs text-muted mb-4 line-clamp-2'>{content}</p>
            <h6 className={`text-xs font-semibold w-fit px-2 py-1 ${bg} ${textColor} text-center rounded-full mb-2`}>{category}</h6>
            <p className='text-xs text-muted'>{updated}</p>
        </div>
    )
}

export default Note;