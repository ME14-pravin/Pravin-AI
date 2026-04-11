import { useState } from 'react';
import { api } from '../../services/api.js';

export default function IgnoreButton({ orderId, ignored, onChanged }) {
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    try {
      setLoading(true);
      await api.patch(`/orders/${encodeURIComponent(orderId)}/ignore`, { ignored: !ignored });
      onChanged?.();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      disabled={loading}
      onClick={toggle}
      style={{
        padding: '8px 12px',
        borderRadius: 8,
        border: '1px solid var(--oma-border)',
        background: ignored ? '#fee2e2' : '#fff',
        color: ignored ? '#991b1b' : 'var(--oma-text)',
        fontWeight: 600,
        cursor: 'pointer',
      }}
    >
      {ignored ? 'Un-ignore' : 'Ignore'}
    </button>
  );
}
