import express from 'express'
const router = express.Router()

import { initializePayment, verifyPayment, getAllPayment } from '../controller/paymentController.ts'
import authMiddleware from '../middleware/authMiddleware.ts'
import adminMiddleware from '../middleware/adminMiddleware.ts'

router.post('/initialize-payment', authMiddleware, initializePayment)
router.post('/verify-payment', authMiddleware, verifyPayment)
router.get('/admin/all', authMiddleware, adminMiddleware, getAllPayment)

export default router 