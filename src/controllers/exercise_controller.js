import Exercise from '../models/Exercise.js'

const listarEjercicios = async (req, res) => {
    try {
        const { language } = req.query
        const filter = language ? { language } : {}
        const ejercicios = await Exercise.find(filter).sort({ order: 1, createdAt: 1 })
        res.status(200).json(ejercicios)
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: 'Error al obtener los ejercicios' })
    }
}

const obtenerEjercicio = async (req, res) => {
    try {
        const ejercicio = await Exercise.findById(req.params.id)
        if (!ejercicio) return res.status(404).json({ msg: 'Ejercicio no encontrado' })
        res.status(200).json(ejercicio)
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: 'Error al obtener el ejercicio' })
    }
}

const ejecutarCodigo = async (req, res) => {
    try {
        const { id, code } = req.body
        if (!id || !code) return res.status(400).json({ msg: 'Faltan datos' })

        const ejercicio = await Exercise.findById(id)
        if (!ejercicio) return res.status(404).json({ msg: 'Ejercicio no encontrado' })

        const { language, tests, title } = ejercicio

        let results = []
        let allPassed = true

        if (language === 'javascript') {
            results = runJavaScriptTests(code, tests, title)
        } else if (language === 'sql') {
            results = runSQLTests(code, tests)
        } else {
            results = runPythonTestsSync(code, tests, title)
        }

        allPassed = results.every(r => r.passed)

        res.status(200).json({
            results,
            allPassed,
            language
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: 'Error al ejecutar el código' })
    }
}

function validateOutput(actual, expected, exerciseTitle) {
    const actualClean = actual.trim().toLowerCase()
    const expectedClean = expected.trim().toLowerCase()

    if (actualClean === expectedClean) {
        return { passed: true, feedback: 'Salida correcta' }
    }

    if (exerciseTitle.toLowerCase().includes('saludar')) {
        const hasHola = actualClean.includes('hola')
        const hasVariable = actualClean.length > 5
        if (hasHola && hasVariable) {
            return { passed: true, feedback: `Saludo detectado: "${actual.trim()}"` }
        }
    }

    if (exerciseTitle.toLowerCase().includes('par o impar')) {
        const hasPar = actualClean.includes('par')
        const hasImpar = actualClean.includes('impar')
        const expectedPar = expectedClean.includes('par') && !expectedClean.includes('impar')
        const expectedImpar = expectedClean.includes('impar')

        if (expectedPar && hasPar && !hasImpar) {
            return { passed: true, feedback: `Detectó correctamente que es par: "${actual.trim()}"` }
        }
        if (expectedImpar && hasImpar && !hasPar) {
            return { passed: true, feedback: `Detectó correctamente que es impar: "${actual.trim()}"` }
        }
    }

    if (exerciseTitle.toLowerCase().includes('suma')) {
        const actualNumbers = actualClean.match(/\d+/g)
        const expectedNumbers = expectedClean.match(/\d+/g)
        if (actualNumbers && expectedNumbers) {
            const actualSum = actualNumbers.reduce((a, b) => a + parseInt(b), 0)
            const expectedSum = expectedNumbers.reduce((a, b) => a + parseInt(b), 0)
            if (actualSum === expectedSum && actualClean.includes('suma')) {
                return { passed: true, feedback: `Suma correcta: ${actualSum}` }
            }
        }
    }

    if (exerciseTitle.toLowerCase().includes('edad')) {
        const actualNumbers = actualClean.match(/\d+/g)
        const expectedNumbers = expectedClean.match(/\d+/g)
        if (actualNumbers && expectedNumbers) {
            const actualAge = parseInt(actualNumbers[actualNumbers.length - 1])
            const expectedAge = parseInt(expectedNumbers[expectedNumbers.length - 1])
            if (actualAge === expectedAge && (actualClean.includes('año') || actualClean.includes('edad') || actualClean.includes('tienes'))) {
                return { passed: true, feedback: `Edad correcta: ${actualAge} años` }
            }
        }
    }

    return { passed: false, feedback: `Esperado: "${expected.trim()}", obtenido: "${actual.trim()}"` }
}

function runJavaScriptTests(code, tests, exerciseTitle) {
    return tests.map((test, index) => {
        try {
            const logs = []
            const mockConsole = {
                log: (...args) => logs.push(args.map(formatValue).join(' ')),
                error: (...args) => logs.push(args.map(formatValue).join(' ')),
                warn: (...args) => logs.push(args.map(formatValue).join(' '))
            }

            let testCode = code
            let actualOutput = ''

            if (test.input && typeof test.input === 'object') {
                const argsStr = JSON.stringify(test.input)
                testCode += `\n;console.log(JSON.stringify(main(${argsStr})))`
            }

            const runner = new Function('console', 'prompt', 'alert', `'use strict';\n${testCode}`)
            const result = runner(mockConsole, () => '', () => {})

            actualOutput = logs.join('\n').trim()

            if (!actualOutput && result !== undefined) {
                actualOutput = formatValue(result).trim()
            }

            const validation = validateOutput(actualOutput, test.expectedOutput, exerciseTitle)

            return {
                name: test.name,
                passed: validation.passed,
                expected: test.expectedOutput.trim(),
                actual: actualOutput,
                feedback: validation.feedback,
                isHidden: test.isHidden
            }
        } catch (error) {
            return {
                name: test.name,
                passed: false,
                expected: test.expectedOutput.trim(),
                actual: error.message,
                feedback: `Error de ejecución: ${error.message}`,
                isHidden: test.isHidden
            }
        }
    })
}

function runPythonTestsSync(code, tests, exerciseTitle) {
    return tests.map((test) => {
        try {
            let fullCode = code

            if (test.input && typeof test.input === 'object') {
                fullCode += `\nprint(${Object.values(test.input).join(', ')})`
            }

            const result = executePythonSimple(fullCode)
            const validation = validateOutput(result, test.expectedOutput, exerciseTitle)

            return {
                name: test.name,
                passed: validation.passed,
                expected: test.expectedOutput.trim(),
                actual: result.trim(),
                feedback: validation.feedback,
                isHidden: test.isHidden
            }
        } catch (error) {
            return {
                name: test.name,
                passed: false,
                expected: test.expectedOutput.trim(),
                actual: error.message,
                feedback: `Error de ejecución: ${error.message}`,
                isHidden: test.isHidden
            }
        }
    })
}

function executePythonSimple(code) {
    const lines = code.split('\n')
    let vars = {}
    let output = []

    function evaluateExpr(expr) {
        expr = expr.trim()

        if (expr.startsWith('f"') || expr.startsWith("f'")) {
            let str = expr.slice(2, -1)
            str = str.replace(/\{([^}]+)\}/g, (_, key) => {
                const val = evaluateExpr(key)
                return val !== undefined ? val : `{${key}}`
            })
            return str
        }

        if ((expr.startsWith('"') && expr.endsWith('"')) || (expr.startsWith("'") && expr.endsWith("'"))) {
            return expr.slice(1, -1)
        }

        if (/^-?\d+$/.test(expr)) return parseInt(expr)
        if (/^-?\d+\.\d+$/.test(expr)) return parseFloat(expr)

        if (vars[expr] !== undefined) return vars[expr]

        const mathMatch = expr.match(/^(.+?)\s*([\+\-\*\/\%])\s*(.+)$/)
        if (mathMatch) {
            const a = evaluateExpr(mathMatch[1])
            const b = evaluateExpr(mathMatch[3])
            const op = mathMatch[2]
            if (op === '+') return a + b
            if (op === '-') return a - b
            if (op === '*') return a * b
            if (op === '/') return Math.floor(a / b)
            if (op === '%') return a % b
        }

        return expr
    }

    function executeBlock(blockLines, indent) {
        let i = 0
        while (i < blockLines.length) {
            const line = blockLines[i]
            const trimmed = line.trim()

            if (!trimmed || trimmed.startsWith('#')) {
                i++
                continue
            }

            const currentIndent = line.search(/\S/)
            if (currentIndent < indent) break

            const printMatch = trimmed.match(/^print\((.+)\)$/)
            if (printMatch) {
                output.push(String(evaluateExpr(printMatch[1])))
                i++
                continue
            }

            const assignMatch = trimmed.match(/^(\w+)\s*=\s*(.+)$/)
            if (assignMatch) {
                vars[assignMatch[1]] = evaluateExpr(assignMatch[2])
                i++
                continue
            }

            const forMatch = trimmed.match(/^for\s+(\w+)\s+in\s+range\((.+)\)\s*:$/)
            if (forMatch) {
                const varName = forMatch[1]
                const rangeArgs = forMatch[2].split(',').map(a => parseInt(evaluateExpr(a.trim())))
                const start = rangeArgs.length > 1 ? rangeArgs[0] : 0
                const end = rangeArgs.length > 1 ? rangeArgs[1] : rangeArgs[0]

                let blockEnd = i + 1
                while (blockEnd < blockLines.length) {
                    const nextLine = blockLines[blockEnd]
                    const nextTrimmed = nextLine.trim()
                    if (!nextTrimmed || nextTrimmed.startsWith('#')) {
                        blockEnd++
                        continue
                    }
                    const nextIndent = nextLine.search(/\S/)
                    if (nextIndent <= currentIndent) break
                    blockEnd++
                }

                const blockBody = blockLines.slice(i + 1, blockEnd)
                for (let j = start; j < end; j++) {
                    vars[varName] = j
                    executeBlock(blockBody, currentIndent + 4)
                }

                i = blockEnd
                continue
            }

            const ifMatch = trimmed.match(/^if\s+(.+)\s*:$/)
            if (ifMatch) {
                const condition = ifMatch[1]
                let blockEnd = i + 1
                while (blockEnd < blockLines.length) {
                    const nextLine = blockLines[blockEnd]
                    const nextTrimmed = nextLine.trim()
                    if (!nextTrimmed || nextTrimmed.startsWith('#')) {
                        blockEnd++
                        continue
                    }
                    const nextIndent = nextLine.search(/\S/)
                    if (nextIndent <= currentIndent) break
                    blockEnd++
                }

                const ifBody = blockLines.slice(i + 1, blockEnd)
                let elseBody = []
                let hasElse = false

                if (blockEnd < blockLines.length) {
                    const elseLine = blockLines[blockEnd].trim()
                    if (elseLine === 'else:') {
                        hasElse = true
                        let elseEnd = blockEnd + 1
                        while (elseEnd < blockLines.length) {
                            const nextLine = blockLines[elseEnd]
                            const nextTrimmed = nextLine.trim()
                            if (!nextTrimmed || nextTrimmed.startsWith('#')) {
                                elseEnd++
                                continue
                            }
                            const nextIndent = nextLine.search(/\S/)
                            if (nextIndent <= currentIndent) break
                            elseEnd++
                        }
                        elseBody = blockLines.slice(blockEnd + 1, elseEnd)
                        blockEnd = elseEnd
                    }
                }

                const condResult = evaluateCondition(condition, vars, evaluateExpr)
                if (condResult) {
                    executeBlock(ifBody, currentIndent + 4)
                } else if (hasElse) {
                    executeBlock(elseBody, currentIndent + 4)
                }

                i = blockEnd
                continue
            }

            i++
        }
    }

    executeBlock(lines, 0)
    return output.join('\n')
}

function evaluateCondition(condition, vars, evaluateExpr) {
    condition = condition.trim()

    const compMatch = condition.match(/^(.+?)\s*(==|!=|<=|>=|<|>)\s*(.+)$/)
    if (compMatch) {
        const a = evaluateExpr(compMatch[1])
        const b = evaluateExpr(compMatch[3])
        const op = compMatch[2]
        if (op === '==') return a == b
        if (op === '!=') return a != b
        if (op === '<=') return a <= b
        if (op === '>=') return a >= b
        if (op === '<') return a < b
        if (op === '>') return a > b
    }

    return Boolean(evaluateExpr(condition))
}

function normalizeSQL(sql) {
    return sql
        .toLowerCase()
        .replace(/;$/g, '')
        .replace(/\s+/g, ' ')
        .replace(/\(\s/g, '(')
        .replace(/\s\)/g, ')')
        .trim()
}

function runSQLTests(code, tests) {
    return tests.map((test) => {
        try {
            const userNormalized = normalizeSQL(code)
            const expectedNormalized = normalizeSQL(test.expectedOutput)
            const passed = userNormalized === expectedNormalized

            return {
                name: test.name,
                passed,
                expected: test.expectedOutput.trim(),
                actual: code.trim(),
                feedback: passed ? 'Consulta correcta' : 'La consulta no coincide con la solución esperada. Revisa la sintaxis y la lógica.',
                isHidden: test.isHidden
            }
        } catch (error) {
            return {
                name: test.name,
                passed: false,
                expected: test.expectedOutput.trim(),
                actual: code.trim(),
                feedback: `Error: ${error.message}`,
                isHidden: test.isHidden
            }
        }
    })
}

const formatValue = (value) => {
    if (typeof value === 'string') return value
    if (typeof value === 'number' || typeof value === 'boolean') return String(value)
    if (value == null) return ''
    try { return JSON.stringify(value) } catch { return String(value) }
}

export {
    listarEjercicios,
    obtenerEjercicio,
    ejecutarCodigo
}