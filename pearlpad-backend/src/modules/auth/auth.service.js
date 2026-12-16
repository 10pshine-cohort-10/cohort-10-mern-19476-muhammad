import { UserService } from '../users/user.service.js';
import { JWTService } from '../tokenization/jwt.service.js';
import { HashingService } from '../../common/hashing/hashing.service.js';
import jwt from 'jsonwebtoken';
import { assertValidPassword } from '../../common/errors/commonErrors.js';

export class AuthenticationService {
    constructor() {
        this.userService = new UserService();
        this.jwtService = new JWTService();
        this.hashingService = new HashingService();
    };

    async registerUser(data) {
        try {
            const register = await this.userService.createUser(data);
            return register;
        } catch (error) {
            throw error;
        };
    };

    async logIn(email, password) {
        try {
            const user = await this.userService.getByEmail(email);
            const isMatch = await this.hashingService.comparePlainPassword(password, user.password);
            assertValidPassword(isMatch)
            const { password: _, ...userWithoutPassword } = user;
            const accessToken = await this.jwtService.generateAccessToken(user.id, user.email);
            const refreshToken = await this.jwtService.generateRefreshToken(user.id, user.email);
            return {
                user: userWithoutPassword,
                accessToken,
                refreshToken
            };
        } catch (error) {
            throw error;
        };
    };

    async generateNewAccessToken(refreshToken) {
        try {
            return await this.jwtService.generateNewAccessToken(refreshToken);
        } catch (error) {
            throw error;
        };
    };

    //extra functionality, commented for future
    // async resetPassword(token, currentPassword, newPassword, confirmPass) {
    //     try {
    //         if (newPassword !== confirmPass) {
    //             throw new Error("Passwords don't match");
    //         }
    //         const key = this.jwtService.readPublicKey();
    //         const decoded = jwt.verify(token, key, {
    //             algorithms: ['RS256']
    //         });
    //         if(!decoded || decoded.type !== 'reset') {
    //             throw new Error('Invalid token');
    //         }
    //         return await this.userService.updatePassword(decoded.sub, currentPassword, newPassword);
    //     } catch (error) {
    //         throw error;
    //     };
    // };

    async logOut(token) {
        if (token && typeof token === 'string') {
            await this.jwtService.revokeRefreshToken(token);
        };
        return { message: 'Logged out successfully'};
    };
};