import './Timeline.css';

const EVENT_LABELS = {
  WEBHOOK_RECEIVED: 'Webhook',
  RULE_EVALUATED: 'Rules',
  PDF_GENERATED: 'PDF',
  PRINT_TRIGGERED: 'Print sent',
  PRINT_RESULT: 'Print result',
  ORDER_IGNORED: 'Ignored',
  ORDER_UNIGNORED: 'Un-ignored',
  ORDER_CANCELLED: 'Cancelled',
  PRINT_CANCELLED: 'Print cancelled',
  PRINTER_VALIDATION_FAILED: 'Printer',
  MANUAL_PRINT_TRIGGERED: 'Manual print',
};

export function TimelineModal({ open, onClose, events, loading }) {
  if (!open) return null;

  return (
    <div className="tl-overlay" role="dialog" aria-modal="true" aria-label="Order history">
      <button type="button" className="tl-backdrop" onClick={onClose} aria-label="Close" />
      <div className="tl-panel">
        <div className="tl-header">
          <h2>History</h2>
          <button type="button" className="tl-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="tl-body">
          {loading && <p className="tl-muted">Loading…</p>}
          {!loading && (!events || events.length === 0) && <p className="tl-muted">No events yet.</p>}
          {!loading &&
            events &&
            events.map((ev) => (
              <div key={ev.id} className="tl-row">
                <div className="tl-dot" />
                <div className="tl-content">
                  <div className="tl-meta">
                    <span className="tl-type">{EVENT_LABELS[ev.event_type] || ev.event_type}</span>
                    {ev.department && <span className="tl-dept">{ev.department}</span>}
                    {ev.status && <span className="tl-status">{ev.status}</span>}
                  </div>
                  <p className="tl-msg">{ev.message}</p>
                  <time className="tl-time">{ev.timestamp}</time>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
