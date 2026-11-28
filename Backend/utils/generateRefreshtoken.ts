import jwt, { type SignOptions } from 'jsonwebtoken';
import { Types } from 'mongoose'

interface User {
    _id: Types.ObjectId
    role: string 
}

export const generateRefreshToken = (user: User, expires: SignOptions['expiresIn']='7d') => {
    return jwt.sign(
        {
            id: user._id.toString(),
            role: user.role
        },
        process.env.REFRESH_TOKEN as string,
        {expiresIn: expires}
    )
}