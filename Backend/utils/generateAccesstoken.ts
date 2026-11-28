import jwt from 'jsonwebtoken'
import { Types } from 'mongoose'

interface User {
    _id: Types.ObjectId,
    email: string,
    role: string
}

const generateAccessToken = (user: User) => {
    return jwt.sign({
        id: user._id.toString(),
        email: user.email,
        role: user.role
    },
        process.env.ACCESS_TOKEN as string,
        {expiresIn: '1d'}
    )
}

export default generateAccessToken