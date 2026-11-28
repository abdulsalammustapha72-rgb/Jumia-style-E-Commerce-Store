import mongoose from 'mongoose';

interface paymentProps{
    user: mongoose.Types.ObjectId,
    order: mongoose.Types.ObjectId,
    amount: number,
    currency: string,
    status: 'pending' | 'paid' | 'failed',
    paymentMethod: string,
    reference: string,
    transactionid?: string
}

const paymentSchema = new mongoose.Schema<paymentProps>({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true 
    },
    amount: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        required: true,
        default: 'NGN'
    },
    status: {
        type: String,
        enum: ['pending', 'paid', 'failed'],
        default: 'pending'
    },
    paymentMethod: {
        type: String,
        required: true
    },
    reference: {
        type: String,
        required: true,
        unique: true
    },
    transactionid: {
        type: String
    }
}, { timestamps: true })

export default mongoose.model<paymentProps>('Payment', paymentSchema)