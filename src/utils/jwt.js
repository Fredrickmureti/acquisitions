 import jwt from 'jsonwebtoken';
 import logger from '#config/logger.js';

const JWT_SECRET =process.env.JWT_SECRET
const JWT_EXPIRES_IN = '1d';

export const jwttoken = {
    sign: (payload) => {
        try {
            return jwt.sign(payload, JWT_SECRET,  {expiresIn: JWT_EXPIRES_IN});
        } catch (e) {
            logger.error('Error signing JWT token' , e);
            throw new Error('Failed to sign JWT token'); //can pe passed to services like sentry
        }  
    },
    verify: (token) => {
        try {
            return jwt.verify(token, JWT_SECRET);
        } catch (e) {
            logger.error('Error verifying the JWT token',  e)
            throw new Error('Invalid JWT token'); //can be passed to services like sentry
        }
    }
}




