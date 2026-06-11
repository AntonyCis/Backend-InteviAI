import CV from '../models/CV.js'
import Interview from '../models/Interview.js'
import Usuario from '../models/Usuario.js'
import { generateInterviewQuestions, evaluateInterviewAnswers, parseCVToProfile } from '../helpers/geminiHelper.js'
import pdf from '@cedrugs/pdf-parse'
import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
})

const uploadBufferToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            { folder: 'cv_uploads', resource_type: 'auto' },
            (error, result) => {
                if (error) return reject(error)
                resolve(result)
            }
        )
        uploadStream.end(buffer)
    })
}

const uploadCV = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ msg: "Debes subir un archivo PDF obligatorio" })
        }
        if (!req.usuario || !req.usuario._id) {
            return res.status(401).json({ msg: "No autorizado. Token invalido o sesion expirada" })
        }

        const usuarioID = req.usuario._id
        
        let pdfText = ""
        try {
            const pdfData = await pdf(req.file.buffer)
            pdfText = pdfData.text
        } catch (readError) {
            return res.status(500).json({ msg: "El PDF esta corrupto o no se puede leer" })
        }

        let cloudinaryResult
        try {
            cloudinaryResult = await uploadBufferToCloudinary(req.file.buffer)
        } catch (uploadError) {
            return res.status(500).json({ msg: "Error al guardar el archivo en la nube" })
        }

        const newCV = new CV({
            user: usuarioID,
            fileName: req.file.originalname,
            filePath: cloudinaryResult.secure_url,
            extractedText: pdfText
        })

        await newCV.save()

        try {
            const profileData = await parseCVToProfile(pdfText)
            if (profileData) {
                await Usuario.findByIdAndUpdate(usuarioID, {
                    puesto: profileData.puesto || "",
                    resumenProfesional: profileData.resumenProfesional || "",
                    habilidades: profileData.habilidades || [],
                    experiencia: profileData.experiencia || [],
                    educacion: profileData.educacion || []
                })
            }
        } catch (aiError) {
            console.error("Warning IA:", aiError.message)
        }

        res.status(200).json({ 
            msg: "CV procesado correctamente", 
            cvId: newCV._id 
        })

    } catch (error) {
        console.error("Error critico en uploadCV:", error)
        res.status(500).json({ msg: `Error interno: ${error.message}` })
    }
}

const startSimulation = async (req, res) => {
    try {
        const { type, data, cvId } = req.body

        if (!req.usuario || !req.usuario._id) {
            return res.status(401).json({ msg: "No autorizado" })
        }
        const usuarioID = req.usuario._id

        if (!type) return res.status(400).json({ msg: "El tipo de entrevista es obligatorio" })

        let contextForAI = ""

        if (type === 'cv') {
            if (!cvId) return res.status(400).json({ msg: "Se requiere el ID del CV" })
            const cv = await CV.findById(cvId)
            if (!cv) return res.status(404).json({ msg: "El CV no existe" })
            if (cv.user.toString() !== usuarioID.toString()) {
                return res.status(403).json({ msg: "No tienes permiso para usar este CV" })
            }
            contextForAI = `Basado en el siguiente perfil profesional extraido de un CV: ${cv.extractedText}`
        } 
        else if (type === 'job_link') {
            if (!data) return res.status(400).json({ msg: "Debes ingresar la descripcion del empleo" })
            contextForAI = `Basado en esta descripcion de trabajo: ${data}`
        } 
        else if (type === 'soft_skills') {
            contextForAI = `Entrevista de habilidades blandas y comportamiento profesional`
        }
        else {
            if (!data) return res.status(400).json({ msg: "Debes ingresar las tecnologias" })
            contextForAI = `Entrevista tecnica enfocada en estas tecnologias: ${data}`
        }

        const questions = await generateInterviewQuestions(contextForAI, type)

        const interview = new Interview({
            user: usuarioID,
            type,
            contextData: data || 'CV Data',
            status: 'in_progress',
            startedAt: new Date(),
            questions: questions.map(q => ({
                questionText: q.question,
                category: q.type
            }))
        })

        await interview.save()

        res.status(200).json({
            msg: "Entrevista generada correctamente",
            interviewId: interview._id,
            questions: interview.questions,
            totalQuestions: interview.questions.length
        })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `Error al generar entrevista - ${error.message}` })
    }
}

const submitInterview = async (req, res) => {
    try {
        const { interviewId, answers } = req.body

        if (!req.usuario || !req.usuario._id) {
            return res.status(401).json({ msg: "No autorizado" })
        }
        if (!interviewId || !answers || !Array.isArray(answers)) {
            return res.status(400).json({ msg: "Faltan datos o formato de respuestas incorrecto" })
        }

        const interview = await Interview.findById(interviewId)
        if (!interview) return res.status(404).json({ msg: "Entrevista no encontrada" })

        if (interview.user.toString() !== req.usuario._id.toString()) {
            return res.status(403).json({ msg: "No tienes permiso para evaluar esta entrevista" })
        }

        const dataForAI = interview.questions.map((q, i) => ({
            index: i,
            question: q.questionText,
            user_answer: answers[i] || "No respondido"
        }))

        const results = await evaluateInterviewAnswers(dataForAI, interview.type) 

        results.evaluations.forEach((evalItem) => {
            if (interview.questions[evalItem.index]) {
                interview.questions[evalItem.index].userAnswer = answers[evalItem.index] || "No respondido"
                interview.questions[evalItem.index].aiFeedback = evalItem.feedback
                interview.questions[evalItem.index].score = evalItem.score
            }
        })

        interview.overallFeedback = results.overallFeedback
        interview.status = 'completed'
        interview.completedAt = new Date()
        
        await interview.save()

        const avgScore = results.evaluations.reduce((acc, curr) => acc + curr.score, 0) / results.evaluations.length

        res.status(200).json({
            msg: "Evaluacion completada exitosamente",
            scoreTotal: Number(avgScore.toFixed(1)),
            feedbackGeneral: interview.overallFeedback,
            detalles: interview.questions
        })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: `Error al evaluar entrevista - ${error.message}` })
    }
}

const getAllInterviews = async (req, res) => {
    try {
        if (!req.usuario || !req.usuario._id) {
            return res.status(401).json({ msg: "No autorizado" })
        }

        const page = parseInt(req.query.page) || 1
        const limit = parseInt(req.query.limit) || 20
        const skip = (page - 1) * limit

        const [interviews, total] = await Promise.all([
            Interview.find({ user: req.usuario._id })
                .select('-user -__v')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Interview.countDocuments({ user: req.usuario._id })
        ])

        const interviewsWithStats = interviews.map(interview => {
            const isCompleted = interview.status === 'completed' || !!interview.overallFeedback
            
            let averageScore = 0
            if (isCompleted && interview.questions.length > 0) {
                const totalScore = interview.questions.reduce((acc, q) => acc + (q.score || 0), 0)
                averageScore = Number((totalScore / interview.questions.length).toFixed(1))
            }

            let displayTitle = "Entrevista Tecnica"
            if (interview.type === 'tech_stack') displayTitle = interview.contextData
            else if (interview.type === 'cv') displayTitle = "Simulacion basada en CV"
            else if (interview.type === 'job_link') displayTitle = "Simulacion de Oferta Laboral"
            else if (interview.type === 'soft_skills') displayTitle = "Entrevista Soft Skills"

            return {
                _id: interview._id,
                title: displayTitle,
                type: interview.type,
                createdAt: interview.createdAt,
                isCompleted,
                status: interview.status,
                averageScore,
                progressPercentage: averageScore * 10
            }
        })

        res.status(200).json({
            interviews: interviewsWithStats,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Error al obtener el historial de entrevistas" })
    }
}

const getInterviewDetail = async (req, res) => {
    try {
        const { id } = req.params

        if (!req.usuario || !req.usuario._id) {
            return res.status(401).json({ msg: "No autorizado" })
        }

        const interview = await Interview.findOne({ _id: id, user: req.usuario._id })
            .select('-__v')
        
        if (!interview) {
            return res.status(404).json({ msg: "Entrevista no encontrada" })
        }

        const isCompleted = interview.status === 'completed' || !!interview.overallFeedback
        let averageScore = 0
        if (isCompleted && interview.questions.length > 0) {
            const totalScore = interview.questions.reduce((acc, q) => acc + (q.score || 0), 0)
            averageScore = Number((totalScore / interview.questions.length).toFixed(1))
        }

        res.status(200).json({
            ...interview.toObject(),
            isCompleted,
            averageScore
        })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Error al obtener detalles de la entrevista" })
    }
}

const deleteInterview = async (req, res) => {
    try {
        const { id } = req.params

        if (!req.usuario || !req.usuario._id) {
            return res.status(401).json({ msg: "No autorizado" })
        }

        const interview = await Interview.findOne({ _id: id, user: req.usuario._id })
        if (!interview) {
            return res.status(404).json({ msg: "Entrevista no encontrada" })
        }

        await Interview.findByIdAndDelete(id)

        res.status(200).json({ msg: "Entrevista eliminada correctamente" })

    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "Error al eliminar la entrevista" })
    }
}

export { 
    uploadCV, 
    startSimulation, 
    submitInterview, 
    getAllInterviews, 
    getInterviewDetail,
    deleteInterview
}