import Product from "../models/Product.ts";
import type { Request, Response } from 'express'
import cloudinary from "../config/cloudinary.ts";
import type { UploadApiErrorResponse, UploadApiResponse } from "cloudinary";
import type { SortOrder } from "mongoose";
import mongoose from 'mongoose'

//Create Products
export const createProduct = async (req: Request, res: Response) => {
    try {
        const { name, brand, price, size, description, stock, category } = req.body

        if (!name || !brand || !price || !description || !stock || !category) {
            return res.status(400).json({
                message: 'All field are required.'
            })
        }

        const files = req.files as Express.Multer.File[]
        
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                message: 'Upload atleast one image of the product.'
            })
        }

        const images = []

        for (const file of files) {
            const result = await new Promise<UploadApiResponse>((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    {
                        folder: 'Products'
                    },
                    (error: UploadApiErrorResponse | undefined, result?: UploadApiResponse) => {
                        if (error) {
                            reject(error)
                        } else {
                            resolve(result as UploadApiResponse)
                        }
                    }
                )
                uploadStream.end(file.buffer)
            })
            images.push({
                url: result.secure_url,
                public_id: result.public_id
            })
        }

        const product = await Product.create({
            name,
            brand,
            price,
            description,
            category,
            size,
            stock,
            image: images
        })

        return res.status(200).json({
            message: 'Product added successfully.',
            product
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Failed to add product.'
        })
    }
}

// Get all product
export const getAllProduct = async (req: Request, res: Response) => {
    try {
        const { search, category, minPrice, maxPrice, page = 1, limit = 10, sort } = req.query
        
        interface filterOptions {
            name?: {
                $regex: string,
                $options: string
            },
            brand?: {
                $regex: string,
                $options: string
            },
            category?: string,
            price?: {
                $gte?: number,
                $lte?: number
            }
            $or?: Array<{
                name?: {
                    $regex: string,
                    $options: string
                },
                brand?: {
                    $regex: string,
                    $options: string
                }
            }>
        }

        const filter: filterOptions = {}
        let sortOptions:{ price?: SortOrder, createdAt?: SortOrder } = { createdAt: -1 }
        
        switch (sort) {
            case 'priceAsc':
                sortOptions = { price: 1 }
                break
            case 'priceDsc':
                sortOptions = { price: -1 }
                break
            case 'Newest product': 
                sortOptions = { createdAt: -1 }
                break
            default: 
                sortOptions = { createdAt: -1 }
        }

        const pageNumber = Number(page)
        const limitNumber = Number(limit)

        const skip = (pageNumber - 1) * limitNumber
        
        if (search) {
            const safe = String(search).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
            filter.$or = [
                { name: { $regex: safe, $options: 'i'}},
                { brand: { $regex: safe, $options: 'i'}}
            ]
        }

        if (category) {
            filter.category = String(category)
        }

        if (minPrice || maxPrice) {
            filter.price = {}

            if (minPrice) {
                filter.price.$gte = Number(minPrice)
            }
            if (maxPrice) {
                filter.price.$lte = Number(maxPrice)
            }
        }

        const products = await Product.find(filter).sort(sortOptions).skip(skip).limit(limitNumber)

        const totalProducts = await Product.countDocuments(filter)
        const totalPage = Math.ceil(totalProducts / limitNumber)
        
        return res.status(200).json({
            message: 'All products fetched successfully.',
            products,
            pagination: {
                currentPage: pageNumber,
                limit: limitNumber,
                totalProducts,
                totalPage
            }
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Something went wrong'
        })
    }
}

// Get a single product 
export const getSingleProduct = async (req: Request, res: Response) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(String(id))) {
            return res.status(400).json({
                message: 'Invalid product ID'
            })
        }

        const singleProduct = await Product.findById(id)
        if (!singleProduct) {
            return res.status(404).json({
                message: 'Product not found.'
            })
        }

        const relatedProduct = await Product.find({
            category: singleProduct.category,
            _id: { $ne: singleProduct._id}
        }).limit(4)

        return res.status(200).json({
            message: 'Product fetched successfully.',
            singleProduct,
            relatedProduct
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Something went wrong, please try again'
        })
    }
}

// Update a product
export const updateProduct = async (req: Request, res: Response) => {
    try {
        const { id } = req.params

        const product = await Product.findById(id)
        if (!product) {
            return res.status(404).json({
                message: 'Product not found.'
            })
        }

        const { brand, name, price, description, size, stock, category } = req.body

        product.name = name ?? product.name
        product.brand = brand ?? product.brand
        product.price = price ?? product.price
        product.description = description ?? product.description
        product.stock = stock ?? product.stock
        product.size = size ?? product.size
        product.category = category ?? product.category

        const files = (req.files as Express.Multer.File[]) || []

        const keep: string[] | null = req.body.keepImages ? JSON.parse(req.body.keepImages) : null
        const keptImages = keep
            ? product.image.filter(img => keep.includes(img.public_id))
            : [...product.image]
        const removedImages = product.image.filter(img => !keptImages.includes(img))

        if (keptImages.length + files.length === 0) {
            return res.status(400).json({
                message: 'A product needs at least one image.'
            })
        }

        for (const img of removedImages) {
            await cloudinary.uploader.destroy(img.public_id)
        }
        product.image = keptImages

        for (const file of files) {
            const result = await new Promise<UploadApiResponse>((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    { folder: 'Products' },
                    (error: UploadApiErrorResponse | undefined, result?: UploadApiResponse) => {
                        if (error) {
                            reject(error)
                        } else {
                            resolve(result as UploadApiResponse)
                        }
                    }
                )
                uploadStream.end(file.buffer)
            })
            product.image.push({
                url: result.secure_url,
                public_id: result.public_id
            })
        }

        await product.save()

        return res.status(200).json({
            message: 'Product updated successfully.',
            product
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Failed to update product.'
        })
    }
}

// Delete product
export const deleteProduct = async (req: Request, res: Response) => {
    try {
        const { id } = req.params

        const delProduct = await Product.findById(id)

        if (!delProduct) {
            return res.status(404).json({
                message: 'Product not found.'
            })
        }

        for (const image of delProduct.image) {
            await cloudinary.uploader.destroy(image.public_id)
        }

        await delProduct.deleteOne()

        return res.status(200).json({
            message: 'Product deleted successfully.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Something went wrong.'
        })
    }
}