import { useState } from 'react';

export default function OrderFilters({ onApply, initial = {} }) {
  const [orderNo, setOrderNo] = useState(initial.order_no || '');
  const [orderDate, setOrderDate] = useState(initial.order_date || '');
  const [deliveryDate, setDeliveryDate] = useState(initial.delivery_date || '');
  const [deliverySlot, setDeliverySlot] = useState(initial.delivery_slot || '');

  const apply = () => {
    onApply({
      order_no: orderNo || undefined,
      order_date: orderDate || undefined,
      delivery_date: deliveryDate || undefined,
      delivery_slot: deliverySlot || undefined,
    });
  };

  const clear = () => {
    setOrderNo('');
    setOrderDate('');
    setDeliveryDate('');
    setDeliverySlot('');
    onApply({});
  };

  return (
    <div className="oma-card" style={{ padding: 16, marginBottom: 16 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 12,
          alignItems: 'end',
        }}
      >
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
          <span style={{ color: 'var(--oma-muted)' }}>Order No</span>
          <input value={orderNo} onChange={(e) => setOrderNo(e.target.value)} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
          <span style={{ color: 'var(--oma-muted)' }}>Order Date</span>
          <input type="date" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
          <span style={{ color: 'var(--oma-muted)' }}>Delivery Date</span>
          <input type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
          <span style={{ color: 'var(--oma-muted)' }}>Delivery Slot</span>
          <input
            placeholder="e.g. 03:00PM-04:00PM"
            value={deliverySlot}
            onChange={(e) => setDeliverySlot(e.target.value)}
          />
        </label>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={apply} style={btnPrimary}>
            Apply
          </button>
          <button type="button" onClick={clear} style={btnGhost}>
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}

const btnPrimary = {
  padding: '10px 14px',
  borderRadius: 8,
  border: '1px solid #1d4ed8',
  background: '#2563eb',
  color: '#fff',
  cursor: 'pointer',
  fontWeight: 600,
};

const btnGhost = {
  padding: '10px 14px',
  borderRadius: 8,
  border: '1px solid var(--oma-border)',
  background: '#fff',
  cursor: 'pointer',
  fontWeight: 600,
};
