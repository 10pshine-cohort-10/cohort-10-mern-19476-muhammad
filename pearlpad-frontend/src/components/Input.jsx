import React, { useId} from 'react';

function Input({
    label,
    type = 'text',
    placeholder = '',
    className = '',
    containerClassName = '',
    ...props
    }, ref) {
        const id = useId();
    return (
        <div className={`w-full font-sans text-sm ${containerClassName}`}>
            {label && (
                <label htmlFor={id} className='inline-block mb-1 font-medium capitalize text-muted'>
                    {label}
                </label>
            )}
            <input
                type={type}
                className={`px-3 py-2 rounded-lg bg-canvas text-primary outline-none focus:bg-surface duration-200 border-2 border-subtle focus:border-black w-full font-sans ${className}`}
                placeholder={placeholder}
                ref={ref}
                {...props}
                id={id}
            />
        </div>
    );
};

export default React.forwardRef(Input);