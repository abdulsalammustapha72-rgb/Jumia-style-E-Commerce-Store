import Order from "../models/Order.ts"
import Cart from "../models/Cart.ts"
import User from "../models/User.ts"
import type { IShippingAddress } from "../models/Order.ts"
import type { Request, Response } from "express"
import Product from "../models/Product.ts"
import mongoose from 'mongoose'
const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

//Create order
export const createOrder = async (req: Request, res: Response) => {
    try {
        const UserId = req.user?.id

        if (!UserId) {
            return res.status(403).json({
                message: 'Unauthorized!'
            })
        }

        const cart = await Cart.findOne({ user: UserId }).populate('items.product')
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                message: 'Your cart is empty.'
            })
        }

        const orderItem = cart.items.map((item) => ({
            product: item.product._id,
            quantity: item.quantity,
            price: item.price
        }))

        const totalAmount = orderItem.reduce((total, item) => total + item.quantity * item.price, 0)

        const user = await User.findById(UserId)

        const shippingAddress = req.body.shippingAddress ?? user?.address

        const required: string[] = ['fullName', 'phone', 'country', 'state', 'city', 'street']
        if (!shippingAddress || required.some((f) => !shippingAddress[f])) {
            return res.status(400).json({
                code: 'ADDRESS_REQUIRED',
                message: 'Complete shipping address is required.'
            })
        }

        const reduced: { productID: string, quantity: number }[] = []

        for (const item of cart.items) {
            const product = item.product as any

            const updated = await Product.findOneAndUpdate(
                { _id: product._id, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity } },
                { new: true }
            )

            if (!updated) {
                for (const done of reduced) {
                    await Product.updateOne(
                        { _id: done.productID },
                        { $inc: { stock: done.quantity } }
                    )
                }

                return res.status(400).json({
                    message: `Not enough stock for ${product.name}`
                })
            }
            reduced.push({
                productID: product._id,
                quantity: item.quantity
            })
        }

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                message: 'You can not place an empty order.'
            })
        }

        const order = await Order.create({
            user: UserId,
            items: orderItem,
            totalAmount,
            status: 'pending',
            paymentStatus: 'pending',
            shippingAddress: {
                fullName: shippingAddress.fullName,
                phone: shippingAddress.phone,
                country: shippingAddress.country,
                state: shippingAddress.state,
                city: shippingAddress.city,
                street: shippingAddress.street
            }
        })

        await Cart.findOneAndUpdate(
            { user: UserId },
            { $set: { items: [] }}
        )

        return res.status(200).json({
            message: 'Order created successfully.',
            order
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Failed to create order, please try again'
        })
    }
}

// Update shipping address
export const shippingAddress = async (req: Request, res: Response) => {
    try {
        const UserId = req.user?.id
        if (!UserId) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }

        const { id } = req.params
        const { shippingAddress } = req.body

        if (!shippingAddress || typeof shippingAddress !== 'object') {
            return res.status(400).json({
                message: 'Shipping address is required.'
            })
        }

        const order = await Order.findOne({ _id: id, user: UserId })

        if (!order) {
            return res.status(404).json({
                message: 'Order not found.'
            })
        }

        if (!['pending', 'processing'].includes(order.status)) {
            return res.status(400).json({
                message: 'Address can no longer be changed.'
            })
        }

        const requiredField: (keyof IShippingAddress)[] = [
            'fullName',
            'phone',
            'country',
            'state',
            'city',
            'street'
        ]

        for (const field of requiredField) {
            if (shippingAddress[field] !== undefined) {
                order.shippingAddress[field] = shippingAddress[field]
            }
        }

        await order.save()

        return res.status(200).json({
            message: 'Shipping address updated successfully.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            'message': 'Unable to update address, please try again.'
        })
    }
}

//Get Orders
export const getOrders = async (req: Request, res: Response) => {
    try {
        const UserId = req.user?.id
        if (!UserId) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }

        const orders = await Order.find({ user: UserId }).populate('items.product', 'name image price description').sort({ createdAt: -1 })
        
        if (!orders) {
            return res.status(404).json({
                message: 'Order not found.'
            })
        }

        return res.status(200).json({
            message: 'Orders fetch successfully.',
            orders
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Unable to get orders.'
        })
    }
}

// Get a single order
export const getSingleOrder = async (req: Request, res: Response) => {
    try {
        const UserId = req.user?.id
        if (!UserId) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }

        const { id } = req.params
        
        const order = await Order.findOne({ _id: id, user: UserId }).populate('items.product', 'name brand image price description')

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            })
        }

        return res.status(200).json({
            message: 'Order fetched successfully',
            order
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Unable to load order'
        })
    }
}

//Admin get orders
export const getAllOrders = async (req: Request, res: Response) => {
    try {
        const { status, paymentStatus, page = 1, limit = 10 } = req.query
        
        const filter: Record<string, string> = {}
        if (status) filter.status = String(status)
        if (paymentStatus) filter.paymentStatus = String(paymentStatus)
        
        const pageNumber = Number(page)
        const limitNumber = Number(limit)

        const orders = await Order.find(filter)
            .populate('user', 'name email')
            .populate('items.product', 'name image')
            .sort({ createdAt: -1 })
            .skip((pageNumber - 1) * limitNumber)
            .limit(limitNumber)
        
        const totalOrders = await Order.countDocuments(filter)

        return res.status(200).json({
            message: 'Order fetched successfully.',
            orders,
            pagination: {
                currentPage: pageNumber,
                totalPage: Math.ceil(totalOrders / limitNumber),
                totalOrders
            }
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Unable to load orders.'
        })
    }
}

// Update order Status
export const updateOrderStatus = async (req: Request, res: Response) => {
    try {
        const { id } = req.params
        const { status } = req.body

        if (!mongoose.Types.ObjectId.isValid(String(id))) {
            return res.status(400).json({
                message: 'Invalid Order ID.'
            })
        }

        if (!ORDER_STATUSES.includes(status)) {
            return res.status(400).json({
                message: 'Invalid status'
            })
        }

        const order = await Order.findById(id)
        if (!order) {
            return res.status(404).json({
                message: 'Order not found.'
            })
        }

        if (order.status === 'cancelled' || order.status === 'delivered') {
            return res.status(400).json({
                message: `A ${order.status} order can no longer be changed`
            })
        }

        if (['shipped', 'delivered'].includes(status) && order.paymentStatus !== 'paid') {
            return res.status(400).json({
                message: 'This order has not been paid for yet.'
            })
        }

        if (status === 'cancelled') {
            for (const item of order.items) {
                await Product.updateOne(
                    { _id: item.product },
                    {$inc: {stock: item.quantity}}
                )
            }
        }

        if (status === 'delivered') {
            order.deliveredAt = new Date()
        }

        order.status = status
        await order.save()

        return res.status(200).json({
            message: `Order marked as ${status}`
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Unable to update order.'
        })
    }
}
    
// Delete an order 
export const delOrder = async (req: Request, res: Response) => {
    try {
        const UserId = req.user?.id
        if (!UserId) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }

        const { id } = req.params

        const order = await Order.findOne({ _id: id, user: UserId })
        if (!order) {
            return res.status(404).json({
                message: 'Order not found.'
            })
        }

        if (!['pending', 'processing'].includes(order.status)) {
            return res.status(400).json({
                message: 'Order can no longer be deleted.'
            })
        }

        await Order.findOneAndDelete({ _id: id, user: UserId })

        return res.status(200).json({
            message: 'Order has been deleted successfully.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Unable to delete order, please try again'
        })
    }
}