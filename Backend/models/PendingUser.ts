import mongoose from "mongoose";

interface UserAddressProp{
    fullName: string,
    phone: string,
    street: string,
    country: string,
    state: string,
    city: string,
}

interface pendingUserType {
    name: string,
    email: string,
    password: string,
    address?: UserAddressProp
    code: string,
    expires: Date
}

const pendingUserSchema = new mongoose.Schema<pendingUserType>({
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
    address: {
        type: String
    },
    code: {
        type: String
    },
    expires: {
        type: Date
    }
}, { timestamps: true })

export default mongoose.model<pendingUserType>('PendingUser', pendingUserSchema)