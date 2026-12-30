import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { passwordRegex } from '../../common/constants.js';
import { delay } from '../../common/functions.js';
import api from '../../config/axios.config.js';
import { setAccessToken } from '../../api/tokenStore.js';
import Input from '../Input.jsx';
import Button from '../Button.jsx';
import { Eye, EyeOff } from 'lucide-react';

function LoginComponent() {
    const navigate = useNavigate();
    const [showPassword, setShowPassword ] = useState(false);
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm();

    const onSubmit = async (data) => {
        const normalizedEmail = data.email.toLowerCase();
        if (!normalizedEmail.includes('@')) {
            setError('email', { message: 'Email is invalid' });
            return;
        };
        if (!passwordRegex.test(data.password)) {
            setError('password', { message: 'Must Include Uppercase, Lowercase, Number & Special Character' });
            return;
        };
        await delay(1);

        try {
            const res = await api.post('api/v1/auth/login', { email: normalizedEmail, password: data.password });
            setAccessToken(res.data.data.accessToken);
            navigate('/app/dashboard');
        } catch (error) {
            setError('password', { message: error.response?.data?.message || 'Invalid Email or Password' });
        };
    };

    const togglePasswordVisibility = () => {
        setShowPassword((prevShowPassword) => !prevShowPassword);
    };

    return (
        <>
            <form onSubmit={handleSubmit(onSubmit)}
                className='bg-surface shadow-lg rounded-lg w-5/6 max-w-xl p-5'
            >
                <div className='border-b boder-subtle pb-4'>
                    <h1 className='text-center text-2xl font-extrabold'>Welcome Back</h1>
                    <p className='text-center text-xs text-muted'>Sign in to your PearlPad Workspace</p>
                </div>
                <div className='my-4'>
                    <div className='mb-4'>
                        <Input
                        {...register('email', { required: { value: true, message: 'Email is required!' }, maxLength: {
                            value: 75, message: 'Email cannot be more than 75 letters'
                        }})}
                        label='email'
                        type='email'
                        placeholder='johndoe@example.com'
                        />
                        {errors.email && <p className='text-danger text-xs mt-1 ml-1'>{errors.email.message}</p>}
                    </div>
                    <div className='relative'>
                        <Input
                        {...register('password', { required: { value: true, message: 'Password is required!' }, minLength: {
                            value: 8, message: 'Password cannot be less than 8 characters'
                        }})}
                        label='password'
                        type={showPassword ? 'text' : 'password'}
                        placeholder='Password_123'
                        className='pr-10'
                        />
                        <Button
                            type='button'
                            bgColor='bg-transparent'
                            textColor='text-muted'
                            onClick={togglePasswordVisibility}
                            aria-label = { showPassword ? "Hide Password" : "Show Password" }
                            className='!p-0 absolute right-3 top-[44px] -translate-y-1/2'
                        >
                            { showPassword ?  <Eye size={16}/> : <EyeOff size={16}/>}
                        </Button>
                        {errors.password && <p className='text-danger text-xs mt-1 ml-1'>{errors.password.message}</p>}
                    </div>
                </div>
                <div>
                    {/* <p className='text-xs mt-4 text-center'>
                        <span>
                            <Button onClick={() => navigate('/dashboard')}
                                bgColor='bg-none' textColor='text-accent'
                                className='!py-0 !px-1 font-bold hover:text-indigo-800 duration-500'
                                >
                                    Forgot Passowrd?
                                </Button>
                        </span>
                    </p> */}
                </div>
                <div className='flex items-center justify-center w-full'>
                    <div className='w-4/6'>
                        <Button
                            disabled={isSubmitting}
                            type='submit'
                            bgColor='bg-accent'
                            textColor='text-white'
                            className='mt-4 w-full hover:bg-accent-hover duration-500'
                        >
                            {isSubmitting ? 'Logging In...' : 'Log In'}
                        </Button>
                        <p className='text-xs mt-4 text-center'>
                            Don't Have an Account?
                            <span>
                                <Button
                                    onClick={() => navigate('/signup')}
                                    bgColor='bg-none' textColor='text-accent'
                                    className='!py-0 !px-1 font-bold hover:text-indigo-800'
                                >
                                    SignUp
                                </Button>
                            </span>
                        </p>
                    </div>
                </div>
            </form>
        </>        
    );
};

export default LoginComponent;