import React, { useEffect, useState } from 'react';
import Logo from './Logo';
import Button from './Button';
import { Plus, StickyNote, Pin, Archive, Trash, Dot, Settings, CircleUser, LogOut } from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useNotesModal } from '../context/NotesModalContext.jsx';
import api from '../config/axios.config.js';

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
    const navigate = useNavigate();
    const location = useLocation();
    const notesModal = useNotesModal();
    const [first_name, setFirstName] = useState('User');
    const [last_name, setLastName] = useState('Name');
    const [email, setEmail] = useState('user@mail.com');
    const [error, setError] = useState(null);
    const [open, setOpen] = useState(false);

    const handleOpen = () => {
        setOpen(!open);
    };

    const signOut = async () => {
        try {
            await api.post('/api/v1/auth/logout');  
        } catch (error) {
            alert(error);
        } finally {
            navigate('/');
        };
    };

    const fetchData = () => {
        const userPromise = api.get('/api/v1/users/getMe')
        .then((userRes) => {
            setFirstName(userRes.data.data.first_name);
            setLastName(userRes.data.data.last_name);
            setEmail(userRes.data.data.email);
        })
        .catch((err) => {
            setError(
                err?.response?.data?.responseMessage ||
                err?.response?.data?.message || 'Unable to fetch user name and email. Please check your connection and try agin.'
            );
        });
        Promise.allSettled([userPromise])
    };

    useEffect(() => {
        fetchData();

        const handleUserUpdated = (event) => {
            const updated = event.detail;
            if (!updated) return;
            if (updated.first_name !== undefined) setFirstName(updated.first_name);
            if (updated.last_name !== undefined) setLastName(updated.last_name);
            if (updated.email !== undefined) setEmail(updated.email);
        };

        window.addEventListener('pearlpad:user-updated', handleUserUpdated);
        return () => window.removeEventListener('pearlpad:user-updated', handleUserUpdated);
    }, []);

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
            <div className='border-t border-subtle flex items-center gap-2 pt-6'>
                <div className="w-9 h-9 rounded-full bg-accent-soft text-accent font-semibold text-sm flex items-center justify-center shrink-0">
                    {getInitials(first_name, last_name, email)}
                </div>
                <div className='flex-1 min-w-0'>
                    <h6
                        title={`${first_name} ${last_name}`}
                        className='text-xs font-medium text-primary truncate'
                    >
                        {first_name + " " + last_name}
                    </h6>
                    <p title={email} className='text-xs text-muted truncate'>
                        {email}
                    </p>
                </div>
                <div className='text-muted shrink-0'>
                    <Button
                        onClick={handleOpen}
                        bgColor='bg-transparent'
                        textColor='text-muted'
                        aria-label='Settings'
                        className='!p-1 hover:text-indigo-600 duration-500'
                    >
                        <Settings size={16}/>
                    </Button>
                    {open ? (
                        <div className='absolute bg-surface rounded-lg px-2 w-56 -translate-x-48 -translate-y-32 border boder-subtle'>
                            <ul className='py-2'>
                            <li className='relative !pb-2 border-b border-subtle'>
                                <Button
                                    onClick={() => {
                                        setOpen(false);
                                        navigate('/app/user-profile');
                                    }}
                                    className='flex w-52 items-center justify-between  p-1 bg-transparent !text-muted text-xs hover:bg-accent-soft duration-500'
                                >
                                    <span>Profile</span> <CircleUser size={14}/>
                                </Button>
                            </li>
                            <li className='relative !pt-2'>
                                <Button
                                onClick={() => signOut()}
                                className='flex w-52 items-center justify-between p-1 bg-transparent !text-danger text-xs hover:bg-accent-soft duration-500'>
                                    <span>Logout</span> <LogOut size={14}/>
                                </Button>
                            </li>
                        </ul>
                        </div>
                    ) : null}
                </div>
            </div>
        </aside>
    </>
    )
}

export default Sidebar