import rateLimit from 'express-rate-limit'

export const rateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message: {
        message: 'Too many login attempts. Try again in 15 minutes.'
    },
    standardHeaders: true,
    legacyHeaders: false
})