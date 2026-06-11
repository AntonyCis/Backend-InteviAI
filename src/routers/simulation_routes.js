import { Router } from 'express'
import { uploadCV, startSimulation, submitInterview, getAllInterviews, getInterviewDetail, deleteInterview
} from '../controllers/simulation_controller.js'
import { verificarTokenJWT } from '../middlewares/JWT.js'
import upload from '../middlewares/upload.js'

const router = Router()

router.post('/upload-cv', verificarTokenJWT, upload.single('cv'), uploadCV)
router.post('/start', verificarTokenJWT, startSimulation)
router.post('/submit', verificarTokenJWT, submitInterview)
router.get('/history', verificarTokenJWT, getAllInterviews)
router.get('/detail/:id', verificarTokenJWT, getInterviewDetail)
router.delete('/:id', verificarTokenJWT, deleteInterview)

export default router