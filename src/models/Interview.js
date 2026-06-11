import { Schema, model } from 'mongoose'

const interviewSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    type: { 
        type: String, 
        enum: ['cv', 'tech_stack', 'job_link', 'soft_skills'], 
        required: true 
    },
    contextData: {
        type: String,
        default: null
    },
    questions: [{
        questionText: String,
        category: { type: String, enum: ['theoretical', 'practical', 'behavioral'] },
        userAnswer: { type: String, default: "" },
        aiFeedback: { type: String, default: "" },
        score: { type: Number, default: 0, min: 0, max: 10 }
    }],
    overallFeedback: {
        type: String,
        default: null
    },
    status: {
        type: String,
        enum: ['pending', 'in_progress', 'completed'],
        default: 'pending'
    },
    startedAt: {
        type: Date,
        default: null
    },
    completedAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
})

export default model('Interview', interviewSchema)