import express from 'express'
const router = express.Router()

import { createProduct, getAllProduct, getSingleProduct, updateProduct, deleteProduct } from '../controller/productController.js'
import authMiddleware from '../middleware/authMiddleware.js'
import adminMiddleware from '../middleware/adminMiddleware.js'
import { upload } from '../middleware/uploadMiddleware.js'


router.post('/create-product', authMiddleware, adminMiddleware, upload.array('image', 5), createProduct)
router.get('/', getAllProduct)
router.get('/:id', getSingleProduct)
router.patch('/:id', authMiddleware, adminMiddleware, upload.array('image', 5), updateProduct)
router.delete('/:id', authMiddleware, adminMiddleware, deleteProduct)

export default router