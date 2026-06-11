class AppError extends Error {
    constructor(message, statusCode) {
        super(message)
        this.statusCode = statusCode
        this.isOperational = true
        Error.captureStackTrace(this, this.constructor)
    }
}

const handleCastErrorDB = (err) => {
    const message = `ID no valido: ${err.value}`
    return new AppError(message, 400)
}

const handleDuplicateFieldsDB = (err) => {
    const value = err.errmsg?.match(/(["'])(\\?.)*?\1/)?.[0] || 'campo'
    const message = `El valor ${value} ya esta en uso. Usa otro.`
    return new AppError(message, 400)
}

const handleValidationErrorDB = (err) => {
    const errors = Object.values(err.errors).map((el) => el.message)
    const message = `Datos invalidos: ${errors.join('. ')}`
    return new AppError(message, 400)
}

const handleJWTError = () => {
    return new AppError('Token invalido. Inicia sesion de nuevo.', 401)
}

const handleJWTExpiredError = () => {
    return new AppError('Tu sesion ha expirado. Inicia sesion de nuevo.', 401)
}

const sendErrorDev = (err, res) => {
    res.status(err.statusCode || 500).json({
        status: 'error',
        error: err,
        message: err.message,
        stack: err.stack
    })
}

const sendErrorProd = (err, res) => {
    if (err.isOperational) {
        return res.status(err.statusCode).json({
            status: 'error',
            message: err.message
        })
    }
    console.error('ERROR no operacional:', err)
    return res.status(500).json({
        status: 'error',
        message: 'Error interno del servidor'
    })
}

const globalErrorHandler = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500

    if (err.name === 'CastError') err = handleCastErrorDB(err)
    if (err.code === 11000) err = handleDuplicateFieldsDB(err)
    if (err.name === 'ValidationError') err = handleValidationErrorDB(err)
    if (err.name === 'JsonWebTokenError') err = handleJWTError()
    if (err.name === 'TokenExpiredError') err = handleJWTExpiredError()

    if (process.env.NODE_ENV === 'development') {
        sendErrorDev(err, res)
    } else {
        sendErrorProd(err, res)
    }
}

export { AppError, globalErrorHandler }
