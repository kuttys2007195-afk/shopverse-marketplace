const multer = require('multer');
const path = require('path');

// Configure multer memory storage
const storage = multer.memoryStorage();

// File filter validation
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        cb(null, true);
    } else {
        cb(new Error('Only JPG, JPEG, PNG, and WEBP image formats are allowed!'), false);
    }
};

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB Max
    fileFilter
});

// Helper function to process uploaded files to base64 Data URLs / Cloudinary URLs
const processUploadedFiles = async (files) => {
    if (!files || files.length === 0) return [];

    // Optional Cloudinary Upload stream check
    if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
        try {
            const cloudinary = require('cloudinary').v2;
            cloudinary.config({
                cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
                api_key: process.env.CLOUDINARY_API_KEY,
                api_secret: process.env.CLOUDINARY_API_SECRET
            });

            const uploadPromises = files.map(file => {
                return new Promise((resolve, reject) => {
                    const uploadStream = cloudinary.uploader.upload_stream(
                        { folder: 'shopverse_products' },
                        (error, result) => {
                            if (error) return reject(error);
                            resolve(result.secure_url);
                        }
                    );
                    uploadStream.end(file.buffer);
                });
            });

            return await Promise.all(uploadPromises);
        } catch (err) {
            console.warn('Cloudinary upload fallback to Data URL:', err.message);
        }
    }

    // Default fallback: Data URL (base64)
    return files.map(file => {
        const base64 = file.buffer.toString('base64');
        return `data:${file.mimetype};base64,${base64}`;
    });
};

module.exports = {
    upload,
    processUploadedFiles
};
