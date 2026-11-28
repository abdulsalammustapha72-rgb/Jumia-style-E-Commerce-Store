import multer from 'multer';
import type { Request } from 'express'

const storage: multer.StorageEngine = multer.memoryStorage();

const allowedTypes: string[] = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const fileFilter: multer.Options['fileFilter'] = (req: Request, file, cb) => {
    const isValid: boolean = allowedTypes.includes(file.mimetype);
    if (isValid) {
        cb(null, true);
    } else {
        cb(new Error(
            'Only JPEG, JPG, PNG, and WEBP images are allowed.'
        ))
    }
}

export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
})