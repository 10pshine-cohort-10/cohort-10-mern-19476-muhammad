import jwt from 'jsonwebtoken';

const readPublicKey= () => 
    process.env.JWT_PUBLIC_KEY.replace(/\\n/g, '\n');


export const authMiddleware = async (req, res, next) => {
        const refreshToken = req.cookies?.refreshToken;

        if(!refreshToken) {
            return await res.status(403).json({ message: 'No refresh token was provided'});
        }
        try {
            const key = readPublicKey();
            const decoded = jwt.verify(refreshToken, key, {
                algorithms: ['RS256']
            });
            if(decoded.type !== 'refresh') {
                return await res.status(401).json({ message: 'Invalid Token'});
            }
            req.user = decoded;
            next();
        } catch (error) {
            return res.status(401).json( {message: 'Invalid or expired refresh token!' });
        };
    };