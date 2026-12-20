import React from 'react'
import { Outlet } from 'react-router-dom'

function AuthLayout() {
    return (
        <div className='bg-canvas h-screen'>
            <Outlet/>
        </div>
    );
};

export default AuthLayout;