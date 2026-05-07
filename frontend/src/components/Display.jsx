import { formatDisplay } from "../utils/formatDisplay";

export default function Display({ expression, result, error, angleMode, memoryValue }) {
  return (
    <section className="display" aria-live="polite">
      <div className="display-meta">
        <span>Mode: {angleMode}</span>
        <span>Memory: {formatDisplay(memoryValue)}</span>
      </div>
      <div className="display-expression">{expression || "0"}</div>
      <div className={`display-result ${error ? "is-error" : ""}`}>
        {error ? error : formatDisplay(result)}
      </div>
    </section>
  );
}
