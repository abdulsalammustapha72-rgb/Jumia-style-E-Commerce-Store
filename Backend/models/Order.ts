import mongoose from 'mongoose';

interface IOrderItem {
    product: mongoose.Types.ObjectId,
    quantity: number,
    price: number,
}

export interface IShippingAddress{
    fullName: string,
    phone: string,
    street: string,
    city: string,
    state: string,
    country: string
}

interface IOrder{
    user: mongoose.Types.ObjectId,
    items: IOrderItem[],
    totalAmount: number,
    status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled',
    paymentStatus: 'pending' | 'paid' | 'failed',
    shippingAddress: IShippingAddress,
    deliveredAt: Date
}

const orderSchema = new mongoose.Schema<IOrder>({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: [
        {
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product',
                required: true
            },
            quantity: {
                type: Number,
                required: true,
                min: 1,
            },
            price: {
                type: Number,
                required: true
            }
        }
    ],
    totalAmount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
        default: 'pending'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed'],
        default: 'pending'
    },
    shippingAddress: {
        fullName: {
            type: String,
            required: true,
            trim: true
        },
        phone: {
            type: String,
            required: true
        },
        street: {
            type: String,
            required: true,
            trim: true
        },
        city: {
            type: String,
            required: true
        },
        state: {
            type: String,
            required: true
        },
        country: {
            type: String,
            required: true
        }
    },
    deliveredAt: {
        type: Date
    }
}, { timestamps: true })

export default mongoose.model<IOrder>('Order', orderSchema);