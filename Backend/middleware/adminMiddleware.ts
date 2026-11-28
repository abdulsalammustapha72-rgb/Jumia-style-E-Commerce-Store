import User from '../models/User.js'
import type { Request, Response, NextFunction} from 'express'

const adminMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) {
            return res.status(403).json({
                message: 'Unauthorized.'
            })
        }

        const user = await User.findById(req.user.id)
        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            })
        }
        if (user.role !== 'Admin') {
            return res.status(403).json({
                message: 'Unauthorized, Admin access only.'
            })
        }
        next()
    } catch (err) {
        console.log(err)
        return res.status(500).json({
            message: 'Server error'
        })
    }
}

export default adminMiddleware