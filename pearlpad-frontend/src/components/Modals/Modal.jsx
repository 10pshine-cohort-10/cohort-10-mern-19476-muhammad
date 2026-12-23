import React, { useCallback, useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

function Modal({
    isOpen = false,
    onClose,
    title = '',
    subtitle = '',
    maxWidth = 'max-w-lg',
    disableClose = false,
    children
}) {
    const dialogRef = useRef(null);
    const previousFocusRef = useRef(null);
    const titleId = useId();
    const subtitleId = useId();

    const restorePreviousFocus = useCallback(() => {
        const previousEl = previousFocusRef.current;
        previousFocusRef.current = null;
        if (
            previousEl &&
            previousEl.isConnected &&
            typeof previousEl.focus === 'function'
        ) {
            previousEl.focus();
        }
    }, []);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (isOpen) {
            if (!dialog.open) {
                if (
                    typeof document !== 'undefined' &&
                    document.activeElement instanceof HTMLElement
                ) {
                    previousFocusRef.current = document.activeElement;
                }
                dialog.showModal();
            }
        } else {
            if (dialog.open) {
                dialog.close();
            }
            restorePreviousFocus();
        }
    }, [isOpen, restorePreviousFocus]);

    useEffect(() => {
        const dialog = dialogRef.current;
        return () => {
            if (dialog?.open) {
                dialog.close();
            }
            restorePreviousFocus();
        };
    }, [restorePreviousFocus]);

    const handleCancel = (event) => {
        event.preventDefault();
        if (!disableClose && typeof onClose === 'function') {
            onClose();
        }
    };

    const handleBackdropClick = (event) => {
        if (
            event.target === dialogRef.current &&
            !disableClose &&
            typeof onClose === 'function'
        ) {
            onClose();
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={isOpen && title ? titleId : undefined}
            aria-describedby={isOpen && subtitle ? subtitleId : undefined}
            onCancel={handleCancel}
            onClick={handleBackdropClick}
            className={`pearl-modal w-[calc(100%-2rem)] ${maxWidth} rounded-2xl bg-surface text-primary border border-subtle shadow-2xl p-0 m-auto overflow-visible`}
        >
            {isOpen && (
                <div className='flex flex-col max-h-[90vh] rounded-2xl bg-surface overflow-hidden'>
                    <div className='flex items-start justify-between gap-4 px-6 py-4 border-b border-subtle'>
                        <div>
                            <h2 id={titleId} className='text-lg font-bold text-primary'>
                                {title}
                            </h2>
                            {subtitle && (
                                <p id={subtitleId} className='text-xs text-muted mt-0.5'>
                                    {subtitle}
                                </p>
                            )}
                        </div>
                        <button
                            type='button'
                            onClick={() => !disableClose && onClose?.()}
                            disabled={disableClose}
                            aria-label='Close modal'
                            className='p-1.5 rounded-lg text-muted hover:text-primary hover:bg-canvas transition-colors duration-200 disabled:opacity-50'
                        >
                            <X size={18} />
                        </button>
                    </div>
                    <div className='overflow-y-auto'>{children}</div>
                </div>
            )}
        </dialog>
    );
}

export default Modal;
