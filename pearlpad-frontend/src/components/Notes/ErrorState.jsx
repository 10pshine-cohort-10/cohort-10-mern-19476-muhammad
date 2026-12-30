import React from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import Button from '../Button.jsx';

function ErrorState({
    heading = '',
    title = 'Something went wrong',
    message = 'Unable to load your notes. Please try again.',
    onRetry
}) {
    return (
        <>
            {heading && (
                <div>
                    <h1 className='text-2xl font-bold mb-4'>{heading}</h1>
                </div>
            )}
            <div
                role='alert'
                className='min-h-[calc(100vh-11rem)] flex flex-col items-center justify-center bg-surface p-5 rounded-lg text-center mb-4'
            >
                <div className='bg-red-100 p-5 rounded-full mb-3'>
                    <AlertTriangle color='#dc2626' size={40} />
                </div>
                <h2 className='text-2xl font-extrabold'>{title}</h2>
                <p className='text-xs text-muted mt-2 max-w-md'>{message}</p>
                {typeof onRetry === 'function' && (
                    <Button
                        type='button'
                        onClick={onRetry}
                        className='mt-4 text-sm flex items-center gap-2 hover:bg-accent-hover transition-colors duration-300'
                    >
                        <RotateCw size={14} />
                        Try Again
                    </Button>
                )}
            </div>
        </>
    );
}

export default ErrorState;
