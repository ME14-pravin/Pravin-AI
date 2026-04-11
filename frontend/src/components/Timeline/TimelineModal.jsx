import { useEffect, useState } from 'react';
import { fetchTimeline } from '../../services/api.js';
import './TimelineModal.css';

export default function TimelineModal({ orderId, onClose }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchTimeline(orderId);
        if (!cancelled) setItems(res.data || []);
      } catch (e) {
        if (!cancelled) setError(e.message || 'Failed to load');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  return (
    <div className="tl-backdrop" role="dialog" aria-modal="true">
      <div className="tl-modal oma-surface">
        <div className="tl-modal__head">
          <h2>History</h2>
          <button type="button" className="tl-modal__close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="tl-modal__body">
          {loading && <p>Loading…</p>}
          {error && <p className="tl-modal__err">{error}</p>}
          {!loading && !error && (
            <ul className="tl-list">
              {items.map((t) => (
                <li key={t.id} className="tl-item">
                  <div className="tl-item__meta">
                    <span className="tl-item__type">{t.event_type}</span>
                    <span className="tl-item__time">{t.timestamp}</span>
                  </div>
                  <div className="tl-item__msg">{t.message}</div>
                  {t.department && <div className="tl-item__dept">{t.department}</div>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
