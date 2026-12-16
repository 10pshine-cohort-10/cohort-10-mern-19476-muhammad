import { AuthenticationService } from "./auth.service.js";
import { UserResponseDto } from "../users/dtos/userResponse.dto.js";
import { logger } from "../../config/logger.config.js";

export class AuthenticationController {
    constructor () {
        this.authService = new AuthenticationService();
    };

    registerNewUser = async (req, res, next) => {
        try {
            logger.info('User Registration Started');
            const data = req.body;
            const user = await this.authService.registerUser(data);
            logger.info({ userId: user.id, email: user.email }, 'User Registered Successfully!');
            res.status(201).json({ data: UserResponseDto(user)});
        } catch (error) {
            next(error);
        };
    };

    logIn = async (req, res, next) => {
        try {
            logger.info('LogIn request detected');
            const data = req.body;
            const { user, accessToken, refreshToken } = await this.authService.logIn(data.email, data.password);
            logger.info({ userId: user.id, email: user.email }, 'Log In Successful');
            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                path: '/api/v1/auth',
                maxAge: 7 * 24 * 60 * 60 * 1000,
            })
            res.status(200).json({ data: { user, accessToken} });
        } catch (error) {
            next(error);
        };
    };

    refresh = async (req, res, next) => {
        try {
            logger.info('Refresh Token request detected');
            const token = req.cookies?.refreshToken;
            const { accessToken, refreshToken } = await this.authService.generateNewAccessToken(token);
            const newAccessToken = accessToken;
            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                path: '/api/v1/auth',
                maxAge: 7 * 24 * 60 * 60 * 1000,
            });
            logger.info('Success! New Tokens granted');
            res.status(200).json({ accessToken: newAccessToken });
        } catch (error) {
            next(error);
        };
    };

    //Extra functionality, commented for future
    // resetPassword = async (req, res, next) => {
    //     try {
    //         logger.info('Resetting password');
    //         const { token, currentPassword, newPassword, confirmPass } = req.body;
    //         await this.authService.resetPassword(token, currentPassword, newPassword, confirmPass);
    //         logger.info('Reset Password Successful');
    //         res.status(200).json({ message: 'Password Updated Successfully'});
    //     } catch (error) {
    //         next(error);
    //     };
    // };

    logOut = async (req, res, next) => {
        try {
            logger.info('Logging Out...')
            const refreshToken = req.cookies?.refreshToken;
            const logout = await this.authService.logOut(refreshToken);
            logger.info('Successfully logged out');
            res.clearCookie('refreshToken', { path: '/api/v1/auth' });
            res.status(200).json({ message: logout.message});
        } catch (error) {
            next(error);
        };
    };
};