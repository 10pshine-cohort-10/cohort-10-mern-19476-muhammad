export const validateRefreshTokenRequest = (req, res, next) => {
    const token = req.cookies?.refreshToken;
    if(!token || typeof token !== 'string' || token.trim().length === 0) {
        return res.status(401).json({ success: false, message: 'No refresh token was provided' });
    }
    next();
};