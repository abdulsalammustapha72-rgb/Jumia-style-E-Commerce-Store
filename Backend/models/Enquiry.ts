import mongoose from "mongoose";

interface enquiryType {
    name: string,
    email: string,
    message: string,
    status: 'pending' | 'contacted' | 'closed'
}

const enquirySchema = new mongoose.Schema<enquiryType>({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    message: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ['pending', 'contacted', 'closed'],
        default: 'pending'
    }
}, { timestamps: true })

export default mongoose.model<enquiryType>('Enquiry', enquirySchema)