
import db from '#config/database.js';
import logger from '#config/logger.js';
import bcrypt from 'bcrypt';
import { eq } from 'drizzle-orm';
import { users } from '#models/user.model.js';
export const  hashPaswword = async (password) => {
    try {
        return await bcrypt.hash(password, 10);
    } catch (e) {
        logger.error(`Error hashing the password: ${e}`);
        throw new Error('Errror hashing');
    }
}

// compare password
export const comparePassword = async (password, hashedPassword) => {
    try {
        return await bcrypt.compare(password, hashedPassword);
    } catch (e) {
        logger.error(`Error comparing password: ${e}`);
        throw new Error('Error comparing password');
    }
}

// create user
export const createUser = async ({name, email, password, role = 'user'}) => {
    try {
        // Check if the user exists in the database
        const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
        if (existingUser && existingUser.length > 0) throw new Error('User already exists');
        // Hash the password if the user is new
        const password_hash = await hashPaswword(password);

        // Insert the user into the database
        const [newUser] = await db
            .insert(users)
            .values({ name, email, password: password_hash, role })
            .returning({
                id: users.id,
                name: users.name,
                email: users.email,
                role: users.role
            });

        logger.info(`User ${email} created successfully`);
        return newUser;
    } catch (e) {
        logger.error('Error creating user', e);
        throw e;
    }
}

// authenticate user
export const authenticateUser = async (email, password) => {
    try {
        // Check if user exists in the database
        const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
        
        if (!user) {
            throw new Error('User not found');
        }

        // Validate password
        const isPasswordValid = await comparePassword(password, user.password);
        
        if (!isPasswordValid) {
            throw new Error('Invalid password');
        }

        logger.info(`User ${email} authenticated successfully`);
        
        // Return user without password
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };
    } catch (e) {
        logger.error('Error authenticating user', e);
        throw e;
    }
}
