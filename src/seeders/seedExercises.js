import Exercise from '../models/Exercise.js'

const exercises = [
    // ========================
    // PYTHON
    // ========================
    {
        title: 'Saludar al usuario',
        description: 'Crea una variable llamada nombre y muestra un saludo personalizado en pantalla usando print().',
        language: 'python',
        difficulty: 'muy_facil',
        goal: 'Practicar variables y print()',
        hint: 'Define una variable nombre = "tu_nombre" y luego usa print() para mostrar un mensaje.',
        starterCode: '# Define la variable nombre\nnombre = ""\n\n# Muestra el saludo en pantalla\n',
        tests: [
            { name: 'Define variable nombre', input: null, expectedOutput: 'Hola, Ana', isHidden: false },
            { name: 'Usa print() correctamente', input: null, expectedOutput: 'Hola, Ana', isHidden: true }
        ],
        order: 1
    },
    {
        title: 'Par o impar',
        description: 'Define un número y muestra si es par o impar usando el operador módulo (%).',
        language: 'python',
        difficulty: 'facil',
        goal: 'Usar condicionales if / else',
        hint: 'Usa el operador % para obtener el resto de la división. Si numero % 2 == 0, es par.',
        starterCode: '# Define un número\nnumero = 7\n\n# Determina si es par o impar e imprime el resultado\n',
        tests: [
            { name: 'Detecta número impar', input: null, expectedOutput: '7 es impar', isHidden: false },
            { name: 'Detecta número par', input: null, expectedOutput: '8 es par', isHidden: true }
        ],
        order: 2
    },
    {
        title: 'Contar del 1 al 5',
        description: 'Imprime los números del 1 al 5, uno por línea, usando un bucle for con range().',
        language: 'python',
        difficulty: 'facil',
        goal: 'Practicar bucle for con range()',
        hint: 'Usa for i in range(1, 6): y luego print(i) dentro del bucle.',
        starterCode: '# Usa un bucle for para imprimir los números del 1 al 5\n',
        tests: [
            { name: 'Imprime del 1 al 5', input: null, expectedOutput: '1\n2\n3\n4\n5', isHidden: false }
        ],
        order: 3
    },
    {
        title: 'Suma de dos números',
        description: 'Crea dos variables numéricas y muestra la suma de ambas con un mensaje descriptivo.',
        language: 'python',
        difficulty: 'muy_facil',
        goal: 'Practicar operaciones aritméticas básicas',
        hint: 'Usa print() con f-string para mostrar el resultado: print(f"La suma es: {a + b}")',
        starterCode: '# Define dos números\na = 5\nb = 3\n\n# Calcula la suma y muestra el resultado\n',
        tests: [
            { name: 'Suma correcta', input: null, expectedOutput: 'La suma es: 8', isHidden: false }
        ],
        order: 4
    },
    {
        title: 'Calculadora de edad',
        description: 'Dado tu año de nacimiento y el año actual, calcula y muestra tu edad.',
        language: 'python',
        difficulty: 'medio',
        goal: 'Practicar variables, operaciones y f-strings',
        hint: 'Resta el año de nacimiento al año actual para obtener la edad.',
        starterCode: '# Define tu año de nacimiento y el año actual\nanio_nacimiento = 2000\nanio_actual = 2025\n\n# Calcula la edad y muestra el resultado\n',
        tests: [
            { name: 'Calcula edad correctamente', input: null, expectedOutput: 'Tienes 25 años', isHidden: false }
        ],
        order: 5
    },

    // ========================
    // JAVASCRIPT
    // ========================
    {
        title: 'Saludar al usuario',
        description: 'Crea una variable llamada nombre y muestra un saludo personalizado en la consola usando console.log().',
        language: 'javascript',
        difficulty: 'muy_facil',
        goal: 'Practicar variables y console.log()',
        hint: 'Usa let nombre = "Ana"; y luego console.log("Hola, " + nombre);',
        starterCode: '// Define la variable nombre\nlet nombre = "";\n\n// Muestra el saludo en consola\n',
        tests: [
            { name: 'Define variable nombre', input: null, expectedOutput: 'Hola, Ana', isHidden: false },
            { name: 'Usa console.log() correctamente', input: null, expectedOutput: 'Hola, Ana', isHidden: true }
        ],
        order: 1
    },
    {
        title: 'Par o impar',
        description: 'Define un número y muestra si es par o impar usando el operador módulo (%).',
        language: 'javascript',
        difficulty: 'facil',
        goal: 'Usar condicionales if / else',
        hint: 'Usa numero % 2 === 0 para determinar si es par.',
        starterCode: '// Define un número\nconst numero = 7;\n\n// Determina si es par o impar e imprime el resultado\n',
        tests: [
            { name: 'Detecta número impar', input: null, expectedOutput: '7 es impar', isHidden: false },
            { name: 'Detecta número par', input: null, expectedOutput: '8 es par', isHidden: true }
        ],
        order: 2
    },
    {
        title: 'Contar del 1 al 5',
        description: 'Imprime los números del 1 al 5, uno por línea, usando un bucle for.',
        language: 'javascript',
        difficulty: 'facil',
        goal: 'Practicar bucle for',
        hint: 'Usa for (let i = 1; i <= 5; i++) { console.log(i); }',
        starterCode: '// Usa un bucle for para imprimir los números del 1 al 5\n',
        tests: [
            { name: 'Imprime del 1 al 5', input: null, expectedOutput: '1\n2\n3\n4\n5', isHidden: false }
        ],
        order: 3
    },
    {
        title: 'Función de saludo',
        description: 'Crea una función llamada saludar que reciba un nombre y devuelva un saludo personalizado.',
        language: 'javascript',
        difficulty: 'medio',
        goal: 'Practicar funciones con parámetros y retorno',
        hint: 'Declara function saludar(nombre) { return "Hola, " + nombre; } y luego imprime el resultado.',
        starterCode: '// Crea la función saludar\n\n// Prueba la función imprimiendo el resultado\n',
        tests: [
            { name: 'Función retorna saludo', input: null, expectedOutput: 'Hola, Ana', isHidden: false }
        ],
        order: 4
    },
    {
        title: 'Suma de un arreglo',
        description: 'Dado un arreglo de números, calcula y muestra la suma total de sus elementos.',
        language: 'javascript',
        difficulty: 'medio',
        goal: 'Practicar arrays y bucles',
        hint: 'Usa un bucle for o reduce para sumar todos los elementos.',
        starterCode: 'const numeros = [1, 2, 3, 4, 5];\n\n// Calcula la suma total e imprímela\n',
        tests: [
            { name: 'Suma correctamente', input: null, expectedOutput: 'La suma es: 15', isHidden: false }
        ],
        order: 5
    }
]

const seedExercises = async () => {
    try {
        const count = await Exercise.countDocuments()
        if (count === 0) {
            await Exercise.insertMany(exercises)
            console.log('Ejercicios insertados correctamente')
        } else {
            console.log('Los ejercicios ya existen en la base de datos')
        }
    } catch (error) {
        console.error('Error al insertar ejercicios:', error)
    }
}

export default seedExercises