import { clearHistory, listHistory } from "../services/historyService.js";

export function getHistory(req, res) {
  res.json({
    success: true,
    data: { items: listHistory(req.calcSessionId) }
  });
}

export function deleteHistory(req, res) {
  clearHistory(req.calcSessionId);
  res.json({
    success: true,
    data: { cleared: true }
  });
}
