import express from 'express'
const router = express.Router()

import { addToWishlist, getWishlist, removeFromWishlist } from '../controller/wishlistController.ts'
import authMiddleware from '../middleware/authMiddleware.ts'

router.post('/', authMiddleware, addToWishlist)
router.get('/', authMiddleware, getWishlist)
router.delete('/:productID', authMiddleware, removeFromWishlist)

export default router