import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mail, Calendar, User as UserIcon, RotateCw, AlertTriangle, ShieldCheck } from 'lucide-react';
import api from '../../config/axios.config.js';
import { normalizedDate } from '../../common/functions.js';
import { getInitials } from '../Sidebar.jsx';
import Button from '../Button.jsx';

function UserInfoSkeleton() {
    return (
        <div
            role='status'
            aria-busy='true'
            aria-label='Loading user details'
            className='bg-surface rounded-2xl border border-subtle p-6 animate-pulse'
        >
            <div className='flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-subtle'>
                <div className='w-16 h-16 rounded-full bg-slate-200 shrink-0' />
                <div className='flex-1 space-y-2.5'>
                    <div className='h-6 w-48 bg-slate-200 rounded-md' />
                    <div className='h-4 w-56 bg-slate-200 rounded-md' />
                </div>
                <div className='h-7 w-24 bg-slate-200 rounded-full' />
            </div>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6'>
                {Array.from({ length: 4 }).map((_, index) => (
                    <div key={`user-detail-skeleton-${index}`} className='p-3.5 rounded-xl bg-canvas border border-subtle space-y-2'>
                        <div className='h-3 w-20 bg-slate-200 rounded' />
                        <div className='h-4 w-36 bg-slate-200 rounded' />
                    </div>
                ))}
            </div>
        </div>
    );
}

function UserInfo({ updatedUser = null, onUserLoaded }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const latestRequestIdRef = useRef(0);
    const activeAbortRef = useRef(null);
    const onUserLoadedRef = useRef(onUserLoaded);

    useEffect(() => {
        onUserLoadedRef.current = onUserLoaded;
    }, [onUserLoaded]);

    const fetchUser = useCallback(async () => {
        const requestId = ++latestRequestIdRef.current;
        activeAbortRef.current?.abort();
        const controller = new AbortController();
        activeAbortRef.current = controller;

        setLoading(true);
        setError(null);

        try {
            const res = await api.get('/api/v1/users/getMe', {
                signal: controller.signal
            });
            if (requestId !== latestRequestIdRef.current) return;

            const fetchedUser = res.data?.data ?? null;
            if (!fetchedUser) {
                throw new Error('Unable to load user profile details.');
            }

            setUser(fetchedUser);
            if (typeof onUserLoadedRef.current === 'function') {
                onUserLoadedRef.current(fetchedUser);
            }
        } catch (err) {
            if (requestId !== latestRequestIdRef.current) return;
            setError(
                err?.response?.data?.responseMessage ||
                err?.response?.data?.message ||
                err?.message ||
                'Unable to load your profile details. Please try again.'
            );
        } finally {
            if (requestId === latestRequestIdRef.current) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        fetchUser();
        return () => {
            latestRequestIdRef.current += 1;
            activeAbortRef.current?.abort();
        };
    }, [fetchUser]);

    useEffect(() => {
        if (updatedUser && typeof updatedUser === 'object') {
            setUser((prev) => ({ ...(prev || {}), ...updatedUser }));
        }
    }, [updatedUser]);

    if (loading) {
        return <UserInfoSkeleton />;
    }

    if (error) {
        return (
            <div
                role='alert'
                className='bg-surface rounded-2xl border border-red-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4'
            >
                <div className='flex items-start gap-3.5'>
                    <div className='p-2.5 rounded-full bg-red-50 text-danger shrink-0'>
                        <AlertTriangle size={20} />
                    </div>
                    <div>
                        <h2 className='text-sm font-bold text-primary'>Could not load profile</h2>
                        <p className='text-xs text-muted mt-0.5'>{error}</p>
                    </div>
                </div>
                <Button
                    type='button'
                    onClick={fetchUser}
                    className='text-xs font-semibold flex items-center gap-1.5 hover:bg-accent-hover transition-colors duration-200 shrink-0'
                >
                    <RotateCw size={13} />
                    Retry
                </Button>
            </div>
        );
    }

    const firstName = user?.first_name || 'User';
    const lastName = user?.last_name || '';
    const fullName = `${firstName} ${lastName}`.trim();
    const email = user?.email || '—';
    const createdDate = user?.created_at ? normalizedDate(user.created_at) : '—';

    return (
        <section className='bg-surface rounded-2xl border border-subtle p-6 shadow-sm'>
            {/* Top Identity Banner */}
            <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-subtle'>
                <div className='flex items-center gap-4 min-w-0'>
                    <div className='w-16 h-16 rounded-full bg-accent-soft text-accent font-extrabold text-xl flex items-center justify-center shrink-0 ring-4 ring-indigo-50'>
                        {getInitials(firstName, lastName, email)}
                    </div>
                    <div className='min-w-0'>
                        <h2 className='text-xl font-extrabold text-primary truncate'>
                            {fullName}
                        </h2>
                        <p className='text-xs text-muted flex items-center gap-1.5 mt-1 truncate'>
                            <Mail size={13} className='shrink-0 text-accent' />
                            <span className='truncate'>{email}</span>
                        </p>
                    </div>
                </div>

                <span className='inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 w-fit shrink-0'>
                    <ShieldCheck size={14} />
                    Active Workspace
                </span>
            </div>

            {/* Structured Account Details Grid */}
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-6'>
                <div className='p-3.5 rounded-xl bg-canvas border border-subtle'>
                    <p className='text-[11px] font-semibold uppercase tracking-wide text-muted flex items-center gap-1.5'>
                        <UserIcon size={12} />
                        First Name
                    </p>
                    <p className='text-sm font-semibold text-primary mt-1 truncate'>
                        {firstName}
                    </p>
                </div>

                <div className='p-3.5 rounded-xl bg-canvas border border-subtle'>
                    <p className='text-[11px] font-semibold uppercase tracking-wide text-muted flex items-center gap-1.5'>
                        <UserIcon size={12} />
                        Last Name
                    </p>
                    <p className='text-sm font-semibold text-primary mt-1 truncate'>
                        {lastName || '—'}
                    </p>
                </div>

                <div className='p-3.5 rounded-xl bg-canvas border border-subtle'>
                    <p className='text-[11px] font-semibold uppercase tracking-wide text-muted flex items-center gap-1.5'>
                        <Mail size={12} />
                        Email Address
                    </p>
                    <p className='text-sm font-semibold text-primary mt-1 truncate' title={email}>
                        {email}
                    </p>
                </div>

                <div className='p-3.5 rounded-xl bg-canvas border border-subtle'>
                    <p className='text-[11px] font-semibold uppercase tracking-wide text-muted flex items-center gap-1.5'>
                        <Calendar size={12} />
                        Account Created
                    </p>
                    <p className='text-sm font-semibold text-primary mt-1'>
                        {createdDate}
                    </p>
                </div>
            </div>
        </section>
    );
}

export default UserInfo;
