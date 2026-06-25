import { Schema, model } from 'mongoose'

const exerciseSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    language: {
        type: String,
        enum: ['python', 'javascript', 'sql'],
        required: true
    },
    difficulty: {
        type: String,
        enum: ['muy_facil', 'facil', 'medio', 'dificil'],
        default: 'facil'
    },
    goal: {
        type: String,
        required: true
    },
    hint: {
        type: String,
        default: ''
    },
    starterCode: {
        type: String,
        default: ''
    },
    tests: [{
        name: { type: String, required: true },
        input: { type: Schema.Types.Mixed, default: null },
        expectedOutput: { type: String, required: true },
        isHidden: { type: Boolean, default: false }
    }],
    order: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
})

export default model('Exercise', exerciseSchema)