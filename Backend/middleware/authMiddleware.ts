import jwt from 'jsonwebtoken'
import type { Response, NextFunction, Request } from 'express'

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader: string | undefined = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }
        const token: string | undefined = authHeader?.split(' ')[1]

        if (!token) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        } 

        interface jwtPayload {
            id: string,
            email: string,
            role: string
        }

        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN as string) as jwtPayload
        if (decoded) {
           req.user = decoded
        }
        
        next()

    } catch (err) {
        console.log(err)
        return res.status(500).json({
            message: 'Server error'
        })
    }
}

export default authMiddleware