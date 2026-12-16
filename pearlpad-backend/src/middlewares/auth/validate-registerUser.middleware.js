import { RegisterUserDto } from "../../modules/auth/dtos/register-user.dto.js";

export const validateRegisterUserDto = (data) => {
    const errors = {};
    Object.keys(RegisterUserDto).forEach(field => {
        if(!data[field]) errors[field] = `${field} is required`;
    });

    if(typeof data.first_name !== 'string') {
        errors.first_name = 'First name must be a string!';
    }else if(data.first_name.length > 100) {
        errors.first_name = 'First name must be less than 100 characters';
    };

    if(typeof data.last_name !== 'string') {
        errors.last_name = 'Last name must be a string!';
    }else if(data.last_name.length > 100) {
        errors.last_name = 'Last name must be less than 100 characters';
    };

    if(typeof data.email !== 'string') {
        errors.email = 'Email must be a string!';
    }else if(!data.email.includes('@')) {
        errors.email = 'Invalid Email!';
    };

    if(typeof data.password !== 'string') {
        errors.password = 'Password must be a string!';
    }else if(data.password.length < 8) {
        errors.password = 'Password must be at least 8 characters';
    }else if(data.password.length > 50) {
        errors.password = 'Password must be less than 51 characters';
    }else if(!/[a-z]/.test(data.password)) {
        errors.password = 'Password must contain at least one lowercase character';
    }else if(!/[A-Z]/.test(data.password)) {
        errors.password = 'Password must contain at least one uppercase character';
    }else if(!/[0-9]/.test(data.password)) {
        errors.password = 'Password must contain at least one number';
    }else if(!/[^a-zA-Z0-9]/.test(data.password)) {
        errors.password = 'Password must contain at least one special character';
    };

    if(typeof data.confirmPass !== 'string') {
        errors.confirmPass = 'Password must be a string!';
    }else if(typeof data.password === 'string' && data.confirmPass !== data.password) {
        errors.confirmPass = "Passwords don't match";
    };

    return {
        isValid: Object.keys(errors).length === 0, errors
    };
}