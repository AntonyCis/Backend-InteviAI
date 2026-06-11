import multer from 'multer'

const storage = multer.memoryStorage()

const uploadImage = multer({
    storage,
    limits: { fileSize: 4 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true)
        } else {
            cb(new Error('Formato no válido. Solo se permiten imágenes'), false)
        }
    }
})

export default uploadImage