import aj from "#config/arcjet.js";
import logger from "#config/logger.js";
import { slidingWindow } from "@arcjet/node";


export const securityMiddleware = async (req, res, next) => {
    try {
        const role = req.use?.role || 'guest';
         
        let limit;
        let message;

        switch (role){
            case 'admin':
                limit = 20
                message = 'Admin request limit exceeded (20 per minute). Slow down!'
            break;
            case 'user':
                limit = 10;
                message = 'User request limit exceeded (10 per minute). Slow down!'
            break;
            case 'guest':
                limit = 5;
                message = 'Guest request limit exceeded (5 per minute). Slow down!'
            break;
        }

        const client = aj.withRule(slidingWindow({mode: 'LIVE', interval: '1m', max: limit, name: `${role}-rate-limit`,  message}));
        const decision = await client.protect(req);
        if (decision.isDenied() && decision.reason.isBot()){
            logger.warn(`Bot request blocked: ip: ${req.ip}, userAgent: ${req.get('User-Agent')} path: ${req.path} method: ${req.method}`);
            return res.status(403).json({error: 'Forbidden',  message: 'Automated request are not allowed'});
        }

        // shield 
        if (decision.isDenied() && decision.reason.isShield()){
            logger.warn(`Bot request blocked: ip: ${req.ip}, userAgent: ${req.get('User-Agent')} path: ${req.path} method: ${req.method}`);
            return res.status(403).json({error: 'Forbidden',  message: 'Automated request are not allowed'});
        }
        // rate limit
        if (decision.isDenied() && decision.reason.isRateLimit()){
            logger.warn(`Rate limit exceeded: ip: ${req.ip}, userAgent: ${req.get('User-Agent')} path: ${req.path} method: ${req.method}`);
            return res.status(429).json({error: 'Too Many Requests',  message: 'Rate limit exceeded. Slow down!'});
        }
        
        // If all checks pass, proceed to the next middleware
        next();
    } catch (e) {
        console.error('Arcjet middleware error:', e);
        res.status(500).json({error: 'Internal server error', message: 'something went wrong with security middleware'})
    }
}