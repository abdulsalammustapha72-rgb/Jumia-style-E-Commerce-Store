import Cart from "../models/Cart.ts";
import Product from "../models/Product.ts";
import type { Request, Response } from 'express'
import mongoose from "mongoose";

// Add to cart
export const addToCart = async (req: Request, res: Response) => {
    try {
        const { productID, quantity } = req.body

        if (!productID || !quantity) {
            return res.status(400).json({
                message: 'Product and quantity are need.'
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

        const UserId: string | undefined = req.user?.id 

        if (!UserId) {
            return res.status(401).json({
                message: 'Unauthorized.'
            })
        }

        let cart = await Cart.findOne({
            user: UserId as string
        })

        const price = product.price

        const qty = Number(quantity)
        if (!Number.isInteger(qty) || qty < 1) {
            return res.status(400).json({
                message: 'Quantity must be a positive whole number.'
            })
        } 
        if (qty > product.stock) {
            return res.status(400).json({
                message: 'Not enough stock.'
            })
        }
        // if user doesnt have any active cart we create one for them
        if (!cart) {
            cart = await Cart.create({
                user: UserId,
                items: [
                    {
                        product: productID,
                        quantity,
                        price
                    }
                ]
            })
            return res.status(200).json({
                message: 'Product added to cart.',
                cart
            })
        }

        const existingItem = cart.items.find((item) => item.product.toString() === productID) 
        if (existingItem) {
            if (existingItem.quantity + qty > product.stock) {
                return res.status(400).json({
                    message: 'Not enough stock.'
                })
            }
            existingItem.quantity += qty
        } else {
            cart.items.push({
                product: productID,
                quantity,
                price
            })
        }

        await cart.save()

        return res.status(200).json({
            message: 'Product added to cart.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Something went wrong, Product could not be added to cart '
        })
    }
}

// Get cart
export const getCart = async (req: Request, res: Response) => {
    try {
        const UserId = req.user?.id

        if (!UserId) {
            return res.status(401).json({
                message: 'Unauthorized.'
            })
        }

        const cart = await Cart.findOne({ user: UserId }).populate('items.product')

        if (!cart) {
            return res.status(200).json({
                message: 'Cart is empty.',
                items: []
            })
        }

        return res.status(200).json({
            message: 'Cart fetched successfully.',
            cart
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Something went wrong, unable to get cart items. '
        })
    }
}

// Update cart
export const updateCart = async (req: Request, res: Response) => {
    try {
        const UserId = req.user?.id

        if (!UserId) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }

        const { productID } = req.params
        const { quantity } = req.body

        if (!quantity || quantity < 1) {
            return res.status(400).json({
                message: 'Quantity must be atleast 1'
            })
        }

        const product = await Product.findById(productID)

        console.log('Requested quantity:', quantity)
        console.log('Product stock:', product?.stock)
        console.log('Product from DB:', product)
        if (!product || quantity > product.stock) {
            return res.status(400).json({
                message: 'Not enough stock.'
            })
        }
        
        const cart = await Cart.findOne({ user: UserId })

        if (!cart) {
            return res.status(404).json({
                message: 'Cart not found.'
            })
        }

        const existingItem = cart.items.find((item) => item.product.toString() === productID)
        if (!existingItem) {
            return res.status(404).json({
                message: 'Product is not in your cart.'
            })
        }

        existingItem.quantity = quantity

        await cart.save()

        return res.status(200).json({
            message: 'Item has been updated successfully.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Something went wrong, unable to update cart items. '
        })
    }
}

// Delete single item
export const delSingleItem = async (req: Request, res: Response) => {
    try {
        const UserId = req.user?.id

        if (!UserId) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }

        const cart = await Cart.findOne({ user: UserId })

        if (!cart) {
            return res.status(404).json({
                message: 'Cart not found.'
            })
        }

        const { productID } = req.params

        const existingItem = cart.items.some((item) => item.product.toString() === productID)
        if (!existingItem) {
            return res.status(404).json({
                message: 'Product is not in your cart.'
            })
        }

        cart.items = cart.items.filter((item) => item.product.toString() !== productID)

        await cart.save()

        return res.status(200).json({
            message: 'Item deleted successfully.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Something went wrong, unable to update cart items. '
        })
    }
}

// Clear cart
export const clearCart = async (req: Request, res: Response) => {
    try {
        const UserID = req.user?.id
        if (!UserID) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }

        const cart = await Cart.findOne({ UserID })
        if (!cart) {
            return res.status(400).json({
                message: 'Cart not found.'
            })
        }

        cart.set('items', [])

        await cart.save()

        return res.status(200).json({
            message: 'Cart cleared successfully.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Something went wrong, unable to clear cart.'
        })
    }
}