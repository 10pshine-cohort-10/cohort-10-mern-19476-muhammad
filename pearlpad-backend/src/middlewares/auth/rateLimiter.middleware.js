import { rateLimit, ipKeyGenerator } from 'express-rate-limit';

export const loginRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => {
        const email = typeof req.body?.email === 'string' ? 
        req.body.email.trim().toLowerCase() : '';
        return `${ipKeyGenerator(req.ip)}:{${email}}`;
    },
    message: {
        success: false,
        message: 'Too many login attempts. Please try again after 15 minutes.',
    },
});