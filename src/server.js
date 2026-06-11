import express from 'express'
import cors from 'cors'
import passport from 'passport'
import { configurePassport } from './config/passport.js'
import { AppError, globalErrorHandler } from './middlewares/errorHandler.js'

import routerAdministrador from './routers/administrador_routes.js'
import routerUsuario from './routers/usuario_routes.js'
import routerInterview from './routers/simulation_routes.js'
import donationRoutes from './routers/donation_routes.js'
import chatRoutes from './routers/chat_routes.js'
import routerAuth from './routers/auth_routes.js'
import routerExercise from './routers/exercise_routes.js'

const app = express()

configurePassport()

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
}))

app.use(passport.initialize())

app.set('port', process.env.PORT || 3000)

app.get('/', (req, res) => res.send('Server on'))

app.use('/api/auth', routerAuth)
app.use('/api/admin', routerAdministrador)
app.use('/api/user', routerUsuario)
app.use('/api/interview', routerInterview)
app.use('/api/donation', donationRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/exercise', routerExercise)

app.all('/{*path}', (req, res, next) => {
    next(new AppError(`Endpoint no encontrado: ${req.originalUrl}`, 404))
})

app.use(globalErrorHandler)

export default app