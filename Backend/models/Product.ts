import mongoose from 'mongoose';

interface productType {
    name: string,
    brand: string,
    price: number,
    description: string,
    size?: string,
    stock: number,
    category: string,
    image: {
        url: string,
        public_id: string
    }[]
}

export const productSchema = new mongoose.Schema<productType>({
    name: {
        type: String,
        required: true
    },
    brand: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    size: {
        type: String,
        required: false,
        default: ''
    },
    stock: {
        type: Number,
        required: true,
        default: 0
    },
    category: {
        type: String,
        required: true,
        trim: true
    },
    image: [
        {
            url: {
                type: String,
                required: true
            },
            public_id: {
                type: String,
                required: true
            }
        }
    ]
}, { timestamps: true })

export default mongoose.model<productType>('Product', productSchema)