import React, { useState } from 'react';
import { Trash2, AlertOctagon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../config/axios.config.js';
import { clearAccessToken } from '../../api/tokenStore.js';
import Button from '../Button.jsx';
import ConfirmModal from '../Modals/ConfirmModal.jsx';

function DeleteAccount({ userEmail = '' }) {
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState(null);

    const openDeleteConfirm = () => {
        setDeleteError(null);
        setIsModalOpen(true);
    };

    const closeDeleteConfirm = () => {
        if (isDeleting) return;
        setIsModalOpen(false);
        setDeleteError(null);
    };

    const handleDeleteAccount = async () => {
        setIsDeleting(true);
        setDeleteError(null);

        try {
            await api.delete('/api/v1/users/deleteMe');

            try {
                await api.post('/api/v1/auth/logout');
            } catch {
                // Account is already deleted; ignore cookie-clear fallback errors
            }

            clearAccessToken();
            setIsModalOpen(false);
            navigate('/', { replace: true });
        } catch (err) {
            setDeleteError(
                err?.response?.data?.responseMessage ||
                err?.response?.data?.message ||
                'Unable to delete account right now. Please try again.'
            );
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <section className='bg-surface rounded-2xl border border-red-200 p-6 shadow-sm'>
            <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
                <div className='flex items-start gap-3.5'>
                    <div className='p-2.5 rounded-xl bg-red-50 text-danger shrink-0'>
                        <AlertOctagon size={18} />
                    </div>
                    <div>
                        <h2 className='text-base font-bold text-danger'>Danger Zone</h2>
                        <p className='text-xs text-muted mt-1 leading-relaxed max-w-xl'>
                            Permanently delete your PearlPad account and all associated notes,
                            pinned items, and archived vault entries. This action cannot be undone.
                        </p>
                    </div>
                </div>

                <Button
                    type='button'
                    onClick={openDeleteConfirm}
                    bgColor='bg-danger'
                    textColor='text-white'
                    className='text-xs font-semibold flex items-center gap-1.5 hover:bg-red-700 transition-colors duration-200 shrink-0 w-fit'
                >
                    <Trash2 size={14} />
                    Delete Account
                </Button>
            </div>

            <ConfirmModal
                isOpen={isModalOpen}
                onClose={closeDeleteConfirm}
                title='Delete Account Forever'
                message={`Are you sure you want to permanently delete ${
                    userEmail ? `your account (${userEmail})` : 'your PearlPad account'
                } and every note inside it? This action is irreversible.`}
                confirmLabel='Delete Account'
                cancelLabel='Keep Account'
                variant='danger'
                icon={<Trash2 size={20} />}
                isLoading={isDeleting}
                error={deleteError}
                onConfirm={handleDeleteAccount}
            />
        </section>
    );
}

export default DeleteAccount;
