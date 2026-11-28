import Review from "../models/Review.ts";
import Order from "../models/Order.ts";
import Product from '../models/Product.ts'
import User from '../models/User.ts'
import type { Request, Response } from "express";
import mongoose from 'mongoose'
import { validateMsg } from "../utils/validMsg.ts";
const REVIEW_DELAY_DAYS = 2
const DAY = 24 * 60 * 60 * 1000

//check review eligibility
export const checkReviewEligibility = async (productID: string, userID: string) => {
        const existing = await Review.findOne({ userID, productID })
        if (existing) {
            return {
                canReview: false,
                reason: 'You have already review this product.'
            }
        }

        const orders = await Order.find({
            user: userID,
            'items.product': productID,
            status: 'delivered'
        })

        if (orders.length === 0) {
            const hasOrder = await Order.exists({
                user: userID,
                'items.product': productID,
                status: { $ne: 'cancelled'}
            })

            return {
                canReview: false,
                reason: hasOrder ? 'You can review this product after it has been delivered.' : 'Only customers who bought this product can review it.'
            }
        }

        const times: number[] = orders.map((time) => new Date(time.deliveredAt ?? (time as any).updateAt).getTime())
        const eligibleAt = new Date(Math.min(...times) + REVIEW_DELAY_DAYS * DAY)
        
        if (eligibleAt.getTime() > Date.now()) {
            return {
                canReview: false,
                reason: `You can review this product from ${eligibleAt.toDateString()}.`,
                eligibleAt
            }
        }
        return {canReview: true, reason: ''}
}

// eligible true or false
export const canReview = async (req: Request, res: Response) => {
    try {
        const userID = req.user?.id
        if (!userID) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }

        const { productID } = req.params
        if (!mongoose.Types.ObjectId.isValid(String(productID))) {
            return res.status(400).json({
                message: 'Invalid Product ID'
            })
        }

        const result = await checkReviewEligibility(userID, String(productID))

        return res.status(200).json(result)
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Something went wrong, Please try again.'
        })
    }
}


// Create a review 
export const createReview = async (req: Request, res: Response) => {
    try {
        const userID = req.user?.id
        if (!userID) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }

        const { product, rating, comment } = req.body

        if (!product || !rating || !comment) {
            return res.status(400).json({
                message: 'All fields are required.'
            })
        }

        if (!mongoose.Types.ObjectId.isValid(product)) {
            return res.status(400).json({
                message: 'Invalid product ID'
            })
        }

        if (!validateMsg(comment)) {
            return res.status(400).json({
                message: 'Comment must be between 10 and 1000 characters.'
            })
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({
                message: 'Rating must be between 1 and 5.'
            })
        }
        
        const existProduct = await Product.findById(product)
        if (!existProduct) {
            return res.status(404).json({
                message: 'Product not found.'
            })
        }

        const user = await User.findById(userID).select('name email')
        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            })
        }

        const eligibility = await checkReviewEligibility(userID, product)
        if (!eligibility.canReview) {
            return res.status(403).json({
                message: eligibility.reason
            })
        }

        const review = await Review.create({
            user: userID,
            product,
            name: user.name,
            email: user.email,
            comment,
            rating
        })

        return res.status(200).json({
            message: 'Review submitted successfully, waiting for approval.',
            review
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Something went wrong, Please try again.'
        })
    }
}

// Get reviews
export const getAllReview = async (req: Request, res: Response) => {
    try {
        const reviews = await Review.find().populate('product', 'name').sort({ createdAt: -1 })
        if (!reviews) {
            return res.status(400).json({
                message: 'No reviews found.'
            })
        }

        return res.status(200).json({
            message: 'Reviews fetched successfully.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Unable to get reviews, please try again.'
        })
    }
}

// Get Single Review
export const getSingleReview = async (req: Request, res: Response) => {
    try {
        const { reviewID } = req.params

        if (!mongoose.Types.ObjectId.isValid(String(reviewID))) {
            return res.status(400).json({
                message: 'Invalid ID'
            })
        }

        const singleReview = await Review.findById(reviewID).populate('product', 'name')
        if (!singleReview) {
            return res.status(404).json({
                message: 'Review not found.'
            })
        }

        return res.status(200).json({
            singleReview
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Failed to get reviews'
        })
    }
}

// Get Product review
export const getProductReview = async (req: Request, res: Response) => {
    try {
        const { productID } = req.params
        const productId = String(productID)

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                message: 'Invalid Product ID'
            })
        }

        const review = await Review.find({ product: new mongoose.Types.ObjectId(productId) , approved: true }).sort({ createdAt: -1 })

        return res.status(200).json({
            review
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Failed to load product reviews'
        })
    }
}

// Pending review
export const getPendingReview = async (req: Request, res: Response) => {
    try {
        const review = await Review.find({ approved: false }).populate('product', 'name').sort({ createdAt: -1 })
        
        return res.status(200).json({
            review
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Failed to load pending reviews'
        })
    }
}

// Approve reviews
export const approveReviews = async (req: Request, res: Response) => {
    try {
        const { reviewID } = req.params

        if (!mongoose.Types.ObjectId.isValid(String(reviewID))) {
            return res.status(400).json({
                message: 'Invalid Review ID'
            })
        }

        const review = await Review.findById({ reviewID })
        if (!review) {
            return res.status(404).json({
                message: 'Review not found.'
            })
        }

        if (review.approved) {
            return res.status(400).json({
                message: 'Review is already approved.'
            })
        }

        review.approved = true

        await review.save()

        return res.status(200).json({
            message: 'Review approved successfully.',
            review
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Failed to approve review.'
        })
    }
}

// Delete review 
export const delReview = async (req: Request, res: Response) => {
    try {
        const { reviewID } = req.params 

        if (!mongoose.Types.ObjectId.isValid(String(reviewID))) {
            return res.status(400).json({
                message: 'Invalid Review ID.'
            })
        }

        const review = await Review.findByIdAndDelete(reviewID)
        if (!review) {
            return res.status(404).json({
                message: 'Review not found.'
            })
        }

        return res.status(200).json({
            message: 'Review deleted successfully.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Failed to delete review.'
        })
    }
}