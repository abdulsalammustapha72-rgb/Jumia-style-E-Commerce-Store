import mongoose from 'mongoose';

interface ICartItemTypes{
    product: mongoose.Types.ObjectId,
    quantity: number,
    price: number
}

interface ICart{
    user: mongoose.Types.ObjectId,
    items: ICartItemTypes[]
}

const cartSchema = new mongoose.Schema<ICart>({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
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
                default: 1
            },
            price: {
                type: Number,
                required: true
            }
        }
    ]
}, { timestamps: true })

export default mongoose.model<ICart>('Cart', cartSchema)