import Administrador from "../models/Administrador.js"
import { sendMailToRecoveryPassword, sendMailToRegister } from "../helpers/sendMail.js"
import { crearTokenJWT } from "../middlewares/JWT.js"
import mongoose from "mongoose"
import Usuario from "../models/Usuario.js"
import Interview from "../models/Interview.js"
import Exercise from "../models/Exercise.js"
import { exercises } from "../seeders/seedExercises.js"
import Payment from "../models/Payment.js"
import Chat from "../models/Chat.js"
import { uploadBufferToCloudinary } from "../helpers/cloudinary.js"

const registro = async (req,res)=>{

    try {
        const {email,password} = req.body
        if (Object.values(req.body).includes("")) return res.status(400).json({msg:"Lo sentimos, debes llenar todos los campos"})
        const verificarEmailBDD = await Administrador.findOne({email})
        if(verificarEmailBDD) return res.status(400).json({msg:"Lo sentimos, el email ya se encuentra registrado"})
        const nuevoAdministrador = new Administrador(req.body)
        nuevoAdministrador.password = await nuevoAdministrador.encryptPassword(password)
       
        const token = nuevoAdministrador.createToken()
        await sendMailToRegister(email,token,'admin')
        await nuevoAdministrador.save()
        res.status(200).json({msg:"Revisa tu correo electrónico para confirmar tu cuenta"})

    } catch (error) {
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }

}

const confirmarMail = async (req, res) => {
    try {
        const { token } = req.params
        const administradorBDD = await Administrador.findOne({ token })
        if (!administradorBDD) return res.status(404).json({ msg: "Token inválido o cuenta ya confirmada" })
        administradorBDD.token = null
        administradorBDD.confirmEmail = true
        await administradorBDD.save()
        res.status(200).json({ msg: "Cuenta confirmada, ya puedes iniciar sesión" })

    } catch (error) {
    console.error(error)
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}


const recuperarPassword = async (req, res) => {
    try {
        const { email } = req.body
        if (!email) return res.status(400).json({ msg: "Debes ingresar un correo electrónico" })
        const administradorBDD = await Administrador.findOne({ email })
        if (!administradorBDD) return res.status(404).json({ msg: "El usuario no se encuentra registrado" })
        const token = administradorBDD.createToken()
        administradorBDD.token = token
        await sendMailToRecoveryPassword(email, token)
        await administradorBDD.save()
        res.status(200).json({ msg: "Revisa tu correo electrónico para reestablecer tu cuenta" })
        
    } catch (error) {
    console.error(error)
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}


const comprobarTokenPasword = async (req,res)=>{
    try {
        const {token} = req.params
        const administradorBDD = await Administrador.findOne({token})
        if(administradorBDD?.token !== token) return res.status(404).json({msg:"Lo sentimos, no se puede validar la cuenta"})
        res.status(200).json({msg:"Token confirmado, ya puedes crear tu nuevo password"}) 
    
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}



const crearNuevoPassword = async (req,res)=>{
    try {
        const{password,confirmpassword} = req.body
        const { token } = req.params
        if (Object.values(req.body).includes("")) return res.status(404).json({msg:"Debes llenar todos los campos"})
        if(password !== confirmpassword) return res.status(404).json({msg:"Los passwords no coinciden"})
        const administradorBDD = await Administrador.findOne({token})
        if(!administradorBDD) return res.status(404).json({msg:"No se puede validar la cuenta"})
        administradorBDD.token = null
        administradorBDD.password = await administradorBDD.encryptPassword(password)
        await administradorBDD.save()
        res.status(200).json({msg:"Felicitaciones, ya puedes iniciar sesión con tu nuevo password"}) 

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}

const login = async(req,res)=>{

    try {
        const {email,password} = req.body
        if (Object.values(req.body).includes("")) return res.status(404).json({msg:"Debes llenar todos los campos"})
        const administradorBDD = await Administrador.findOne({email}).select("-status -__v -token -updatedAt -createdAt")
        if(!administradorBDD) return res.status(404).json({msg:"El usuario no se encuentra registrado"})
        if(!administradorBDD.confirmEmail) return res.status(403).json({msg:"Debes verificar tu cuenta antes de iniciar sesión"})
        const verificarPassword = await administradorBDD.matchPassword(password)
        if(!verificarPassword) return res.status(401).json({msg:"El password no es correcto"})
        const {nombre,apellido,direccion,telefono,_id,rol} = administradorBDD
		const token = crearTokenJWT(administradorBDD._id,administradorBDD.rol)
    
        res.status(200).json({
            token,
            rol,
            nombre,
            apellido,
            direccion,
            telefono,
            _id,
            email:administradorBDD.email
        })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}

const perfil =(req,res)=>{
	const {token,confirmEmail,createdAt,updatedAt,__v,...datosPerfil} = req.administradorHeader
    res.status(200).json(datosPerfil)
}

const actualizarPerfil = async (req,res)=>{

    try {
        const {nombre,apellido,direccion,celular,email} = req.body
        const administradorId = req.administradorHeader._id

        if (!administradorId) return res.status(401).json({ msg: "No autorizado" })
        if( !mongoose.Types.ObjectId.isValid(administradorId) ) return res.status(400).json({msg:`ID inválido: ${administradorId}`})
        const administradorBDD = await Administrador.findById(administradorId)
        if(!administradorBDD) return res.status(404).json({ msg: `No existe el administrador con ID ${administradorId}` })
        if (Object.values(req.body).includes("")) return res.status(400).json({msg:"Debes llenar todos los campos"})
        if (administradorBDD.email !== email)
        {
            const emailExistente  = await Administrador.findOne({email})
            if (emailExistente )
            {
                return res.status(404).json({msg:`El email ya se encuentra registrado`})  
            }
        }

        let avatarUrl = administradorBDD.avatarUrl ?? null
        if (req.file?.buffer) {
            const uploadResult = await uploadBufferToCloudinary(req.file.buffer, 'profile_photos')
            avatarUrl = uploadResult.secure_url
        }

        administradorBDD.nombre = nombre ?? administradorBDD.nombre
        administradorBDD.apellido = apellido ?? administradorBDD.apellido
        administradorBDD.direccion = direccion ?? administradorBDD.direccion
        administradorBDD.celular = celular ?? administradorBDD.celular
        administradorBDD.email = email ?? administradorBDD.email
        administradorBDD.avatarUrl = avatarUrl
        await administradorBDD.save()
        res.status(200).json(administradorBDD)
        
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}


const actualizarPassword = async (req,res)=>{
    try {
        const administradorBDD = await Administrador.findById(req.administradorHeader._id)
        if(!administradorBDD) return res.status(404).json({msg:"Lo sentimos, no existe el administrador"})
        const verificarPassword = await administradorBDD.matchPassword(req.body.passwordactual)
        if(!verificarPassword) return res.status(404).json({msg:"Lo sentimos, el password actual no es el correcto"})
        administradorBDD.password = await administradorBDD.encryptPassword(req.body.passwordnuevo)
        await administradorBDD.save()

    res.status(200).json({msg:"Password actualizado correctamente"})
    } catch (error) {
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}


const obtenerDashboard = async (req, res) => {
    try {
        const [totalAdministradores, totalUsuarios, ultimosUsuarios] = await Promise.all([
            Administrador.countDocuments(),
            Usuario.countDocuments(),
            Usuario.find().sort({ createdAt: -1 }).limit(5).select("-password -token -status")
        ])

        // Aquí podrías agregar más datos como "Entrevistas", "Vacantes", etc.
        
        res.status(200).json({
            stats: {
                administradores: totalAdministradores,
                usuarios: totalUsuarios
            },
            dataReciente: {
                ultimosRegistros: ultimosUsuarios
            }
        })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `❌ Error al obtener dashboard - ${error}` })
    }
}


// ========== GESTION DE USUARIOS ==========

const obtenerUsuarios = async (req, res) => {
    try {
        const { page = 1, limit = 10, q, rol, status } = req.query
        const skip = (Number(page) - 1) * Number(limit)

        const filtro = {}
        if (q) filtro.$or = [
            { nombre: { $regex: q, $options: 'i' } },
            { apellido: { $regex: q, $options: 'i' } },
            { email: { $regex: q, $options: 'i' } }
        ]
        if (rol) filtro.rol = rol
        if (status !== undefined) filtro.status = status === 'true'

        const [usuarios, total] = await Promise.all([
            Usuario.find(filtro)
                .select('-password -token')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit)),
            Usuario.countDocuments(filtro)
        ])

        res.status(200).json({
            usuarios,
            total,
            page: Number(page),
            totalPages: Math.ceil(total / Number(limit))
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `❌ Error al obtener usuarios - ${error}` })
    }
}

const obtenerUsuario = async (req, res) => {
    try {
        const { id } = req.params
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ msg: `ID inválido: ${id}` })

        const usuario = await Usuario.findById(id).select('-password -token')
        if (!usuario) return res.status(404).json({ msg: 'Usuario no encontrado' })

        const [entrevistas, donaciones, mensajes] = await Promise.all([
            Interview.find({ user: id }).sort({ createdAt: -1 }).limit(10),
            Payment.find({ user: id }).sort({ createdAt: -1 }),
            Chat.find({ user: id }).sort({ createdAt: -1 }).limit(20)
        ])

        res.status(200).json({
            usuario,
            entrevistas,
            totalEntrevistas: await Interview.countDocuments({ user: id }),
            donaciones,
            totalDonado: donaciones.reduce((sum, d) => sum + d.amount, 0),
            mensajes
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `❌ Error al obtener usuario - ${error}` })
    }
}

const editarUsuario = async (req, res) => {
    try {
        const { id } = req.params
        const { nombre, apellido, email, direccion, celular, rol, status, bio } = req.body

        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ msg: `ID inválido: ${id}` })

        const usuario = await Usuario.findById(id)
        if (!usuario) return res.status(404).json({ msg: 'Usuario no encontrado' })

        if (email && email !== usuario.email) {
            const emailExistente = await Usuario.findOne({ email, _id: { $ne: id } })
            if (emailExistente) return res.status(400).json({ msg: 'El email ya está en uso por otro usuario' })
        }

        if (nombre) usuario.nombre = nombre
        if (apellido) usuario.apellido = apellido
        if (email) usuario.email = email
        if (direccion) usuario.direccion = direccion
        if (celular) usuario.celular = celular
        if (rol) usuario.rol = rol
        if (status !== undefined) usuario.status = status
        if (bio !== undefined) usuario.bio = bio

        await usuario.save()

        const { password, token, __v, ...usuarioResponse } = usuario.toObject()
        res.status(200).json({ msg: 'Usuario actualizado', usuario: usuarioResponse })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `❌ Error al editar usuario - ${error}` })
    }
}

const eliminarUsuario = async (req, res) => {
    try {
        const { id } = req.params
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ msg: `ID inválido: ${id}` })

        const usuario = await Usuario.findById(id)
        if (!usuario) return res.status(404).json({ msg: 'Usuario no encontrado' })

        await usuario.deleteOne()
        res.status(200).json({ msg: 'Usuario eliminado correctamente' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `❌ Error al eliminar usuario - ${error}` })
    }
}

// ========== METRICAS AVANZADAS ==========

const obtenerMetricas = async (req, res) => {
    try {
        const [
            totalUsuarios,
            totalAdministradores,
            entrevistasPorStatus,
            entrevistasPorTipo,
            totalEjercicios,
            totalDonaciones,
            montoTotalDonado,
            usuariosUltimoMes,
            entrevistasUltimoMes,
            usuariosActivos
        ] = await Promise.all([
            Usuario.countDocuments(),
            Administrador.countDocuments(),
            Interview.aggregate([
                { $group: { _id: '$status', total: { $sum: 1 } } }
            ]),
            Interview.aggregate([
                { $group: { _id: '$type', total: { $sum: 1 } } }
            ]),
            Exercise.countDocuments(),
            Payment.countDocuments(),
            Payment.aggregate([
                { $group: { _id: null, total: { $sum: '$amount' } } }
            ]),
            Usuario.countDocuments({
                createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
            }),
            Interview.countDocuments({
                createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
                status: 'completed'
            }),
            Interview.distinct('user', { status: 'completed' }).then(ids => ids.length)
        ])

        const entrevistasStatus = { pending: 0, in_progress: 0, completed: 0 }
        entrevistasPorStatus.forEach(e => { entrevistasStatus[e._id] = e.total })

        const entrevistasTipo = { cv: 0, tech_stack: 0, job_link: 0, soft_skills: 0 }
        entrevistasPorTipo.forEach(e => { entrevistasTipo[e._id] = e.total })

        res.status(200).json({
            usuarios: { total: totalUsuarios, nuevoUltimoMes: usuariosUltimoMes },
            administradores: { total: totalAdministradores },
            entrevistas: {
                porStatus: entrevistasStatus,
                porTipo: entrevistasTipo,
                completadasUltimoMes: entrevistasUltimoMes
            },
            ejercicios: { total: totalEjercicios },
            donaciones: {
                total: totalDonaciones,
                montoTotal: montoTotalDonado.length > 0 ? montoTotalDonado[0].total : 0
            },
            usuariosActivos
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `❌ Error al obtener métricas - ${error}` })
    }
}

// ========== CRUD DE EJERCICIOS ==========

const crearEjercicio = async (req, res) => {
    try {
        const { title, description, language, difficulty, goal, hint, starterCode, tests, order } = req.body

        if (!title || !description || !language || !goal) {
            return res.status(400).json({ msg: 'Faltan campos requeridos: title, description, language, goal' })
        }

        const ejercicio = new Exercise({ title, description, language, difficulty, goal, hint, starterCode, tests, order })
        await ejercicio.save()

        res.status(201).json({ msg: 'Ejercicio creado', ejercicio })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `❌ Error al crear ejercicio - ${error}` })
    }
}

const editarEjercicio = async (req, res) => {
    try {
        const { id } = req.params
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ msg: `ID inválido: ${id}` })

        const ejercicio = await Exercise.findById(id)
        if (!ejercicio) return res.status(404).json({ msg: 'Ejercicio no encontrado' })

        const { title, description, language, difficulty, goal, hint, starterCode, tests, order } = req.body

        if (title) ejercicio.title = title
        if (description) ejercicio.description = description
        if (language) ejercicio.language = language
        if (difficulty) ejercicio.difficulty = difficulty
        if (goal) ejercicio.goal = goal
        if (hint !== undefined) ejercicio.hint = hint
        if (starterCode !== undefined) ejercicio.starterCode = starterCode
        if (tests) ejercicio.tests = tests
        if (order !== undefined) ejercicio.order = order

        await ejercicio.save()
        res.status(200).json({ msg: 'Ejercicio actualizado', ejercicio })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `❌ Error al editar ejercicio - ${error}` })
    }
}

const eliminarEjercicio = async (req, res) => {
    try {
        const { id } = req.params
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ msg: `ID inválido: ${id}` })

        const ejercicio = await Exercise.findById(id)
        if (!ejercicio) return res.status(404).json({ msg: 'Ejercicio no encontrado' })

        await ejercicio.deleteOne()
        res.status(200).json({ msg: 'Ejercicio eliminado correctamente' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `❌ Error al eliminar ejercicio - ${error}` })
    }
}

const seedEjercicios = async (req, res) => {
    try {
        const count = await Exercise.countDocuments()
        if (count > 0) {
            return res.status(200).json({ msg: `Ya existen ${count} ejercicios. Seed no necesario.` })
        }

        const result = await Exercise.insertMany(exercises, { ordered: false })
        const total = await Exercise.countDocuments()
        res.status(201).json({ msg: `Seed completado. Insertados: ${result.length}. Total: ${total}` })
    } catch (error) {
        const details = {}
        if (error.errors) {
            for (const [field, err] of Object.entries(error.errors)) {
                details[field] = err.message
            }
        }
        res.status(500).json({
            msg: `Error al seedear ejercicios: ${error.message}`,
            details: Object.keys(details).length > 0 ? details : undefined,
            writeErrors: error.writeErrors?.map(e => ({
                index: e.index,
                code: e.code,
                message: e.errmsg
            }))
        })
    }
}

const seedDemoUsers = async (req, res) => {
    try {
        let msg = []
        const adminExists = await Administrador.findOne({ email: 'admin@interviai.com' })
        if (!adminExists) {
            const admin = new Administrador({
                nombre: 'Admin', apellido: 'Principal',
                email: 'admin@interviai.com',
                password: await new Administrador().encryptPassword('Admin123'),
                confirmEmail: true, rol: 'administrador', status: true
            })
            await admin.save()
            msg.push('Admin creado: admin@interviai.com / Admin123')
        } else {
            msg.push('Admin ya existe')
        }

        const userExists = await Usuario.findOne({ email: 'user@interviai.com' })
        if (!userExists) {
            const user = new Usuario({
                nombre: 'Usuario', apellido: 'Demo',
                email: 'user@interviai.com',
                password: await new Usuario().encryptPassword('User123'),
                confirmEmail: true, rol: 'usuario', status: true
            })
            await user.save()
            msg.push('Usuario creado: user@interviai.com / User123')
        } else {
            msg.push('Usuario ya existe')
        }

        res.status(200).json({ msg })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `Error: ${error.message}` })
    }
}

export {
    registro,
    confirmarMail,
    recuperarPassword,
    comprobarTokenPasword,
    crearNuevoPassword,
    login,
    perfil,
    actualizarPerfil,
    actualizarPassword,
    obtenerDashboard,
    obtenerUsuarios,
    obtenerUsuario,
    editarUsuario,
    eliminarUsuario,
    obtenerMetricas,
    crearEjercicio,
    editarEjercicio,
    eliminarEjercicio,
    seedDemoUsers,
    seedEjercicios
}