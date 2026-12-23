import React from 'react';
import Logo from './Logo';
import Button from './Button';
import { Plus, StickyNote, Pin, Archive, Trash, Dot, Settings } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useNotesModal } from '../context/NotesModalContext.jsx';

const user = {
    first_name: 'Muhammad',
    last_name: 'Tariq',
    email: 'tariqsohail@gmail.com'
};

export const getInitials = (firstName = 'User', lastName = 'Name', email = 'user@example.com') => {
    const first = firstName?.trim()?.[0] || '';
    const last = lastName?.trim()?.[0] || '';

    if (first || last) {
        return `${first}${last}`.toUpperCase();
    }
    return email?.trim()?.[0]?.toUpperCase() || 'U';
};

const ROUTE_CATEGORY_MAP = {
    '/app/work': 'Work',
    '/app/personal': 'Personal',
    '/app/study': 'Study',
    '/app/ideas': 'Ideas'
};

function Sidebar() {
    const location = useLocation();
    const notesModal = useNotesModal();

    const handleNewNoteClick = () => {
        const currentCategory = ROUTE_CATEGORY_MAP[location.pathname] || 'Work';
        notesModal?.openCreateModal(currentCategory);
    };
    const navItems = [
        {
            to: '/app/dashboard',
            label: 'All Notes',
            icon: <StickyNote size={16} />
        },
        {
            to: '/app/pinned',
            label: 'Pinned',
            icon: <Pin size={16}/>
        },
        {
            to: '/app/archive',
            label: 'Archive',
            icon: <Archive size={16}/>
        },
        {
            to: '/app/trash',
            label: 'Trash',
            icon: <Trash size={16}/>
        }
    ];

    const tagItems = [
        {
            to: '/app/work',
            label: 'Work',
            icon: <Dot size={35} color="#4082fb" />
        },
        {
            to: '/app/personal',
            label: 'Personal',
            icon: <Dot size={35} color='#29b667'/>
        },
        {
            to:'/app/study',
            label: 'Study',
            icon: <Dot size={35} color='#a558e9'/>
        },
        {
            to: '/app/ideas',
            label: 'Ideas',
            icon: <Dot size={35} color='#f4b228'/>
        }
    ];

    return (
    <>
        <aside className='w-60 px-4 bg-surface border-r border-subtle'>
            <div className='flex gap-2 p-6 border-b border-subtle w-full'>
                <Logo strokeColor='text-accent' className='w-9 h-9'/>
                <h1 className='font-sans font-extrabold text-xl mt-1.5'>PearlPad</h1>
            </div>
            {/* Navigation Menu*/}
            <div className='pt-6'>
                <Button
                    type='button'
                    onClick={handleNewNoteClick}
                    className='text-sm w-full font-sans flex items-center justify-center gap-1 hover:bg-accent-hover transition-colors duration-500'
                >
                    <Plus size={16}/>New Note
                </Button>
                <ul className='mt-5 flex flex-col gap-1'>
                    {navItems.map((item) => (
                        <li key={item.to}>
                            <NavLink 
                            to={item.to}
                            title={item.label}
                            className={({isActive}) =>
                            `flex items-center text-sm rounded-lg py-2 px-3 duration-200 gap-2 justify-start
                            ${isActive
                                ? 'bg-accent-soft text-indigo-600'
                                : 'bg-transparent text-primary'
                            }`
                            }
                            >
                                {item.icon}
                                <span className='whitespace-nowrap transition-all duration-300'>
                                    {item.label}
                                </span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </div>
            {/*Tag Menu*/}
            <div className='mt-6'>
                    <h5 className='ml-3 text-xs text-muted'>TAGS</h5>
                    <ul className='mt-5 flex flex-col gap-1 pb-20'>
                        {tagItems.map((item) => (
                            <li key={item.to}>
                                <NavLink 
                                to={item.to}
                                title={item.label}
                                className={({isActive}) =>
                                `flex items-center text-sm rounded-lg duration-200 justify-start
                                ${isActive
                                    ? 'bg-accent-soft text-indigo-600'
                                    : 'bg-transparent text-primary'
                                }`
                                }
                                >
                                    {item.icon}
                                    <span className='whitespace-nowrap transition-all duration-300'>
                                        {item.label}
                                    </span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
            </div>
            {/**Email and user name */}
            <div className='border-t border-subtle flex gap-2 pt-6'>
                <div className="w-9 h-9 rounded-full bg-accent-soft text-accent font-semibold text-sm flex items-center justify-center shrink-0">
                {getInitials(user?.first_name, user?.last_name, user?.email)}
                </div>
                <div>
                    <h6 className='text-xs text-muted'>{user.first_name + " " + user.last_name}</h6>
                    <p className='text-xs text-muted'>{user.email}</p>
                </div>
                <div className='text-muted'>
                    <Button bgColor='bg-transparent' textColor='text-muted' className='!p-0 mt-2 ml-2 hover:text-indigo-600 duration-500'>
                        <Settings size={16}/>
                    </Button>
                </div>
            </div>
        </aside>
    </>
    )
}

export default Sidebar