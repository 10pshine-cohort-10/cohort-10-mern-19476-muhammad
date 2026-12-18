function Button({
    children, 
    type = 'button',
    bgColor = 'bg-accent',
    textColor = 'text-white',
    rounded = 'rounded-lg',
    className = '',
    ...props
}) {
    return (
        <button type={type} className={`px-4 py-2 rounded-lg ${bgColor} ${textColor} ${rounded} ${className}`} {...props}>
            {children}
        </button>
    )
}

export default Button