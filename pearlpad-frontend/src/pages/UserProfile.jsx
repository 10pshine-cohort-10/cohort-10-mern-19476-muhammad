import React, { useCallback, useState } from 'react';
import { UserInfo, UpdateUser, DeleteAccount } from '../components';

function UserProfile() {
    const [currentUser, setCurrentUser] = useState(null);

    const handleUserSync = useCallback((userData) => {
        setCurrentUser(userData);
    }, []);

    return (
        <div className='max-w-3xl pb-10 space-y-5'>
            <div className='mb-2'>
                <h1 className='text-2xl font-bold text-primary'>Account &amp; Profile</h1>
                <p className='text-muted text-xs mt-1'>
                    Manage your personal details, workspace identity, and account preferences.
                </p>
            </div>

            <UserInfo updatedUser={currentUser} onUserLoaded={handleUserSync} />

            <UpdateUser user={currentUser} onUserUpdated={handleUserSync} />

            <DeleteAccount userEmail={currentUser?.email || ''} />
        </div>
    );
}

export default UserProfile;
