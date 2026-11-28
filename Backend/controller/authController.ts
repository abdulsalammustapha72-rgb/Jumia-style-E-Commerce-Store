import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { generateCode } from '../utils/generateCode.js'
import generateAccessToken from '../utils/generateAccesstoken.js'
import { generateRefreshToken } from '../utils/generateRefreshtoken.js'
import { validate } from '../utils/validEmail.js'
import { validateName } from '../utils/validName.js'
import { validatePwd } from '../utils/validPwd.js'
import { resend } from '../config/resend.js'
import ResendCode from '../models/Resendcode.js'
import User from '../models/User.js'
import PendingUser from '../models/PendingUser.js'
const SALT_COUNT = 12
import type { Request, Response } from 'express'

// Register

export const register = async (req: Request, res: Response) => {
    try {
        const { name, email, password, address } = req.body

        if (address) {
            const { fullName, phone, country, state, city, street } = address
            if (!fullName || !phone || !country || !state || !city || !street) {
                return res.status(400).json({
                    message:  'Address is incomplete.'
                })
            }
        }

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'All fields are required.'
            })
            
        }

        if (!validateName(name)) {
            return res.status(400).json({
                message: 'Please enter a valid name.'
            })
            
        }

        if (!validate(email)) {
            return res.status(400).json({
                message: 'Please enter a valid email'
            })
            
        }

        if (!validatePwd(password)) {
            return res.status(400).json({
                message: 'Password must be atleast 8 characters and contain uppercase, lowercase, number and special character.'
            })
        }
        
        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return res.status(400).json({
                message: 'User already exists.'
            })
            
        }

        // to avoid storing already verified users
        const existingPendingUser = await PendingUser.findOne({ email })
        if (existingPendingUser) {
            await PendingUser.deleteOne({ email })
        }

        const hashedpwd: string = await bcrypt.hash(password, SALT_COUNT)

        const code: string = generateCode()

        const { error } = await resend.emails.send({
            from: 'E-commerce website <onboarding@resend.dev>',
            to: email,
            subject: 'Verify your account',
            html: `
                <h1>Email verification</h1>
                <p>Your verification code is:</p>
                <h2>${code}</h2>
                <p>Expires in 10 minutes</p>
            `
        })
        if (error) {
            throw new Error(error.message)
        }

        await PendingUser.create({
            name,
            email,
            password: hashedpwd,
            code,
            ...(address && { address }),
            expires: new Date(Date.now() + 10 * 60 * 1000)
        })

        return res.status(200).json({
            message: 'Registration successful, verification code sent to your email.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Registration unsuccessful, please try again.' as string
        })
        
    }
}

// verification

export const verifyEmail = async (req: Request, res: Response) => {
    try {
        const { email, code } = req.body

        const pendingUser = await PendingUser.findOne({ email })
        if (!pendingUser) {
            return res.status(404).json({
                message: 'Email not found.'
            })
        }

        if (pendingUser.expires < new Date()) {
            return res.status(403).json({
                message: 'Code has expired.'
            })
        }

        if (pendingUser.code !== code) {
            return res.status(401).json({
                message: 'Invalid code.'
            })
        }

        const user = await User.create({
            name: pendingUser.name,
            email: pendingUser.email,
            password: pendingUser.password,
            ...(pendingUser.address && { address: pendingUser.address }),
            verified: true
        })

        await pendingUser.deleteOne({ email })

        const token: string = generateAccessToken(user)

        return res.status(200).json({
            message: 'Email has been verified successfully.',
            token
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Unable to verify email, Please try again.' as string
        })
    }
}

// Resend code 

export const resendCode = async (req: Request, res: Response) => {
    try {
        const { email } = req.body

        const pendingUser = await PendingUser.findOne({ email })
        if (!pendingUser) {
            return res.status(404).json({
                message: 'No pending email.'
            })
             
        }

        const resendRecord = await ResendCode.findOne({ email })
        const now = Date.now()

        if (resendRecord?.lastResend) {
            const lastRecord: number = new Date(resendRecord.lastResend).getTime()
            if (now - lastRecord < 60 * 1000) {
                return res.status(429).json({
                    message: 'You can only resend the code once per minute.'
                })
            }
        }
        
        const code: string = generateCode()

        const expires: Date = new Date(now + 10 * 60 * 1000)

        await ResendCode.findByIdAndUpdate(
            { email },
            {
                code: code,
                expires: expires
            },
            { upsert: true, new: true }
        )

        pendingUser.code = code
        pendingUser.expires = expires

        await pendingUser.save()

        const { error } = await resend.emails.send({
            from: 'E-commerce website <onboarding@resend.dev>',
            to: email,
            subject: 'New verification Code',
            html: `
                <h1>Email verification</h1>
                <p>Your new verification code is:</p>
                <h2>${code}</h2>
                <p>Expires in 10 minutes</p>
            `
        })
        if (error) {
            throw new Error(error.message)
        }

        return res.status(200).json({
            message: 'New verification code sent successfully.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Unable to send code, please try again.' as string
        })
    }
}

// Login

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password, rememberMe } = req.body

        if (!email || !password) {
            return res.status(400).json({
                message: 'All fields are required.'
            })  
        }

        const existingUser = await User.findOne({ email })
        if (!existingUser) {
            return res.status(404).json({
                message: 'User not found.'
            })
        }

        const isMatch: boolean = await bcrypt.compare(password, existingUser.password)
        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid login credentials.'
            })
        }

        const expires: "7d" | "1d" = rememberMe ? '7d' : '1d'

        const accessToken: string = generateAccessToken(existingUser)
        const refreshToken: string = generateRefreshToken(existingUser, expires)

        existingUser.refreshToken = refreshToken 
        existingUser.lastLogin = new Date()

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge:(rememberMe ? 7 : 1) * 24 * 60 * 60 * 1000
        })

        return res.status(200).json({
            message: 'Login successful.',
            accessToken,
            user: {_id: existingUser._id, name: existingUser.name, email: existingUser.email, role: existingUser.role}
        })
    } catch (error) {
        console.log('lOGIN ERROR: ', error)
        return res.status(500).json({
            message: 'Something went wrong, please try again.' as string
        })
    }
}

// Forgot password 
export const forgotPwd = async (req: Request, res: Response) => {
    try {
        const { email } = req.body

        const getUser = await User.findOne({ email })
        if (!getUser) {
            return res.status(404).json({
                message: 'User not found.'
            })
        }

        const code: string = generateCode()
        
        getUser.resetCode = code as string
        getUser.resetCodeExpires = new Date(Date.now() + 10 * 60 * 1000) as Date
        
        getUser.save()

        const { error } = await resend.emails.send({
            from: 'E-commerce website <onboarding@resend.dev>',
            to: email,
            subject: 'Password reset code',
            html: `
                <h1>Email verification</h1>
                <p>Your password reset code is:</p>
                <h2>${code}</h2>
                <p>Expires in 10 minutes</p>
            `
        })
        if (error) {
            throw new Error(error.message)
        }

        return res.status(200).json({
            message: 'Password reset code sent.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Server error'
        })
    }
}

export const resetPwd = async (req: Request, res: Response) => {
    try {
        const { email, code, newPassword } = req.body

        const user = await User.findOne({ email })
        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            })
        }

        if (!user.resetCode || user.resetCode !== code) {
            return res.status(400).json({
                message: 'Invalid code.'
            })
        }

        if (!user.resetCodeExpires || user.resetCodeExpires < new Date()) {
            return res.status(400).json({
                message: 'Code has expired.'
            })
        }

        if (!validatePwd(newPassword)) {
            return res.status(400).json({
                message: 'Password must be atleast 8 characters and contain uppercase, lowercase, number and special character.'
            })
        }

        const isSamePassword = await bcrypt.compare(newPassword, user.password)
        if (isSamePassword) { 
            return res.status(401).json({
                message: 'New password cannot be the same as the old password.'
            })
        }

        const hashedPwd = await bcrypt.hash(newPassword, SALT_COUNT)

        user.password = hashedPwd
        user.resetCode = null
        user.resetCodeExpires = null

        await user.save()

        return res.status(200).json({
            message: 'Password changed successfully.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Failed! Please try again.'
        })
    }
}

// Resend reset code
export const resendResetPwd = async (req: Request, res: Response) => {
    try {
        const { email } = req.body

        const user = await User.findOne({ email })
        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            })
        }

        const code: string = generateCode()
        
        user.resetCode = code as string
        user.resetCodeExpires = new Date(Date.now() + 10 * 60 * 1000) as Date
        
        user.save()

        const { error } = await resend.emails.send({
            from: 'E-commerce website <onboarding@resend.dev>',
            to: email,
            subject: 'Password reset code',
            html: `
                <h1>Email verification</h1>
                <p>Your new password reset code is:</p>
                <h2>${code}</h2>
                <p>Expires in 10 minutes</p>
            `
        })
        if (error) {
            throw new Error(error.message)
        }

        return res.status(200).json({
            message: 'New code sent to your email.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Failed to send new reset code, please try again.'
        })
        
    }
}

// refreshToken 
export const refreshToken = async (req: Request, res: Response) => {
    try {
        const token = req.cookies.refreshToken

        if (!token) {
            return res.status(404).json({
                message: 'Refresh token missing.'
            })
        }

        interface decodedToken{
            id: string,
            role: string
        }

        const decoded: decodedToken = jwt.verify(token, process.env.REFRESH_TOKEN as string) as decodedToken

        const user = await User.findById(decoded.id)
        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            })
        }

        const accessToken: string = generateAccessToken(user)

        res.json({ accessToken })
    } catch (error) {
        console.log(error)
        return res.status(401).json({
            message: 'Invalid or expired token'
        })
    }
}

// Logout 
export const logout = async (req: Request, res: Response) => {
    try {
        const token = req.cookies.refreshToken

        if (token) {
            const user = await User.findOne({ refreshToken: token })

            if (user) {
                user.refreshToken = null
                await user.save()
            }
        }

        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: false,
            sameSite: 'lax'
        })

        return res.status(200).json({
            message: 'Logged out successfully.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Unable to logout.Something went wrong, please try again.'
        })
    }
}

export const getUserProfile = async (req: Request, res: Response) => {
    try {
        const UserID = req.user?.id
        if (!UserID) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }

        const user = await User.findById(UserID).select('name email address role')
        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            })
        }

        return res.status(200).json({
            name: user.name,
            email: user.email,
            role: user.role,
            address: user.address || ''
        })
        
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Unable to get profile, Please try again.'
        })
    }
}

export const updateUserProfilePassword = async (req: Request, res: Response) => {
    try {
        const UserID = req.user?.id
        if (!UserID) {
            return res.status(401).json({
                message: 'Unauthorized!'
            })
        }

        const { currentPassword, newPassword, confirmPassword } = req.body

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                message: 'All fields are required.'
            })
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                message: 'Passwords do not match.'
            })
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: 'New password must be different from the current password.'
            })
        }

        if (!validatePwd(newPassword)) {
            return res.status(400).json({
                message: 'Password must be atleast 8 characters and contain uppercase, lowercase, number and special character.'
            })
        }

        const user = await User.findById(UserID).select('name email')
        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            })
        }

        const checkPwd = await bcrypt.compare(currentPassword, user.password)
        if (!checkPwd) {
            return res.status(400).json({
                message: 'Current password is incorrect.'
            })
        }

        const changedPassword = await bcrypt.hash(newPassword, SALT_COUNT)

        user.password = changedPassword
        await user.save()

        return res.status(200).json({
            message: 'Password changed successfully.',
            name: user.name,
            email: user.email
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Something went wrong,Please try again.'
        })
    }
}

//Get all user
export const getAllUsers = async (req: Request, res: Response) => {
    try {
        const { search, page = 1, limit = 10 } = req.query
        
        const filter: Record<string, unknown> = {}
        if (search) {
            const safe = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
            filter.$or = [
                { name: { $regex: safe, $option: 'i' } },
                { email: { $regex: safe, $option: 'i' } }
            ]
        }

        const pageNumber = Number(page)
        const limitNumber = Number(limit)

        const users = await User.find(filter).select('name email role createdAt').sort({ createdAt: - 1 }).skip((pageNumber - 1) * limitNumber).limit(limitNumber)

        const totalUsers = await User.countDocuments(filter)

        return res.status(200).json({
            message: 'Users fetched successfully',
            users,
            pagination: {
                currentPage: pageNumber,
                totalPage: Math.ceil(totalUsers / limitNumber),
                totalUsers
            }
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Unable to load users'
        })
    }
}