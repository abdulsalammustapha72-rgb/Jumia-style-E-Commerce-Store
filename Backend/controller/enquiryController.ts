import Enquiry from '../models/Enquiry.ts'
import type { Request, Response } from 'express'
import { validate } from '../utils/validEmail.ts'
import { validateName } from '../utils/validName.ts'
import { validateMsg } from '../utils/validMsg.ts'
import mongoose from 'mongoose'
import { resend } from '../config/resend.ts'

// Create enquiry
export const createEnquiry = async (req: Request, res: Response) => {
    try {
        const { name, email, message } = req.body
        if (!name || !email || !message) {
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
                message: 'Please enter a valid email.'
            })
        }

        if (!validateMsg(message)) {
            return res.status(400).json({
                message: 'Message should be more than 10 character and less than 1000.'
            })
        }

        const existingEnquiry = await Enquiry.findOne({ email, status: 'pending' })
        if (existingEnquiry) {
            return res.status(409).json({
                message: 'we have received your message already, we would get back to you as soon as possible.'
            })
        }

        await Enquiry.create({
            name,
            email,
            message
        })

        const { error } = await resend.emails.send({
            from: 'E-commerce website <onboarding@resend.dev>',
            to: 'abdulsalammustapha72@icloud.com',
            replyTo: email,
            subject: `New Enquiry from ${name}`,
            html: `
                <h2>New Contact Enquiry Recieved</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Message:</strong></p>
                <p>${message}</p>
            `
        }) 
        if (error) {
            throw new Error(error.message)
        }

        return res.status(201).json({
            message: 'Sent successfully, I will get back to you as soon as possible.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Failed. Please try again.'
        })
    }
}

// Get all enquiries
export const getAllEnquiries = async (req: Request, res: Response) => {
    try {
        const enquiries = await Enquiry.find()
        if (!enquiries) {
            return res.status(404).json({
                message: 'No Enquiries yet'
            })
        }

        return res.status(200).json({
            message: 'Enquiry fetched successfully.',
            enquiries,
            total: enquiries.length
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Something went wrong, please try again.'
        })
    }
}

//Get single enquiries
export const getSingleEnquiries = async (req: Request, res: Response) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(String(id))) {
            return res.status(400).json({
                message: 'Invalid Product ID'
            })
        }

        const enquiry = await Enquiry.findById(id).populate('product', 'name brand price description')
        if (!enquiry) {
            return res.status(404).json({
                message: 'Enquiry not found.'
            })
        }

        return res.status(200).json({
            message: 'Enquiry fetched successfully.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Something went wrong, please try again.'
        })
    }
}

// Update enquiry
export const updateEnquiry = async (req: Request, res: Response) => {
    try {
        const { id } = req.params
        const { status } = req.body

        if (!mongoose.Types.ObjectId.isValid(String(id))) {
            return res.status(400).json({
                message: 'Invalid ID'
            })
        }

        const allowedStatus = ['pending', 'contacted', 'closed']
        if (!allowedStatus.includes(status)) {
            return res.status(400).json({
                message: 'Invalid status value'
            })
        }

        const enquiry = await Enquiry.findByIdAndUpdate( id, { status }, { new: true } )

        if (!enquiry) {
            return res.status(404).json({
               message: 'Enquiry not found.'
           })
        }

        return res.status(200).json({
            message: 'Enquiry status updated successfully.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Something went wrong, Please try again.'
        })
    }
}

// Delete enquiry
export const deleteEnquiry = async (req: Request, res: Response) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(String(id))) {
            return res.status(400).json({
                message: 'Invalid ID'
            })
        }

        const enquiry = await Enquiry.findByIdAndDelete(id)
        if (!enquiry) {
            return res.status(404).json({
                message: 'Enquiry not found.'
            })
        }

        return res.status(200).json({
            message: 'Enquiry deleted successfully.'
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Unable to delete, Please try again.'
        })
    }
}