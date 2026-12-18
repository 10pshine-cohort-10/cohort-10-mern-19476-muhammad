import React from 'react'

function Logo({ children, strokeColor = 'text-accent', className='', ...props }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`w-8 h-8 ${strokeColor} ${className}`} {...props}
            >
            {/* Notebook */}
            <path d="M6 4.5A2.5 2.5 0 0 1 8.5 2H17a2 2 0 0 1 2 2v3" />
            <path d="M19 17v2.5a2 2 0 0 1-2 2H8.5A2.5 2.5 0 0 1 6 19V4.5" />

            {/* Notebook rings */}
            <path d="M3 6h3" />
            <path d="M3 11h3" />
            <path d="M3 16h3" />

            {/* Circle */}
            <circle cx="16.5" cy="12" r="4.5" />
        </svg>
    )
}

export default Logo