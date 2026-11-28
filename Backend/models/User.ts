import mongoose from "mongoose";

interface UserAddressProp{
    fullName: string,
    phone: string,
    country: string,
    state: string,
    city: string,
    street: string
}

interface userTypes {
    name: string,
    email: string,
    password: string,
    role: string,
    address?: UserAddressProp,
    verified: boolean,
    verificationCode: string,
    verificationCodeExpires: Date,
    resetCode: string | null,
    resetCodeExpires: Date | null,
    refreshToken: string | null,
    lastLogin: Date,
    lastChangePassword: Date
}

const userSchema = new mongoose.Schema<userTypes>({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['Admin', 'User'],
        default: 'User'
    },
    address: {
        type: String
    },
    verified: {
        type: Boolean,
        default: false
    },
    resetCode: {
        type: String,
        default: null
    },
    resetCodeExpires: {
        type: Date,
        default: null
    },
    refreshToken: {
        type: String,
        default: null
    },
    lastLogin: {
        type: Date
    },
    lastChangePassword: {
        type: Date
    }
}, { timestamps: true })

export default mongoose.model<userTypes>('User', userSchema )