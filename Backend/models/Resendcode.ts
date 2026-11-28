import mongoose from 'mongoose';

interface resendType {
    email: string,
    code: string,
    expires: Date,
    lastResend: Date
}

const resendCodeSchema = new mongoose.Schema<resendType>({
    email: {
        type: String,
        required: true,
        unique: true
    },
    code: {
        type: String,
        required: true
    },
    expires: {
        type: Date,
        required: true
    },
    lastResend: {
        type: Date
    }
}, { timestamps: true })

export default mongoose.model('Resendcode', resendCodeSchema)