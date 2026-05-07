import { randomUUID } from "node:crypto";

const MAX_ITEMS = 10;
const bucket = new Map();

function getSessionItems(sessionId) {
  if (!bucket.has(sessionId)) {
    bucket.set(sessionId, []);
  }
  return bucket.get(sessionId);
}

export function createHistoryItem(sessionId, expression, result) {
  const item = {
    id: randomUUID(),
    expression,
    result,
    timestamp: new Date().toISOString()
  };
  const items = getSessionItems(sessionId);
  items.unshift(item);
  if (items.length > MAX_ITEMS) items.length = MAX_ITEMS;
  return item;
}

export function listHistory(sessionId) {
  return [...getSessionItems(sessionId)];
}

export function clearHistory(sessionId) {
  bucket.set(sessionId, []);
  return true;
}
