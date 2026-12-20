import React from 'react'
import { SignupComponent, Image } from '../components'

function Signup() {
return (
        <div className='grid grid-cols-1 lg:grid-cols-2 min-h-screen'>
            <div className='hidden lg:block'>
                <Image/>
            </div>
            <div className='flex items-center justify-center min-h-screen'>
                <SignupComponent/>
            </div>
        </div>
    );
}

export default Signup