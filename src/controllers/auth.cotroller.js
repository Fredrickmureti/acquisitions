import logger from "#config/logger.js"
import { createUser, authenticateUser } from "#services/auth.service.js";
import { cookies } from "#utils/cookies.js";
import { formatValidationError } from "#utils/format.js";
import { jwttoken } from "#utils/jwt.js";
import { signupSchema, loginSchema } from "#validations/auth.validation.js"


export const signup = async (req, res, next) => {
    try {
        const validationResult = signupSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({error: 'Validation failed', details: formatValidationError(validationResult.error)})
        }

        //extract the data if validation is successful
        const {name, email, password,role}  = validationResult.data;

        //AUTH SERVICE CALL TO CTEATE USER
        const user = await createUser({name, email, password, role});
        logger.info(`User ${email} registered successfully`);
        //update cookies or tokens here later
        cookies.set(res, 'user_email', jwttoken.sign({ email }), {httpOnly: true, maxAge: 24 * 60 * 60 * 1000}); // 1 day
        res.status(201).json({ 
            message: 'User registered successfully',
            user: {
                id: user.id, name: user.name, email: user.email, role: user.role
            }
        })
    } catch (e) {
        logger.error('Signup error',  e)
        if (e.message === 'User with this email already exists') {
            return res.status(409).json({error: 'Email already exist '})
        }
        next(e);
    }
}

export const signin = async (req, res, next) => {
    try {
        const validationResult = loginSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({error: 'Validation failed', details: formatValidationError(validationResult.error)})
        }

        // Extract the data if validation is successful
        const { email, password } = validationResult.data;

        // Authenticate user
        const user = await authenticateUser(email, password);
        logger.info(`User ${email} signed in successfully`);
        
        // Set JWT token in cookie
        cookies.set(res, 'user_email', jwttoken.sign({ email }), {httpOnly: true, maxAge: 24 * 60 * 60 * 1000}); // 1 day
        
        res.status(200).json({ 
            message: 'User signed in successfully',
            user: {
                id: user.id, 
                name: user.name, 
                email: user.email, 
                role: user.role
            }
        });
    } catch (e) {
        logger.error('Signin error', e);
        if (e.message === 'User not found') {
            return res.status(404).json({error: 'User not found'});
        }
        if (e.message === 'Invalid password') {
            return res.status(401).json({error: 'Invalid credentials'});
        }
        next(e);
    }
}

export const signout = async (req, res, next) => {
    try {
        // Clear the user_email cookie
        cookies.clear(res, 'user_email');
        
        logger.info('User signed out successfully');
        
        res.status(200).json({ 
            message: 'User signed out successfully'
        });
    } catch (e) {
        logger.error('Signout error', e);
        next(e);
    }
}
