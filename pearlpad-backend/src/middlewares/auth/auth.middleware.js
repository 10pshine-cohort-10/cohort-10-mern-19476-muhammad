import jwt from 'jsonwebtoken';

const readPublicKey= () => 
    process.env.JWT_PUBLIC_KEY.replace(/\\n/g, '\n');


export const authMiddleware = async (req, res, next) => {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) { 
            return res.status(401).json({ message: 'No Token provided'});
        }
        const token = authHeader.split(' ')[1];

        if(!token) {
            return await res.status(403).json({ message: 'No token was provided'});
        }
        try {
            const key = readPublicKey();
            const decoded = jwt.verify(token, key, {
                algorithms: ['RS256']
            });
            if(decoded.type !== 'access') {
                return await res.status(401).json({ message: 'Invalid Token'});
            }
            req.user = decoded;
            next();
        } catch (error) {
            return res.status(401).json( {message: 'Invalid or expired token!' });
        };
    };