import type {Response,Request } from 'express';
import { users, type NewUser } from '../db/schema.ts';
import { comparePasswords, hashPassword } from '../utils/password.ts';
import { db } from '../db/connection.ts';
import { generateToken } from '../utils/jwt.ts';
import { eq } from 'drizzle-orm';

export const register = async (req: Request<any,any,NewUser>, res: Response) => {
    
    try {

        const { email, username, password, lastName, firstName } = req.body;
        const hashedPassword = await hashPassword(password);

        const [user] = await db.insert(users).values({
            ...req.body,
            password: hashedPassword,
        })
        .returning({
                id: users.id,
                email: users.email,
                username: users.username,
                firstName: users.firstName,
                lastName: users.lastName,
                createdAt: users.createdAt
        });
        const token = await generateToken({
            id: user.id,
            email: user.email,
            username: user.username
        });

        console.log(token,'tk')
         res.status(201).json({
            message: 'User created successfully',
            user,
            token,
        });
        
    } catch (error) {
        console.error("Registration failed...", error);
        res.status(500).json({
            error,
            message:"Failed to create user"
        })
    }
    
}

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await db.query.users.findFirst({
            where: eq(users.email, email)
        });

        if (!user) {
            return res.status(401).json({
                message:"Invalid credentials"
            })
        }

        const isValid = await comparePasswords(password, user.password);
        if (!isValid) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }
        
        const token = await generateToken({
            id: user.id,
            email: user.email,
            username: user.username
        });

        return res.status(201).json({
            message: 'Login success',
            token,
            user: {
                 id: user.id,
                email: user.email,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                createdAt: user.createdAt
            }
        })
    } catch (error) {
        res.status(500).json({
            error,
            message:"Failed to login"
        })
    }
}