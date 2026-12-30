import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { passwordRegex, nameRegex } from '../../common/constants.js';
import { delay } from '../../common/functions.js';
import api from '../../config/axios.config.js';
import { setAccessToken } from '../../api/tokenStore.js';
import Input from '../Input.jsx';
import Button from '../Button.jsx';
import { Eye, EyeOff } from 'lucide-react';
import { normalizeName } from '../../common/functions.js';

function SignupComponent() {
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
        const normalizedFirstName = normalizeName(data.first_name);
        const normalizedLastName = normalizeName(data.last_name);

        if (!nameRegex.test(normalizedFirstName)) {
            setError('first_name', {message: 'Letters only, no numbers or symbols'});
            return;
        }
        if (!nameRegex.test(normalizedLastName)) {
            setError('last_name', {message: 'Letters only, no numbers or symbols'});
            return;
        }

        if (!normalizedEmail.includes('@')) {
            setError('email', { message: 'Email is invalid' });
            return;
        };
        if (!passwordRegex.test(data.password)) {
            setError('password', { message: 'Must Include Uppercase, Lowercase, Number & Special Character' });
            return;
        };

        if (data.confirmPass !== data.password) {
            setError('confirmPass', { message: "Passwords don't match" });
            return;
        }
        await delay(1);

        try {
            const newData = {
                first_name: normalizedFirstName,
                last_name: normalizedLastName,
                email: normalizedEmail,
                password: data.password,
                confirmPass: data.confirmPass
            };
            const res = await api.post('api/v1/auth/register', newData);
            setAccessToken(res.data.accessToken);
            navigate('/');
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
                    <h1 className='text-center text-2xl font-extrabold'>Welcome to PearlPad</h1>
                    <p className='text-center text-xs text-muted'>Sign up to get started</p>
                </div>
                <div className='my-4'>
                    <div className='mb-4'>
                        <div className="md:flex md:gap-2 my-4">
                            <div className="w-full mb-4 md:mb-0">
                                <Input
                                    {...register('first_name', { required: {value: true, message: 'First Name is required'}, maxLength: {
                                        value: 20, message: 'First Name cannot be more than 20 letters'
                                    }})}
                                    label='first name'
                                    type='text'
                                    placeholder='John'
                                    />
                                {errors.first_name && <p className='text-red-500 text-xs mt-1 ml-1'>{errors.first_name.message}</p>}
                            </div>

                            <div className="w-full">
                                <Input
                                    {...register('last_name', { required: {value: true, message: 'Last Name is required'}, maxLength: {
                                        value: 20, message: 'Last Name Name cannot be more than 20 letters'
                                    }})}
                                    label='last name'
                                    type='text'
                                    placeholder='Doe'
                                    />
                                {errors.last_name && <p className='text-red-500 text-xs mt-1 ml-1'>{errors.last_name.message}</p>}
                            </div>
                        </div>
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
                    <div className='relative mb-4'>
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
                    <div className='relative'>
                        <Input
                        {...register('confirmPass', { required: { value: true, message: 'Please Confirm your password first!' }, minLength: {
                            value: 8, message: "Passwords Don't Match"
                        }})}
                        label='confirm password'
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
                        {errors.confirmPass && <p className='text-danger text-xs mt-1 ml-1'>{errors.confirmPass.message}</p>}
                    </div>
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
                            {isSubmitting ? 'Signing Up...' : 'Sign Up'}
                        </Button>
                        <p className='text-xs mt-4 text-center'>
                            Already have an account?
                            <span>
                                <Button
                                    onClick={() => navigate('/')}
                                    bgColor='bg-none' textColor='text-accent'
                                    className='!py-0 !px-1 font-bold hover:text-indigo-800'
                                >
                                    Login
                                </Button>
                            </span>
                        </p>
                    </div>
                </div>
            </form>
        </>        
    );
};

export default SignupComponent;