// Función para agregar valores a la pantalla
function appendToDisplay(value) {
    const display = document.getElementById('result');
    const currentValue = display.value;
    
    // Evitar múltiples puntos decimales en un mismo número
    if (value === '.') {
        const lastNumber = currentValue.split(/[\+\-\*\/]/).pop();
        if (lastNumber.includes('.')) {
            return;
        }
    }
    
    // Evitar múltiples operadores consecutivos
    const lastChar = currentValue.slice(-1);
    const operators = ['+', '-', '*', '/'];
    
    if (operators.includes(value) && operators.includes(lastChar)) {
        display.value = currentValue.slice(0, -1) + value;
        return;
    }
    
    display.value += value;
}

// Función para limpiar la pantalla
function clearDisplay() {
    document.getElementById('result').value = '';
}

// Función para eliminar el último carácter
function deleteLast() {
    const display = document.getElementById('result');
    display.value = display.value.slice(0, -1);
}

// Función para calcular el resultado
function calculate() {
    const display = document.getElementById('result');
    let expression = display.value;
    
    // Reemplazar el símbolo de multiplicación para evaluación
    expression = expression.replace(/×/g, '*');
    
    try {
        // Validar expresión
        if (!isValidExpression(expression)) {
            throw new Error('Expresión inválida');
        }
        
        // Evaluar la expresión con jerarquía de operaciones
        const result = evaluateExpression(expression);
        
        // Mostrar resultado con formato adecuado
        display.value = formatResult(result);
    } catch (error) {
        display.value = 'Error';
        setTimeout(() => {
            display.value = expression;
        }, 1500);
    }
}

// Función para validar la expresión
function isValidExpression(expr) {
    // No permitir expresiones vacías
    if (expr.trim() === '') return false;
    
    // No permitir que termine con operador
    const lastChar = expr.slice(-1);
    const operators = ['+', '-', '*', '/'];
    if (operators.includes(lastChar)) return false;
    
    // Verificar paréntesis balanceados (si se implementaran)
    // Por ahora, solo verificamos que no haya caracteres inválidos
    const validChars = /^[0-9+\-*/. ]+$/;
    return validChars.test(expr);
}

// Función para evaluar la expresión con jerarquía de operaciones
function evaluateExpression(expr) {
    // Eliminar espacios
    expr = expr.replace(/\s/g, '');
    
    // Función auxiliar para manejar operaciones con números negativos
    const tokens = tokenize(expr);
    const rpn = shuntingYard(tokens);
    return evaluateRPN(rpn);
}

// Tokenizar la expresión
function tokenize(expr) {
    const tokens = [];
    let currentToken = '';
    
    for (let i = 0; i < expr.length; i++) {
        const char = expr[i];
        
        if (isOperator(char) || char === '(' || char === ')') {
            if (currentToken !== '') {
                tokens.push(currentToken);
                currentToken = '';
            }
            tokens.push(char);
        } else {
            currentToken += char;
        }
    }
    
    if (currentToken !== '') {
        tokens.push(currentToken);
    }
    
    return tokens;
}

// Algoritmo Shunting Yard para convertir a notación polaca inversa (RPN)
function shuntingYard(tokens) {
    const output = [];
    const operators = [];
    
    const precedence = {
        '+': 1,
        '-': 1,
        '*': 2,
        '/': 2
    };
    
    for (let token of tokens) {
        if (!isOperator(token)) {
            output.push(token);
        } else {
            while (operators.length > 0 && 
                   precedence[operators[operators.length - 1]] >= precedence[token]) {
                output.push(operators.pop());
            }
            operators.push(token);
        }
    }
    
    while (operators.length > 0) {
        output.push(operators.pop());
    }
    
    return output;
}

// Evaluar notación polaca inversa (RPN)
function evaluateRPN(rpn) {
    const stack = [];
    
    for (let token of rpn) {
        if (!isOperator(token)) {
            stack.push(parseFloat(token));
        } else {
            const b = stack.pop();
            const a = stack.pop();
            
            switch (token) {
                case '+':
                    stack.push(a + b);
                    break;
                case '-':
                    stack.push(a - b);
                    break;
                case '*':
                    stack.push(a * b);
                    break;
                case '/':
                    if (b === 0) throw new Error('División por cero');
                    stack.push(a / b);
                    break;
            }
        }
    }
    
    return stack[0];
}

// Verificar si un token es un operador
function isOperator(token) {
    return ['+', '-', '*', '/'].includes(token);
}

// Formatear el resultado
function formatResult(result) {
    // Redondear a 10 decimales para evitar errores de punto flotante
    const rounded = Math.round(result * 10000000000) / 10000000000;
    
    // Si es un número entero, mostrar sin decimales
    if (rounded % 1 === 0) {
        return rounded.toString();
    }
    
    // Mostrar con decimales
    return rounded.toString();
}

// Manejo de eventos de teclado
document.addEventListener('keydown', function(event) {
    const key = event.key;
    const display = document.getElementById('result');
    
    if (key >= '0' && key <= '9') {
        appendToDisplay(key);
    } else if (key === '.') {
        appendToDisplay('.');
    } else if (key === '+') {
        appendToDisplay('+');
    } else if (key === '-') {
        appendToDisplay('-');
    } else if (key === '*') {
        appendToDisplay('*');
    } else if (key === '/') {
        event.preventDefault();
        appendToDisplay('/');
    } else if (key === 'Enter' || key === '=') {
        calculate();
    } else if (key === 'Escape' || key === 'c' || key === 'C') {
        clearDisplay();
    } else if (key === 'Backspace') {
        deleteLast();
    }
});