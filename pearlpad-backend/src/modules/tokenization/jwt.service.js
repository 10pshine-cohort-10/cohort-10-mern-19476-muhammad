import jwt from 'jsonwebtoken';
import 'dotenv/config';
import { JWTRepository } from './jwt.repository.js';
import crypto from 'crypto';

const getRequiredEnv = (name) => {
    const value = process.env[name];
    if(!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    };
    return value;
};

const getPrivateKey = () => process.env.JWT_PRIVATE_KEY.replace(/\\n/g, '\n');
const getPublicKey = () => process.env.JWT_PUBLIC_KEY.replace(/\\n/g, '\n');

const hashToken = (rawToken) => {
    return crypto.createHash('sha256').update(rawToken).digest('hex');
};

const getExpiresAtDate = (token) => {
    const decoded = jwt.decode(token);
    return new Date(decoded.exp * 1000);
};

const createUnauthorizedError = (message) => {
    const err = new Error(message);
    err.statusCode = 401;
    return err;
};

export class JWTService {
    constructor() {
        this.jwtRepository = new JWTRepository();
    };

    readPrivateKey = () => getPrivateKey();
    readPublicKey = () => getPublicKey();

    async generateAccessToken(id, email) {
        try {
            const payload = {
                sub: id,
                email: email,
                type: 'access'
            };
            return jwt.sign(payload, getPrivateKey(), {
                algorithm: 'RS256',
                expiresIn: getRequiredEnv('JWT_ACCESS_EXPIRES_IN'),
            });
        } catch (error) {
            throw error;
        };
    };

    async verifyAccessToken(accessToken) {
        try {
            const payload = jwt.verify(accessToken, getPublicKey(), {
                algorithms: ['RS256'],
            });
            if(payload.type !== 'access') {
                throw createUnauthorizedError('Invalid token type');
            }
            return payload;
        } catch (error) {
            if (error.statusCode) throw error;
            throw createUnauthorizedError('Invalid or expired access token');
        };
    };

    async generateRefreshToken(id, email) {
        try {
            const payload = {
                sub: id,
                email: email,
                type: 'refresh',
                jti: crypto.randomUUID(),
            };
            const refreshToken =  jwt.sign(payload, getPrivateKey(), {
                algorithm: 'RS256',
                expiresIn: getRequiredEnv('JWT_REFRESH_EXPIRES_IN'),
            });
            await this.jwtRepository.storeToken(id, hashToken(refreshToken), 'refresh', getExpiresAtDate(refreshToken));
            return refreshToken;
        } catch (error) {
            throw error;
        };
    };

    async generateNewAccessToken(refreshToken) {
        let payload;
        try {
            payload = jwt.verify(refreshToken, getPublicKey(), {
                algorithms: ['RS256'],
            });
        } catch {
            throw createUnauthorizedError('Invalid or expired refresh token');
        };
        if (payload.type !== 'refresh') {
            throw createUnauthorizedError('Invalid token type');
        };
        const newAccessToken = await this.generateAccessToken(payload.sub, payload.email);
        const newRefreshToken = jwt.sign(
            {
                sub: payload.sub,
                email: payload.email,
                type: 'refresh',
                jti: crypto.randomUUID(),
            },
            getPrivateKey(),
            {
                algorithm: 'RS256',
                expiresIn: getRequiredEnv('JWT_REFRESH_EXPIRES_IN')
            }
        );

        const rotated = await this.jwtRepository.rotateRefreshToken({
            oldTokenHash: hashToken(refreshToken),
            userId: payload.sub,
            newTokenHash: hashToken(newRefreshToken),
            newExpiresAt: getExpiresAtDate(newRefreshToken),
        });

        if (!rotated) {
            throw createUnauthorizedError('Token expired or revoked');
        }

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        };
    };

    async generateResetToken(id, email) {
        try {
            const payload = {
                sub: id,
                email: email,
                type: 'reset',
                jti: crypto.randomUUID(),
            };
            const resetToken = jwt.sign(payload, getPrivateKey(), {
                algorithm: 'RS256',
                expiresIn: getRequiredEnv('JWT_RESET_EXPIRES_IN'),
            });
            await this.jwtRepository.storeToken(id, hashToken(resetToken), 'reset', getExpiresAtDate(resetToken));
            return resetToken;
        } catch (error) {
            throw error;
        };
    };

    async verifyAndConsumeResetToken(resetToken) {
        let payload;
        try {
            payload = jwt.verify(resetToken, getPublicKey(), {
                algorithms: ['RS256'],
            });
        } catch {
            throw createUnauthorizedError('Invalid or expired reset token')
        };
        if(payload.type !== 'reset') {
            throw createUnauthorizedError('Invalid token type');
        };

        const consumed = await this.jwtRepository.consumeToken(
            hashToken(resetToken),
            'reset'
        );
        if(!consumed) throw createUnauthorizedError('Reset token expired or already used');
        return payload;
    };

    async revokeRefreshToken(refreshToken) {
        await this.jwtRepository.consumeToken(hashToken(refreshToken), 'refresh');
    };

    async revokeAllRefreshTokens(userId) {
        await this.jwtRepository.revokeAllUserTokens(userId, 'refresh');
    };
};