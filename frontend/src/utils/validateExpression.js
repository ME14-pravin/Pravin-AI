const operators = ["+", "-", "*", "/", "^"];

export function isEmptyExpression(expression) {
  return expression === null || expression === undefined || String(expression).trim() === "";
}

export function sanitizeAppend(expression, nextToken) {
  const current = expression || "";
  if (!current) return nextToken;

  const lastChar = current[current.length - 1];
  if (operators.includes(lastChar) && operators.includes(nextToken)) {
    return `${current.slice(0, -1)}${nextToken}`;
  }
  return `${current}${nextToken}`;
}
