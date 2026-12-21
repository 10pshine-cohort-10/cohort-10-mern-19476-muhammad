import React from 'react';
import { Button } from '../index.js';
import { Pin, Edit, Trash } from 'lucide-react';

function Note({title = 'Title', content = 'Hello World', category = 'Work', updated = '2h ago', bg = 'bg-blue-200', textColor = 'text-blue-500', className = ''}) {

    return (
        <div className={`bg-surface rounded-lg p-6 border border-subtle hover:shadow-lg duration-500 h-full flex flex-col justify-between ${className}`}>
            <div>
                <div className='flex items-start justify-between gap-2'>
                    <h1 className='text-md font-bold mb-2 flex-1 line-clamp-1'>{title}</h1>
                    <div className='shrink-0 flex items-center'>
                        <Button bgColor='bg-transparent' textColor='text-muted'
                        className='!p-0 mx-1 hover:text-indigo-500 duration-500'><Pin size={14}/></Button>
                        <Button bgColor='bg-transparent' textColor='text-muted'
                        className='!p-0 mx-1 hover:text-green-500 duration-500'><Edit size={14}/></Button>
                        <Button bgColor='bg-transparent' textColor='text-muted'
                        className='!p-0 mx-1 hover:text-red-500 duration-500'><Trash size={14}/></Button>
                    </div>
                </div>
                <p className='text-xs text-muted mb-4 line-clamp-2 min-h-[2rem]'>{content}</p>
            </div>
            <div className='mt-auto'>
                <h6 className={`text-xs font-semibold w-fit px-2 py-1 ${bg} ${textColor} text-center rounded-full mb-2`}>{category}</h6>
                <p className='text-xs text-muted'>{updated}</p>
            </div>
        </div>
    )
}

export default Note;