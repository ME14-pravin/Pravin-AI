import { useCallback, useEffect, useState } from "react";
import Display from "./Display";
import ButtonGrid from "./ButtonGrid";
import ModeToggle from "./ModeToggle";
import HistoryPanel from "./HistoryPanel";
import { isEmptyExpression, sanitizeAppend } from "../utils/validateExpression";
import { useKeyboardInput } from "../hooks/useKeyboardInput";

export default function Calculator() {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("0");
  const [error, setError] = useState("");
  const [angleMode, setAngleMode] = useState("DEG");
  const [memoryValue, setMemoryValue] = useState(0);
  const [historyItems, setHistoryItems] = useState([]);

  const loadHistory = useCallback(async () => {
    const response = await fetch("/api/history", { credentials: "include" });
    const payload = await response.json();
    if (payload.success) setHistoryItems(payload.data.items);
  }, []);

  useEffect(() => {
    loadHistory().catch(() => undefined);
  }, [loadHistory]);

  const evaluate = useCallback(async () => {
    if (isEmptyExpression(expression)) {
      setError("Expression is required.");
      return;
    }
    setError("");
    const response = await fetch("/api/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ expression, angleMode })
    });
    const payload = await response.json();
    if (!payload.success) {
      setError(payload.error?.message || "Calculation failed.");
      return;
    }
    setResult(payload.data.result);
    setHistoryItems((prev) => [payload.data.historyItem, ...prev].slice(0, 10));
  }, [angleMode, expression]);

  const handleAction = useCallback((token) => {
    setError("");
    if (token === "CLEAR") {
      setExpression("");
      setResult("0");
      return;
    }
    if (token === "BACK") {
      setExpression((prev) => prev.slice(0, -1));
      return;
    }
    if (token === "=") {
      evaluate().catch(() => setError("Unable to evaluate."));
      return;
    }
    if (token === "MC") {
      setMemoryValue(0);
      return;
    }
    if (token === "MR") {
      setExpression((prev) => `${prev}${memoryValue}`);
      return;
    }
    if (token === "M+") {
      setMemoryValue((prev) => prev + Number(result || 0));
      return;
    }
    if (token === "M-") {
      setMemoryValue((prev) => prev - Number(result || 0));
      return;
    }
    if (token === "±") {
      setExpression((prev) => (prev.startsWith("-") ? prev.slice(1) : `-${prev || "0"}`));
      return;
    }
    setExpression((prev) => sanitizeAppend(prev, token));
  }, [evaluate, memoryValue, result]);

  useKeyboardInput(handleAction);

  const clearHistory = async () => {
    await fetch("/api/history", {
      method: "DELETE",
      credentials: "include"
    });
    setHistoryItems([]);
  };

  return (
    <div className="calculator-page">
      <main className="calculator-shell">
        <ModeToggle angleMode={angleMode} onToggle={setAngleMode} />
        <Display
          expression={expression}
          result={result}
          error={error}
          angleMode={angleMode}
          memoryValue={memoryValue}
        />
        <ButtonGrid onAction={handleAction} />
      </main>
      <HistoryPanel
        items={historyItems}
        onUseItem={(item) => setExpression(item.expression)}
        onClear={() => clearHistory().catch(() => undefined)}
      />
    </div>
  );
}
