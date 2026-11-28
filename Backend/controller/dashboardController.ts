import type { Request, Response } from 'express'
import User from '../models/User.ts'
import Product from '../models/Product.ts'
import Order from '../models/Order.ts'
import Payment from '../models/Payment.ts'
import Review from '../models/Review.ts'

export const getDashboardStats = async (req: Request, res: Response) => { 
    try {
        const [
            totalUsers,
            totalProducts,
            lowStockProducts,
            totalOrders,
            pendingOrders,
            deliveredOrders,
            totalPayments,
            paidPayments,
            totalReviews,
            pendingReviews,
            revenueResult,
            recentOrders
        ] = await Promise.all([
            User.countDocuments(),
            Product.countDocuments(),
            Product.countDocuments({ stock: { $lte: 5 } }),
            Order.countDocuments(),
            Order.countDocuments({ status: 'pending' }),
            Order.countDocuments({ status: 'delivered' }),
            Payment.countDocuments(),
            Payment.countDocuments({ approved: false }),
            Review.countDocuments(),
            Review.countDocuments({ approved: false }),
            Payment.aggregate([
                { $match: { status: 'paid' } },
                { $group: {_id: null, totalRevenue: { $sum: '$amount' }}}
            ]),
            Order.find().sort({ createdAt: -1 }).populate('user', 'name email')
        ])
        
        const totalRevenue = revenueResult[0]?.totalRevenue ?? 0

        return res.status(200).json({
            success: true,
            dashboard: {
                totalUsers,
                totalProducts,
                lowStockProducts,
                totalOrders,
                pendingOrders,
                deliveredOrders,
                totalPayments,
                paidPayments,
                totalReviews,
                pendingReviews,
                totalRevenue,
                recentOrders
            }
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: 'Failed to load dashboard stats'
        })
    }
}