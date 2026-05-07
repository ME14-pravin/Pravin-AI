import { evaluateExpression, CalculationError } from "../utils/parser.js";
import { createHistoryItem } from "./historyService.js";

export function calculate({ expression, angleMode, sessionId }) {
  if (expression === null || expression === undefined || String(expression).trim() === "") {
    throw new CalculationError("EMPTY_EXPRESSION", "Expression is required.", 400);
  }

  const normalizedMode = angleMode === "RAD" ? "RAD" : "DEG";
  const result = evaluateExpression(String(expression).trim(), normalizedMode);
  const historyItem = createHistoryItem(sessionId, String(expression).trim(), result);

  return {
    expression: String(expression).trim(),
    result,
    angleMode: normalizedMode,
    historyItem
  };
}
