import express from 'express'
const router = express.Router()

import { canReview, createReview, getAllReview, getSingleReview, getPendingReview, getProductReview, approveReviews, delReview } from '../controller/reviewController.ts'
import authMiddleware from '../middleware/authMiddleware.ts'
import adminMiddleware from '../middleware/adminMiddleware.ts'

router.post('/', authMiddleware, createReview)
router.get('/can-review/:productID', authMiddleware, canReview)
router.get('/product/:productID', authMiddleware, getProductReview)
router.get('/', authMiddleware, adminMiddleware, getAllReview)
router.get('/:reviewID', authMiddleware, adminMiddleware, getSingleReview)
router.get('/pending', authMiddleware, adminMiddleware, getPendingReview)
router.patch('/:reviewID/approve', authMiddleware, adminMiddleware, approveReviews)
router.delete('/:reviewID', authMiddleware, adminMiddleware, delReview)

export default router