import React, { useEffect, useId, useState } from 'react';
import { UserPen, CheckCircle2 } from 'lucide-react';
import api from '../../config/axios.config.js';
import Button from '../Button.jsx';

function UpdateUser({ user = null, onUserUpdated }) {
    const firstNameId = useId();
    const lastNameId = useId();

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [errors, setErrors] = useState({});
    const [successMessage, setSuccessMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (user) {
            setFirstName(user.first_name || '');
            setLastName(user.last_name || '');
        }
    }, [user]);

    const validateForm = () => {
        const nextErrors = {};
        const trimmedFirst = firstName.trim();
        const trimmedLast = lastName.trim();

        if (!trimmedFirst) {
            nextErrors.first_name = 'First Name cannot be empty';
        } else if (trimmedFirst.length > 50) {
            nextErrors.first_name = 'First Name must be 50 characters or less';
        }

        if (!trimmedLast) {
            nextErrors.last_name = 'Last Name cannot be empty';
        } else if (trimmedLast.length > 50) {
            nextErrors.last_name = 'Last Name must be 50 characters or less';
        }

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const isUnchanged =
        Boolean(user) &&
        firstName.trim() === (user.first_name || '').trim() &&
        lastName.trim() === (user.last_name || '').trim();

    const handleReset = () => {
        if (!user || isSubmitting) return;
        setFirstName(user.first_name || '');
        setLastName(user.last_name || '');
        setErrors({});
        setSuccessMessage('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSuccessMessage('');
        if (!validateForm()) return;

        setIsSubmitting(true);
        setErrors({});

        const payload = {
            first_name: firstName.trim(),
            last_name: lastName.trim()
        };

        try {
            const res = await api.patch('/api/v1/users/updateMe', payload);
            const updated = res.data?.data ?? { ...(user || {}), ...payload };

            if (typeof onUserUpdated === 'function') {
                onUserUpdated(updated);
            }
            if (typeof window !== 'undefined') {
                window.dispatchEvent(
                    new CustomEvent('pearlpad:user-updated', { detail: updated })
                );
            }
            setSuccessMessage('Your name has been updated successfully.');
        } catch (err) {
            const serverErrors = err?.response?.data?.errors;
            if (serverErrors && typeof serverErrors === 'object') {
                setErrors({
                    ...serverErrors,
                    form: serverErrors.message || null
                });
            } else {
                setErrors({
                    form:
                        err?.response?.data?.responseMessage ||
                        err?.response?.data?.message ||
                        'Failed to update profile. Please try again.'
                });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const isFormDisabled = isSubmitting || !user;

    return (
        <section className='bg-surface rounded-2xl border border-subtle p-6 shadow-sm'>
            <div className='flex items-start gap-3 pb-4 border-b border-subtle'>
                <div className='p-2.5 rounded-xl bg-accent-soft text-accent shrink-0'>
                    <UserPen size={18} />
                </div>
                <div>
                    <h2 className='text-base font-bold text-primary'>Personal Information</h2>
                    <p className='text-xs text-muted mt-0.5'>
                        Update how your first and last name appear across PearlPad.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className='pt-5 space-y-4'>
                {errors.form && (
                    <div
                        role='alert'
                        className='text-xs text-danger bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5'
                    >
                        {errors.form}
                    </div>
                )}

                {successMessage && (
                    <div
                        role='status'
                        className='text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2'
                    >
                        <CheckCircle2 size={15} className='text-success shrink-0' />
                        <span>{successMessage}</span>
                    </div>
                )}

                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                    <div>
                        <div className='flex items-center justify-between mb-1.5'>
                            <label
                                htmlFor={firstNameId}
                                className='text-xs font-semibold text-primary uppercase tracking-wide'
                            >
                                First Name
                            </label>
                            <span className='text-[11px] text-muted'>{firstName.length}/50</span>
                        </div>
                        <input
                            id={firstNameId}
                            type='text'
                            maxLength={50}
                            disabled={isFormDisabled}
                            value={firstName}
                            onChange={(e) => {
                                setFirstName(e.target.value);
                                setSuccessMessage('');
                                if (errors.first_name) {
                                    setErrors((prev) => ({ ...prev, first_name: null }));
                                }
                            }}
                            placeholder='Enter first name'
                            className='w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-subtle text-sm text-primary placeholder:text-muted focus:outline-none focus:bg-surface focus:border-accent transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed'
                        />
                        {errors.first_name && (
                            <p className='text-xs text-danger mt-1'>{errors.first_name}</p>
                        )}
                    </div>

                    <div>
                        <div className='flex items-center justify-between mb-1.5'>
                            <label
                                htmlFor={lastNameId}
                                className='text-xs font-semibold text-primary uppercase tracking-wide'
                            >
                                Last Name
                            </label>
                            <span className='text-[11px] text-muted'>{lastName.length}/50</span>
                        </div>
                        <input
                            id={lastNameId}
                            type='text'
                            maxLength={50}
                            disabled={isFormDisabled}
                            value={lastName}
                            onChange={(e) => {
                                setLastName(e.target.value);
                                setSuccessMessage('');
                                if (errors.last_name) {
                                    setErrors((prev) => ({ ...prev, last_name: null }));
                                }
                            }}
                            placeholder='Enter last name'
                            className='w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-subtle text-sm text-primary placeholder:text-muted focus:outline-none focus:bg-surface focus:border-accent transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed'
                        />
                        {errors.last_name && (
                            <p className='text-xs text-danger mt-1'>{errors.last_name}</p>
                        )}
                    </div>
                </div>

                <div className='pt-2 flex items-center justify-end gap-2.5'>
                    <Button
                        type='button'
                        onClick={handleReset}
                        disabled={isFormDisabled || isUnchanged}
                        bgColor='bg-canvas'
                        textColor='text-primary'
                        className='text-xs font-semibold border border-subtle hover:bg-slate-100 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed'
                    >
                        Reset
                    </Button>
                    <Button
                        type='submit'
                        disabled={isFormDisabled || isUnchanged}
                        bgColor='bg-accent'
                        textColor='text-white'
                        className='text-xs font-semibold hover:bg-accent-hover transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed'
                    >
                        {isSubmitting ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>
            </form>
        </section>
    );
}

export default UpdateUser;
