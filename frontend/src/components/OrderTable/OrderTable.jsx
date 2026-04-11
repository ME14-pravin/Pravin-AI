import DepartmentButton from '../DepartmentButton/DepartmentButton.jsx';
import IgnoreButton from '../IgnoreButton/IgnoreButton.jsx';
import { api } from '../../services/api.js';

export default function OrderTable({
  orders,
  mode,
  onRefresh,
  onOpenTimeline,
  apiBaseForDownload,
}) {
  const print = async (orderId, dept, type = 'standard') => {
    await api.post(`/orders/${encodeURIComponent(orderId)}/departments/${dept}/print`, { type });
    onRefresh?.();
  };

  const retry = async (orderId, dept) => {
    await api.post(`/orders/${encodeURIComponent(orderId)}/departments/${dept}/retry`, {});
    onRefresh?.();
  };

  const download = (orderId, dept) => {
    const base = apiBaseForDownload || api.defaults.baseURL || '';
    window.open(`${base}/orders/${encodeURIComponent(orderId)}/departments/${dept}/download-pdf`, '_blank');
  };

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, minWidth: 960 }}>
        <thead>
          <tr style={{ textAlign: 'left', fontSize: 12, color: 'var(--oma-muted)' }}>
            <th style={{ padding: '10px 8px' }}>Order</th>
            <th style={{ padding: '10px 8px' }}>Customer</th>
            <th style={{ padding: '10px 8px' }}>Created</th>
            <th style={{ padding: '10px 8px' }}>Delivery</th>
            <th style={{ padding: '10px 8px' }}>Departments</th>
            <th style={{ padding: '10px 8px' }}>Timeline</th>
            {mode === 'attention' && <th style={{ padding: '10px 8px' }}>Ignore</th>}
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.order_id} style={{ borderTop: '1px solid var(--oma-border)', background: '#fff' }}>
              <td style={{ padding: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>{o.order_number}</td>
              <td style={{ padding: 12 }}>{o.customer_name}</td>
              <td style={{ padding: 12, whiteSpace: 'nowrap' }}>{new Date(o.order_created_at).toLocaleString()}</td>
              <td style={{ padding: 12, fontSize: 13 }}>
                <div>{o.delivery_date || '—'}</div>
                <div style={{ color: 'var(--oma-muted)' }}>{o.delivery_slot || o.delivery_time || ''}</div>
              </td>
              <td style={{ padding: 12 }}>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <DepartmentButton
                    label="DM"
                    status={o.dm_status}
                    disabled={o.is_ignored}
                    onPrint={() => print(o.order_id, 'dm')}
                    onRetry={() => retry(o.order_id, 'dm')}
                    onDownload={() => download(o.order_id, 'dm')}
                  />
                  <DepartmentButton
                    label="Confectionery"
                    status={o.confectionery_status}
                    disabled={o.is_ignored}
                    onPrint={() => print(o.order_id, 'confectionery')}
                    onRetry={() => retry(o.order_id, 'confectionery')}
                    onDownload={() => download(o.order_id, 'confectionery')}
                  />
                  <DepartmentButton
                    label="Design"
                    status={o.design_status}
                    disabled={o.is_ignored}
                    onPrint={() => print(o.order_id, 'design')}
                    onRetry={() => retry(o.order_id, 'design')}
                    onDownload={() => download(o.order_id, 'design')}
                  />
                </div>
              </td>
              <td style={{ padding: 12 }}>
                <button type="button" onClick={() => onOpenTimeline(o.order_id)} style={histBtn}>
                  History
                </button>
              </td>
              {mode === 'attention' && (
                <td style={{ padding: 12 }}>
                  <IgnoreButton orderId={o.order_id} ignored={o.is_ignored} onChanged={onRefresh} />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const histBtn = {
  padding: '8px 12px',
  borderRadius: 8,
  border: '1px solid #c7d2fe',
  background: '#eef2ff',
  color: '#1e3a8a',
  fontWeight: 600,
  cursor: 'pointer',
};
