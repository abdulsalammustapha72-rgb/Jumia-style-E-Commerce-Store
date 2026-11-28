import mongoose from "mongoose";

interface reviewType {
    user: mongoose.Types.ObjectId,
    product: mongoose.Types.ObjectId,
    name: string,
    email: string,
    rating: number,
    comment: string,
    approved: boolean
}

const reviewSchema = new mongoose.Schema<reviewType>({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    comment: {
        type: String,
        required: true,
        trim: true
    },
    approved: {
        type: Boolean,
        default: false
    }

}, { timestamps: true })

reviewSchema.index({ user: 1, product: 1 }, { unique: true})

export default mongoose.model<reviewType>('Review', reviewSchema)
