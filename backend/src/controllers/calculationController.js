import { calculate } from "../services/calculationService.js";

export function postCalculate(req, res, next) {
  try {
    const data = calculate({
      expression: req.body?.expression,
      angleMode: req.body?.angleMode,
      sessionId: req.calcSessionId
    });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
