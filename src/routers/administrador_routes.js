import {Router} from 'express'
import { actualizarPassword, actualizarPerfil, comprobarTokenPasword, confirmarMail, crearNuevoPassword, login, perfil, 
recuperarPassword, registro, obtenerDashboard, obtenerUsuarios, obtenerUsuario, editarUsuario, eliminarUsuario,
obtenerMetricas, crearEjercicio, editarEjercicio, eliminarEjercicio, seedEjercicios } from '../controllers/administrador_controller.js'
import { verificarTokenJWT } from '../middlewares/JWT.js'
import uploadImage from '../middlewares/uploadImage.js'


const router = Router()

// Rutas Públicas
router.post('/registro',registro)
router.get('/confirmar/:token',confirmarMail)
router.post('/login',login)

router.post('/recuperar-password',recuperarPassword)
router.get('/recuperar-password/:token',comprobarTokenPasword)
router.post('/nuevo-password/:token',crearNuevoPassword)


// Rutas Privadas - Perfil
router.get('/perfil',verificarTokenJWT,perfil)
router.put('/actualizar-perfil',verificarTokenJWT,uploadImage.single('avatar'),actualizarPerfil)
router.put('/actualizar-password',verificarTokenJWT,actualizarPassword)

// Rutas Privadas - Dashboard y Métricas
router.get('/dashboard', verificarTokenJWT, obtenerDashboard)
router.get('/metricas', verificarTokenJWT, obtenerMetricas)

// Rutas Privadas - Gestión de Usuarios
router.get('/usuarios', verificarTokenJWT, obtenerUsuarios)
router.get('/usuarios/:id', verificarTokenJWT, obtenerUsuario)
router.put('/usuarios/:id', verificarTokenJWT, editarUsuario)
router.delete('/usuarios/:id', verificarTokenJWT, eliminarUsuario)

// Rutas Privadas - Gestión de Ejercicios
router.post('/ejercicios', verificarTokenJWT, crearEjercicio)
router.put('/ejercicios/:id', verificarTokenJWT, editarEjercicio)
router.delete('/ejercicios/:id', verificarTokenJWT, eliminarEjercicio)
router.post('/seed-ejercicios', verificarTokenJWT, seedEjercicios)


export default router