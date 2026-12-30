import React from 'react';
import Modal from './Modal.jsx';
import Button from '../Button.jsx';

function ConfirmModal({
    isOpen = false,
    onClose,
    title = 'Confirm Action',
    message = 'Are you sure you want to proceed?',
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    variant = 'primary',
    icon = null,
    isLoading = false,
    error = null,
    onConfirm
}) {
    const isDanger = variant === 'danger';

    const handleConfirm = async () => {
        try {
            if (typeof onConfirm === 'function') {
                await onConfirm();
            }
        } catch {
            // Error presentation is managed by caller state via the error prop
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            maxWidth='max-w-md'
            disableClose={isLoading}
        >
            <div className='px-6 py-5'>
                <div className='flex items-start gap-4'>
                    {icon && (
                        <div
                            className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                                isDanger
                                    ? 'bg-red-50 text-danger'
                                    : 'bg-accent-soft text-accent'
                            }`}
                        >
                            {icon}
                        </div>
                    )}
                    <div className='flex-1'>
                        <p className='text-sm text-muted leading-relaxed'>{message}</p>
                        {error && (
                            <div
                                role='alert'
                                className='mt-3 text-xs text-danger bg-red-50 border border-red-200 rounded-lg px-3 py-2'
                            >
                                {error}
                            </div>
                        )}
                    </div>
                </div>

                <div className='mt-6 flex items-center justify-end gap-2.5'>
                    <Button
                        type='button'
                        onClick={onClose}
                        disabled={isLoading}
                        bgColor='bg-canvas'
                        textColor='text-primary'
                        className='text-xs font-semibold border border-subtle hover:bg-slate-100 transition-colors duration-200 disabled:opacity-50'
                    >
                        {cancelLabel}
                    </Button>
                    <Button
                        type='button'
                        onClick={handleConfirm}
                        disabled={isLoading}
                        bgColor={isDanger ? 'bg-danger' : 'bg-accent'}
                        textColor='text-white'
                        className={`text-xs font-semibold transition-colors duration-200 disabled:opacity-60 ${
                            isDanger ? 'hover:bg-red-700' : 'hover:bg-accent-hover'
                        }`}
                    >
                        {isLoading ? 'Please wait...' : confirmLabel}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}

export default ConfirmModal;
