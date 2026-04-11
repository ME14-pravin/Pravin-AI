import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';

export default function TimelineModal({ orderId, onClose }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/orders/${encodeURIComponent(orderId)}/timeline`);
        if (!cancelled) setItems(data.data || []);
      } catch (e) {
        if (!cancelled) setError(e?.message || 'Failed to load timeline');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50,
        padding: 16,
      }}
      onClick={onClose}
      role="presentation"
    >
      <div
        className="oma-card"
        style={{ maxWidth: 720, width: '100%', maxHeight: '80vh', overflow: 'auto', padding: 20 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Order history"
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ fontWeight: 700, fontSize: 18 }}>History</div>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'transparent', fontSize: 20, cursor: 'pointer' }}>
            ×
          </button>
        </div>
        {loading && <div>Loading…</div>}
        {error && <div style={{ color: 'var(--oma-danger)' }}>{error}</div>}
        {!loading && !error && (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {items.map((t) => (
              <li
                key={t.id}
                style={{
                  border: '1px solid var(--oma-border)',
                  borderRadius: 8,
                  padding: 12,
                  background: '#fafafa',
                }}
              >
                <div style={{ fontSize: 12, color: 'var(--oma-muted)' }}>{new Date(t.timestamp).toLocaleString()}</div>
                <div style={{ fontWeight: 600 }}>{t.event_type}</div>
                {t.department && <div style={{ fontSize: 13 }}>Dept: {t.department}</div>}
                <div style={{ fontSize: 14 }}>{t.message}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
