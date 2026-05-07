export default function HistoryPanel({ items, onUseItem, onClear }) {
  return (
    <aside className="history-panel">
      <div className="history-header">
        <h2>History</h2>
        <button type="button" onClick={onClear}>Clear</button>
      </div>
      <ul>
        {items.length === 0 ? <li className="empty">No calculations yet.</li> : null}
        {items.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => onUseItem(item)}>
              <span>{item.expression}</span>
              <strong>{item.result}</strong>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
