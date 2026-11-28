import express from 'express';
const router = express.Router();

import { getDashboardStats } from '../controller/dashboardController.js'
import authMiddleware from '../middleware/authMiddleware.js'
import adminMiddleware from '../middleware/adminMiddleware.js'

router.get('/stats', authMiddleware, adminMiddleware, getDashboardStats)

export default router