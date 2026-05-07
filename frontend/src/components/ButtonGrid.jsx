const rows = [
  ["MC", "MR", "M+", "M-", "CLEAR"],
  ["sin(", "cos(", "tan(", "sqrt(", "BACK"],
  ["log(", "ln(", "(", ")", "^"],
  ["7", "8", "9", "/", "%"],
  ["4", "5", "6", "*", "±"],
  ["1", "2", "3", "-", "pi"],
  ["0", ".", "e", "+", "="]
];

export default function ButtonGrid({ onAction }) {
  return (
    <div className="button-grid">
      {rows.flat().map((token) => (
        <button
          key={token}
          type="button"
          className={token === "=" ? "equals" : ""}
          onClick={() => onAction(token)}
          aria-label={token}
        >
          {token}
        </button>
      ))}
    </div>
  );
}
