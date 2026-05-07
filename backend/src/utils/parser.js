const FUNCTIONS = new Set(["sin", "cos", "tan", "sqrt", "log", "ln"]);
const CONSTANTS = {
  pi: Math.PI,
  e: Math.E
};

export class CalculationError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = "CalculationError";
    this.code = code;
    this.status = status;
  }
}

function toRadians(value, angleMode) {
  return angleMode === "DEG" ? (value * Math.PI) / 180 : value;
}

function isNumericToken(token) {
  return token && token.type === "number";
}

function tokenize(input) {
  const expression = input.toLowerCase().replace(/\s+/g, "").replaceAll("π", "pi");
  if (!expression) {
    throw new CalculationError("EMPTY_EXPRESSION", "Expression is empty.", 400);
  }
  if (!/^[0-9+\-*/^().,%a-z]+$/.test(expression)) {
    throw new CalculationError("INVALID_EXPRESSION", "Expression contains unsupported characters.", 400);
  }

  const tokens = [];
  let i = 0;

  while (i < expression.length) {
    const char = expression[i];
    if (/[0-9.]/.test(char)) {
      let start = i;
      let dotCount = char === "." ? 1 : 0;
      i += 1;
      while (i < expression.length && /[0-9.]/.test(expression[i])) {
        if (expression[i] === ".") dotCount += 1;
        if (dotCount > 1) {
          throw new CalculationError("INVALID_EXPRESSION", "Invalid decimal number.", 400);
        }
        i += 1;
      }
      tokens.push({ type: "number", value: Number(expression.slice(start, i)) });
      continue;
    }

    if (/[a-z]/.test(char)) {
      const start = i;
      i += 1;
      while (i < expression.length && /[a-z]/.test(expression[i])) i += 1;
      const word = expression.slice(start, i);
      if (FUNCTIONS.has(word)) {
        tokens.push({ type: "func", value: word });
        continue;
      }
      if (Object.hasOwn(CONSTANTS, word)) {
        tokens.push({ type: "number", value: CONSTANTS[word] });
        continue;
      }
      throw new CalculationError("UNSUPPORTED_OPERATION", `Unsupported token: ${word}`, 400);
    }

    if ("+-*/^(),%".includes(char)) {
      tokens.push({ type: "op", value: char });
      i += 1;
      continue;
    }

    throw new CalculationError("INVALID_EXPRESSION", "Could not parse expression.", 400);
  }

  return tokens;
}

function evaluateFunction(name, value, angleMode) {
  if (name === "sqrt") {
    if (value < 0) throw new CalculationError("NEGATIVE_SQRT", "Square root of a negative number is invalid.", 422);
    return Math.sqrt(value);
  }
  if (name === "log") {
    if (value <= 0) throw new CalculationError("INVALID_LOG_INPUT", "log(x) requires x > 0.", 422);
    return Math.log10(value);
  }
  if (name === "ln") {
    if (value <= 0) throw new CalculationError("INVALID_LOG_INPUT", "ln(x) requires x > 0.", 422);
    return Math.log(value);
  }

  const input = toRadians(value, angleMode);
  if (name === "sin") return Math.sin(input);
  if (name === "cos") return Math.cos(input);
  if (name === "tan") return Math.tan(input);

  throw new CalculationError("UNSUPPORTED_OPERATION", `Unsupported function: ${name}`, 400);
}

export function evaluateExpression(rawExpression, angleMode = "DEG") {
  const tokens = tokenize(rawExpression);
  let index = 0;

  function peek() {
    return tokens[index] ?? null;
  }

  function consume(expected) {
    const token = tokens[index];
    if (!token || (expected && token.value !== expected)) {
      throw new CalculationError("INVALID_EXPRESSION", "Malformed expression.", 400);
    }
    index += 1;
    return token;
  }

  function parsePrimary() {
    const token = peek();
    if (!token) throw new CalculationError("INVALID_EXPRESSION", "Unexpected end of expression.", 400);

    if (token.type === "number") {
      consume();
      let value = token.value;
      if (peek()?.value === "%") {
        consume("%");
        value = value / 100;
      }
      return value;
    }

    if (token.value === "(") {
      consume("(");
      const value = parseExpression();
      consume(")");
      if (peek()?.value === "%") {
        consume("%");
        return value / 100;
      }
      return value;
    }

    if (token.type === "func") {
      const fn = consume().value;
      consume("(");
      const arg = parseExpression();
      consume(")");
      let value = evaluateFunction(fn, arg, angleMode);
      if (peek()?.value === "%") {
        consume("%");
        value = value / 100;
      }
      return value;
    }

    throw new CalculationError("INVALID_EXPRESSION", "Invalid expression token.", 400);
  }

  function parseUnary() {
    const token = peek();
    if (token?.value === "+") {
      consume("+");
      return parseUnary();
    }
    if (token?.value === "-") {
      consume("-");
      return -parseUnary();
    }
    return parsePrimary();
  }

  function parsePower() {
    let left = parseUnary();
    while (peek()?.value === "^") {
      consume("^");
      const right = parseUnary();
      left = left ** right;
    }
    return left;
  }

  function parseFactor() {
    let left = parsePower();
    while (peek()?.value === "*" || peek()?.value === "/") {
      const op = consume().value;
      const right = parsePower();
      if (op === "*") left *= right;
      if (op === "/") {
        if (right === 0) throw new CalculationError("DIVISION_BY_ZERO", "Division by zero is not allowed.", 422);
        left /= right;
      }
    }
    return left;
  }

  function parseExpression() {
    let left = parseFactor();
    while (peek()?.value === "+" || peek()?.value === "-") {
      const op = consume().value;
      const right = parseFactor();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  const result = parseExpression();
  if (index !== tokens.length) {
    throw new CalculationError("INVALID_EXPRESSION", "Unexpected trailing tokens.", 400);
  }
  if (!Number.isFinite(result)) {
    throw new CalculationError("UNSUPPORTED_OPERATION", "Expression produced a non-finite result.", 422);
  }

  return Number(result.toFixed(10));
}
