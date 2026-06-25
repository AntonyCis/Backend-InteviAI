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
    {
        title: 'Invertir una cadena',
        description: 'Escribe una función que reciba una cadena de texto y la devuelva invertida. No está permitido usar slicing ([::-1]) ni el método reverse(). Debes implementar la lógica manualmente con un bucle.',
        language: 'python',
        difficulty: 'dificil',
        goal: 'Practicar bucles, strings y lógica de inversión',
        hint: 'Itera sobre la cadena original desde el último carácter hasta el primero y ve concatenando.',
        starterCode: 'def invertir_cadena(cadena):\n    # Escribe tu código aquí\n    pass\n\nprint(invertir_cadena("entrevista"))\n',
        tests: [
            { name: 'Invierte "entrevista"', input: null, expectedOutput: 'atsiviertne', isHidden: false },
            { name: 'Invierte "python"', input: null, expectedOutput: 'nohtyp', isHidden: true },
            { name: 'Cadena vacía', input: null, expectedOutput: '', isHidden: true }
        ],
        order: 6
    },
    {
        title: 'Números primos',
        description: 'Imprime todos los números primos desde 2 hasta un número N dado. Define N = 50. Un número primo solo es divisible por 1 y por sí mismo.',
        language: 'python',
        difficulty: 'dificil',
        goal: 'Practicar bucles anidados y lógica matemática',
        hint: 'Para cada número desde 2 hasta N, verifica si es divisible por algún número entre 2 y su raíz cuadrada.',
        starterCode: 'N = 50\n\n# Encuentra e imprime todos los primos hasta N\n',
        tests: [
            { name: 'Primos hasta 50', input: null, expectedOutput: '2\n3\n5\n7\n11\n13\n17\n19\n23\n29\n31\n37\n41\n43\n47', isHidden: false }
        ],
        order: 7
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
    },
    {
        title: 'Palíndromo',
        description: 'Crea una función llamada esPalindromo que reciba una cadena de texto y devuelva true si es un palíndromo (se lee igual al derecho y al revés), ignorando mayúsculas, espacios y signos de puntuación. Prueba con "Anita lava la tina".',
        language: 'javascript',
        difficulty: 'dificil',
        goal: 'Practicar manipulación de strings, expresiones regulares y lógica',
        hint: 'Usa toLowerCase(), replace() con regex para limpiar la cadena, luego divide en array, invierte y une.',
        starterCode: 'function esPalindromo(cadena) {\n    // Escribe tu código aquí\n    \n}\n\nconsole.log(esPalindromo("Anita lava la tina"));\n',
        tests: [
            { name: '"Anita lava la tina"', input: null, expectedOutput: 'true', isHidden: false },
            { name: '"Hola mundo"', input: null, expectedOutput: 'false', isHidden: true },
            { name: '"Somos o no somos"', input: null, expectedOutput: 'true', isHidden: true }
        ],
        order: 6
    },
    {
        title: 'Factorial recursivo',
        description: 'Escribe una función recursiva llamada factorial que calcule el factorial de un número n. El factorial de n (n!) es el producto de todos los enteros positivos desde 1 hasta n. Prueba con factorial(7).',
        language: 'javascript',
        difficulty: 'dificil',
        goal: 'Practicar recursividad y funciones',
        hint: 'El caso base es factorial(0) = 1. Para n > 0, factorial(n) = n * factorial(n - 1).',
        starterCode: 'function factorial(n) {\n    // Escribe tu código aquí\n    \n}\n\nconsole.log(factorial(7));\n',
        tests: [
            { name: 'factorial(7)', input: null, expectedOutput: '5040', isHidden: false },
            { name: 'factorial(0)', input: null, expectedOutput: '1', isHidden: true },
            { name: 'factorial(5)', input: null, expectedOutput: '120', isHidden: true }
        ],
        order: 7
    },

    // ========================
    // SQL
    // ========================
    {
        title: 'Empleados con salario mayor al promedio',
        description: 'Dada una tabla `empleados` con las columnas: id, nombre, salario, departamento_id.\n\nEscribe una consulta SQL que muestre los nombres y salarios de los empleados cuyo salario sea mayor al salario promedio de todos los empleados.',
        language: 'sql',
        difficulty: 'dificil',
        goal: 'Practicar subconsultas y funciones agregadas',
        hint: 'Usa SELECT con una subconsulta: AVG(salario) para calcular el promedio.',
        starterCode: '-- Escribe tu consulta SQL aquí\n-- Tabla: empleados(id, nombre, salario, departamento_id)\n\n',
        tests: [
            { name: 'Consulta correcta con subconsulta', input: null, expectedOutput: 'SELECT nombre, salario FROM empleados WHERE salario > (SELECT AVG(salario) FROM empleados)', isHidden: false }
        ],
        order: 1
    },
    {
        title: 'Ventas totales por categoría',
        description: 'Dadas las tablas:\n- `productos(id, nombre, categoria, precio)`\n- `ventas(id, producto_id, cantidad, fecha)`\n\nEscribe una consulta SQL que muestre el nombre de la categoría y el monto total vendido (precio * cantidad), ordenado de mayor a menor.',
        language: 'sql',
        difficulty: 'dificil',
        goal: 'Practicar JOIN, GROUP BY, ORDER BY y funciones agregadas',
        hint: 'Usa INNER JOIN entre ventas y productos, agrupa por categoria y suma precio * cantidad.',
        starterCode: '-- Escribe tu consulta SQL aquí\n-- Tablas:\n--   productos(id, nombre, categoria, precio)\n--   ventas(id, producto_id, cantidad, fecha)\n\n',
        tests: [
            { name: 'JOIN con GROUP BY y ORDER BY', input: null, expectedOutput: 'SELECT p.categoria, SUM(v.cantidad * p.precio) AS total_vendido FROM ventas v JOIN productos p ON v.producto_id = p.id GROUP BY p.categoria ORDER BY total_vendido DESC', isHidden: false }
        ],
        order: 2
    },
    {
        title: 'Clientes que nunca han comprado',
        description: 'Dadas las tablas:\n- `clientes(id, nombre, email)`\n- `pedidos(id, cliente_id, total, fecha)`\n\nEscribe una consulta SQL que muestre el nombre y email de los clientes que nunca han realizado un pedido.',
        language: 'sql',
        difficulty: 'dificil',
        goal: 'Practicar LEFT JOIN o NOT IN / NOT EXISTS',
        hint: 'Usa LEFT JOIN y filtra WHERE pedidos.id IS NULL, o usa NOT EXISTS con una subconsulta.',
        starterCode: '-- Escribe tu consulta SQL aquí\n-- Tablas:\n--   clientes(id, nombre, email)\n--   pedidos(id, cliente_id, total, fecha)\n\n',
        tests: [
            { name: 'Clientes sin pedidos', input: null, expectedOutput: 'SELECT c.nombre, c.email FROM clientes c LEFT JOIN pedidos p ON c.id = p.cliente_id WHERE p.id IS NULL', isHidden: false }
        ],
        order: 3
    },
    {
        title: 'Departamento con mayor salario promedio',
        description: 'Dadas las tablas:\n- `departamentos(id, nombre)`\n- `empleados(id, nombre, salario, departamento_id)`\n\nEscribe una consulta SQL que muestre el nombre del departamento con el salario promedio más alto.',
        language: 'sql',
        difficulty: 'dificil',
        goal: 'Practicar JOIN, GROUP BY, funciones agregadas y subconsultas',
        hint: 'Calcula el AVG(salario) por departamento, ordena descendente y usa LIMIT 1.',
        starterCode: '-- Escribe tu consulta SQL aquí\n-- Tablas:\n--   departamentos(id, nombre)\n--   empleados(id, nombre, salario, departamento_id)\n\n',
        tests: [
            { name: 'Departamento con mayor salario promedio', input: null, expectedOutput: 'SELECT d.nombre, AVG(e.salario) AS salario_promedio FROM departamentos d JOIN empleados e ON d.id = e.departamento_id GROUP BY d.nombre ORDER BY salario_promedio DESC LIMIT 1', isHidden: false }
        ],
        order: 4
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

export { exercises }
export default seedExercises