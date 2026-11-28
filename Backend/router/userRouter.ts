import express from 'express'

const router = express.Router()

import { register, verifyEmail, resendCode, login, forgotPwd, resetPwd, resendResetPwd, refreshToken, logout, getUserProfile, updateUserProfilePassword, getAllUsers } from '../controller/authController.js'
import { rateLimiter } from '../middleware/rateLimiter.js'
import authMiddleware from '../middleware/authMiddleware.ts'
import adminMiddleware from '../middleware/adminMiddleware.ts'

router.post('/register', register)
router.post('/verify-email', verifyEmail)
router.post('/resend-code', resendCode)
router.post('/login', rateLimiter, login)
router.post('/forgot-password', forgotPwd)
router.post('/reset-password', resetPwd)
router.post('/resend-reset-password', resendResetPwd)
router.post('/refresh-token', refreshToken)
router.post('/logout', logout)
router.get('/profile', authMiddleware, getUserProfile)
router.put('/profile/password', authMiddleware, updateUserProfilePassword)
router.get('/admin/all', authMiddleware, adminMiddleware, getAllUsers)

export default router