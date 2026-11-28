import Payment from '../models/Payment.ts'
import Order from '../models/Order.ts'
import User from '../models/User.ts'
import Cart from '../models/Cart.ts'
import type { Request, Response } from 'express'
import axios from 'axios'
import crypto from 'crypto'

// Create payment
export const initializePayment = async (req: Request, res: Response) => {
    try {
        const UserId = req.user?.id
        if (!UserId) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }

        const { orderID } = req.body
        if (!orderID) {
            return res.status(400).json({
                message: 'Order ID is required.'
            })
        }

        const order = await Order.findOne({ _id: orderID, user: UserId })
        if (!order) {
            return res.status(404).json({
                message: 'Order not found.'
            })
        }

        if (order.paymentStatus === 'paid') {
            return res.status(400).json({
                message: 'Order has already been paid for.'
            })
        }

        const user = await User.findById( UserId )
        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            })
        }

        const reference: string = `PAY-${crypto.randomUUID()}`

        const payment = await Payment.create({
            user: UserId,
            order: order._id,
            amount: order.totalAmount,
            currency: 'NGN',
            status: 'pending',
            paymentMethod: 'Paystack',
            reference
        })

        const response = await axios.post('https://api.paystack.co/transaction/initialize',
            {
                email: user.email,
                amount: order.totalAmount * 100,
                currency: 'NGN',
                reference,
                callback_url: `${process.env.CLIENT_URL}/payment/verify`
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.PAYSTACK_TEST_SECRET_KEY}`,
                    'content-type': 'application/json'
                }
            }
        )

        return res.status(200).json({
            message: 'Payment initialized successfully.',
            paymentId: payment._id,
            authorization_url: response.data.data.authorization_url, 
            access_code: response.data.data.access_code,
            reference: response.data.data.reference 
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Failed to initialize payment.'
        })
    }
}

//Verify payment
export const verifyPayment = async (req: Request, res: Response) => {
    console.log('Incoming request body:', req.body)
    try {
        const UserId = req.user?.id
        if (!UserId) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }

        const { reference } = req.body
        if (!reference) {
            return res.status(400).json({
                message: 'Reference code is needed.'
            })
        }

        const payment = await Payment.findOne({ reference, user: UserId })
        console.log('Found payment in DB:', payment)
        if (!payment) {
            return res.status(404).json({
                message: 'Payment not found.'
            })
        }

        if (payment.status === 'paid') {
            return res.status(400).json({
                message: 'Payment has already been verified.',
                payment
            })
        }

        const response = await axios.get(`https://api.paystack.co/transaction/verify/${reference}`, 
            {
                headers: {
                    Authorization: `Bearer ${process.env.PAYSTACK_TEST_SECRET_KEY}`
                }
            }
        )

        const transaction = response.data.data

        if (transaction.status !== 'success') {
            payment.status = 'failed'
            await payment.save()

            return res.status(400).json({
                message: 'Payment was not successful',
                status: transaction.status
            })
        }

        if (transaction.reference !== payment.reference) {
            return res.status(400).json({
                message: 'Payment reference does not match.'
            })
        }

        if (transaction.currency !== payment.currency) {
            return res.status(400).json({
                message: 'Payment currency does not match.'
            })
        }

        if (transaction.amount !== payment.amount * 100) {
            return res.status(400).json({
                message: 'Payment currency does not match.'
            })
        }

        payment.status = 'paid'
        payment.transactionid = String(transaction.id)

        await payment.save()

        const order = await Order.findById(payment.order)

        if (!order) {
            return res.status(404).json({
                message: 'Order not found.'
            })
        }

        order.paymentStatus = 'paid'

        await order.save()

        await Cart.findOneAndUpdate(
            { user: UserId },
            { $set: { items: [] } }
        )
    
        return res.status(200).json({
        message: 'Payment verified successfully.',
        payment,
        order
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Failed to verify payment.'
        })
    }
}

//PayStack webhook
export const paystackWebhook = async (req: Request, res: Response) => {
    try {
        const signature = req.headers['x-paystack-signature']
        if (!signature) {
            return res.status(401).json({
                message: 'Missing Paystack signature'
            })
        }

        const hash = crypto.createHmac('sha512', process.env.PAYSTACK_TEST_SECRET_KEY as string).update(req.body).digest('hex')
        
        if (hash !== signature) {
            return res.status(401).json({ 
                message: 'Invalid Paystack signature.'
            })
        }

        const event = JSON.parse(req.body.toString())

        if (event.event !== 'charge.success') {
            return res.status(200).json({
                message: 'Event recieved.'
            })
        }

        const transaction = event.data

        const reference = transaction.reference

        const payment = await Payment.findOne({ reference })

        if (!payment) {
            console.log(`Payment not found for reference: ${reference}`)
            return res.status(200).json({
                message: 'Payment not found.'
            })
        }

        if (payment.status === 'paid') {
            const order = await Order.findById(payment.order)
            return res.status(200).json({
                message: 'Payment already verified.',
                payment,
                order
            })
        }

        if (transaction.amount !== payment.amount * 100) {
            console.log('Payment amount does not match')

            return res.status(400).json({
                message: 'Payment amount does not match.'
            })
        }

        if (transaction.currency !== payment.currency) {
            console.log('payment currecu does not match.')

            return res.status(400).json({
                message: 'Payment currency does not match'
            })
        }

        payment.status = 'paid'
        payment.transactionid = String(transaction.id)

        await payment.save()

        const order = await Order.findById(payment.order)
        if (!order) {
            return res.status(404).json({
                message: 'Order not found.'
            })
        }

        order.paymentStatus = 'paid'

        await order.save()

        await Cart.findOneAndUpdate({ user: payment.user }, { $set: { items: [] } })
        console.log(`Payment successful: ${reference}`)

        return res.status(200).json({
            message: 'Webhook processed sucessfully'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Webhook processing failed'
        })
    }
}

export const getAllPayment = async (req: Request, res: Response) => {
    try {
        const { status, page = 1, limit = 10 } = req.query
        
        const filter: Record<string, string> = {}
        if (status) filter.status = String(status)
        
        const pageNumber = Number(page)
        const limitNumber = Number(limit)

        const payments = await Payment.find(filter).populate('user', 'name, email').populate('order', 'totalAmount').sort({ createdAt: -1 }).skip((pageNumber - 1) * limitNumber).limit(limitNumber)
        
        const totalPayments = await Payment.countDocuments(filter)

        const paidResult = await Payment.aggregate([
            { $match: { status: 'paid' } },
            { $group: { _id: null, total: { $sum: '$amount' } }}
        ])

        return res.status(200).json({
            message: 'Payments fetched successfully.',
            payments,
            totalPaid: paidResult[0]?.total ?? 0,
            pagination: {
                currentPage: pageNumber,
                totalPage: Math.ceil(totalPayments / limitNumber),
                totalPayments
            }
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Unable to load payment records.'
        })
    }
}