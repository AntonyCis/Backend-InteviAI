import 'dotenv/config'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import Administrador from './src/models/Administrador.js'
import Usuario from './src/models/Usuario.js'
import connection from './src/database.js'

const salt = await bcrypt.genSalt(10)

const adminPassword = await bcrypt.hash('Admin123', salt)
const userPassword = await bcrypt.hash('User123', salt)

await connection()

const adminExists = await Administrador.findOne({ email: 'admin@interviai.com' })
if (!adminExists) {
    await Administrador.create({
        nombre: 'Admin',
        apellido: 'Principal',
        email: 'admin@interviai.com',
        password: adminPassword,
        confirmEmail: true,
        rol: 'administrador',
        status: true
    })
    console.log('✅ Administrador creado: admin@interviai.com / Admin123')
} else {
    console.log('⚠️ Administrador ya existe')
}

const userExists = await Usuario.findOne({ email: 'user@interviai.com' })
if (!userExists) {
    await Usuario.create({
        nombre: 'Usuario',
        apellido: 'Demo',
        email: 'user@interviai.com',
        password: userPassword,
        confirmEmail: true,
        rol: 'usuario',
        status: true
    })
    console.log('✅ Usuario creado: user@interviai.com / User123')
} else {
    console.log('⚠️ Usuario ya existe')
}

await mongoose.disconnect()
console.log('✅ Seed completado')