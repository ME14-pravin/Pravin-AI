export default function ModeToggle({ angleMode, onToggle }) {
  return (
    <div className="mode-toggle" role="group" aria-label="Angle mode">
      <button
        type="button"
        className={angleMode === "DEG" ? "is-active" : ""}
        onClick={() => onToggle("DEG")}
      >
        DEG
      </button>
      <button
        type="button"
        className={angleMode === "RAD" ? "is-active" : ""}
        onClick={() => onToggle("RAD")}
      >
        RAD
      </button>
    </div>
  );
}
