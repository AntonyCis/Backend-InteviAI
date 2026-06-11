import { Router } from 'express'
import { listarEjercicios, obtenerEjercicio, ejecutarCodigo } from '../controllers/exercise_controller.js'
import { verificarTokenJWT } from '../middlewares/JWT.js'

const router = Router()

router.get('/', verificarTokenJWT, listarEjercicios)
router.get('/:id', verificarTokenJWT, obtenerEjercicio)
router.post('/run', verificarTokenJWT, ejecutarCodigo)

export default router