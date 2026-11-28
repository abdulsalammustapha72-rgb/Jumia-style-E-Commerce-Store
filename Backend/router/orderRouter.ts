import express from 'express'
const router = express.Router()

import { createOrder, shippingAddress, getOrders, getAllOrders, updateOrderStatus, getSingleOrder, delOrder } from '../controller/orderController.js'
import authMiddleware from '../middleware/authMiddleware.js'
import adminMiddleware from '../middleware/adminMiddleware.ts'

router.post('/create-order', authMiddleware, createOrder)
router.get('/', authMiddleware, getOrders) 
router.get('/admin/all', authMiddleware, adminMiddleware, getAllOrders)
router.patch('/admin/:id/status', authMiddleware, adminMiddleware, updateOrderStatus)
router.patch('/:id/address', authMiddleware, shippingAddress)
router.get('/:id', authMiddleware, getSingleOrder)
router.delete('/:id', authMiddleware, delOrder)

export default router