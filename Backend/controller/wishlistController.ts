import Wishlist from "../models/Wishlist.ts";
import Product from '../models/Product.ts'
import mongoose from 'mongoose'
import type { Request, Response } from 'express'


// Add to wishlist
export const addToWishlist = async (req: Request, res: Response) => {
    try {
        const { productID } = req.body
        const UserID = req.user?.id

        if (!UserID) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }

        if (!mongoose.Types.ObjectId.isValid(productID)) {
            return res.status(400).json({
                message: 'Invalid Product ID'
            })
        }

        const product = await Product.findById(productID)
        if (!product) {
            return res.status(404).json({
                message: 'Product not found.'
            })
        }

        const inWishlist = await Wishlist.findOne({ user: UserID, product: productID })
        if (inWishlist) {
            return res.status(400).json({
                message: 'Product already saved in your wishlist.'
            })
        }

        const wishlist = await Wishlist.create({
            user: UserID,
            product: productID
        })

        return res.status(200).json({
            message: 'Product has been added to your wishlist.',
            wishlist
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Failed to add to your wishlist, please try again.'
        })
    }
}

//Get all wishlist 
export const getWishlist = async (req: Request, res: Response) => {
    try {
        const UserID = req.user?.id
        if (!UserID) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }

        const wishlist = await Wishlist.find({ user: UserID}).populate('product').sort({ createdAt: -1 })
    
        return res.status(200).json({
            message: 'Wishlist fetched successfully.',
            wishlist
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Unable to load wishlist.'
        })
    }
}

// Delete wishlist 
export const removeFromWishlist = async (req: Request, res: Response) => {
    try {
        const UserID = req.user?.id
        if (!UserID) {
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

        const wishlist = await Wishlist.findOneAndDelete({
            user: new mongoose.Types.ObjectId(UserID),
            product: new mongoose.Types.ObjectId(String(productID))
        })
        if (!wishlist) {
            return res.status(404).json({
                message: 'Product not found in your wishlist.'
            })
        }

        return res.status(200).json({
            message: 'Product have been deleted from your wishlist successfully.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Unable to delete, Please try again.'
        })
    }
}