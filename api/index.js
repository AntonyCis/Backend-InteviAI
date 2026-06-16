import dotenv from 'dotenv'
dotenv.config()

import app from '../src/server.js'
import connection from '../src/database.js'
import seedExercises from '../src/seeders/seedExercises.js'

let ready = false
let readyPromise = null

const ensureReady = async () => {
    if (ready) return
    if (readyPromise) return readyPromise

    readyPromise = (async () => {
        await connection()
        await seedExercises()
        ready = true
    })()

    return readyPromise
}

export default async function handler(req, res) {
    try {
        await ensureReady()
        return app(req, res)
    } catch (error) {
        console.error('Server error:', error)
        res.status(500).json({ msg: 'Error interno del servidor' })
    }
}