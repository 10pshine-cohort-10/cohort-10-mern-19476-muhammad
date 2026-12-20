import React from 'react'
import { Image, LoginComponent } from '../components'

function Login() {
    return (
        <div className='grid grid-cols-2 min-h-screen'>
            <div className='hidden lg:block'>
                <Image/>
            </div>
            <div className='flex items-center justify-center min-h-screen'>
                <LoginComponent/>
            </div>
        </div>
    );
};

export default Login