import { AppError } from './errorHandler.js'

const validate = (schema) => {
    return (req, res, next) => {
        const errors = []

        for (const [field, rules] of Object.entries(schema)) {
            const value = req.body[field]

            if (rules.required && (value === undefined || value === null || value === '')) {
                errors.push(`${field} es obligatorio`)
                continue
            }

            if (value !== undefined && value !== null && value !== '') {
                if (rules.type === 'email') {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
                    if (!emailRegex.test(value)) {
                        errors.push(`${field} no es un email valido`)
                    }
                }

                if (rules.type === 'password') {
                    if (value.length < 6) {
                        errors.push(`${field} debe tener minimo 6 caracteres`)
                    }
                }

                if (rules.minLength && String(value).length < rules.minLength) {
                    errors.push(`${field} debe tener minimo ${rules.minLength} caracteres`)
                }

                if (rules.maxLength && String(value).length > rules.maxLength) {
                    errors.push(`${field} debe tener maximo ${rules.maxLength} caracteres`)
                }

                if (rules.enum && !rules.enum.includes(value)) {
                    errors.push(`${field} debe ser uno de: ${rules.enum.join(', ')}`)
                }

                if (rules.type === 'objectId') {
                    const objectIdRegex = /^[0-9a-fA-F]{24}$/
                    if (!objectIdRegex.test(value)) {
                        errors.push(`${field} no es un ID valido`)
                    }
                }

                if (rules.type === 'array' && !Array.isArray(value)) {
                    errors.push(`${field} debe ser un array`)
                }
            }
        }

        if (errors.length > 0) {
            return next(new AppError(errors.join('. '), 400))
        }

        next()
    }
}

export { validate }
