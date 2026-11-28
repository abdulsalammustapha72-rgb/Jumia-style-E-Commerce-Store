import express from "express"
const router = express.Router()
import { createEnquiry, getAllEnquiries, getSingleEnquiries, updateEnquiry, deleteEnquiry } from "../controller/enquiryController.ts"
import authMiddleware from "../middleware/authMiddleware.ts"
import adminMiddleware from "../middleware/adminMiddleware.ts"

router.post('/', authMiddleware, createEnquiry)
router.get('/', authMiddleware, adminMiddleware, getAllEnquiries)
router.get('/:id', authMiddleware, adminMiddleware, getSingleEnquiries)
router.patch('/:id/status', authMiddleware, adminMiddleware, updateEnquiry)
router.delete('/:id', authMiddleware, adminMiddleware, deleteEnquiry)

export default router