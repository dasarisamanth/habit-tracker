import bcrypt from 'bcrypt';
import { env } from "../../env.ts";

export const hashPassword = async (password: string) => {
    return await bcrypt.hash(password, env.BYCRPT_ROUNDS);
};

export const comparePasswords = async (password: string,hashedPassword:string) => {
    return await bcrypt.compare(password, hashedPassword);
}