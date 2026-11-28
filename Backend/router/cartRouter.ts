import express from 'express'
const router = express.Router()

import { addToCart, getCart, updateCart, delSingleItem, clearCart } from '../controller/cartController.js'
import authMiddleware from '../middleware/authMiddleware.js'

router.post('/add-to-cart', authMiddleware, addToCart)
router.get('/', authMiddleware, getCart)
router.put('/update-cart/:productID', authMiddleware, updateCart)
router.delete('/item/:productID', authMiddleware, delSingleItem)
router.delete('/', authMiddleware, clearCart)

export default router