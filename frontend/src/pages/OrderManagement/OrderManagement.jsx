import { useCallback, useEffect, useMemo, useState } from 'react';
import OrderFilters from '../../components/Filters/OrderFilters.jsx';
import OrderTable from '../../components/OrderTable/OrderTable.jsx';
import TimelineModal from '../../components/Timeline/TimelineModal.jsx';
import { api, ordersPath } from '../../services/api.js';
import { createFrontendSocket } from '../../services/socket.js';

export default function OrderManagement({ mode }) {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [filters, setFilters] = useState({});
  const [timelineId, setTimelineId] = useState(null);
  const [error, setError] = useState('');

  const title = mode === 'attention' ? 'Attention required' : 'All orders';

  const load = useCallback(async () => {
    try {
      setError('');
      const params = { page, limit: 20, ...filters };
      const { data } = await api.get(ordersPath(mode, params));
      setOrders(data.data.orders || []);
      setPagination(data.data.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 });
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to load orders');
    }
  }, [mode, page, filters]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const socket = createFrontendSocket();
    const bump = () => load();
    socket.on('order_status_update', bump);
    socket.on('new_order', bump);
    socket.on('order_cancelled', bump);
    socket.on('printers_updated', bump);
    return () => {
      socket.disconnect();
    };
  }, [load]);

  const apiBase = useMemo(() => api.defaults.baseURL || '/api', []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
        <h1 style={{ margin: '0 0 16px', fontSize: 26 }}>{title}</h1>
      </div>
      <OrderFilters
        onApply={(f) => {
          setPage(1);
          setFilters(f);
        }}
      />
      {error && (
        <div style={{ color: 'var(--oma-danger)', marginBottom: 12 }}>
          {error} (is the backend running on port 8000?)
        </div>
      )}
      <div className="oma-card" style={{ padding: 0 }}>
        <OrderTable
          orders={orders}
          mode={mode}
          onRefresh={load}
          onOpenTimeline={(id) => setTimelineId(id)}
          apiBaseForDownload={apiBase}
        />
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 12, marginTop: 16 }}>
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--oma-border)', background: '#fff' }}
        >
          Prev
        </button>
        <div style={{ fontSize: 14, color: 'var(--oma-muted)' }}>
          Page {pagination.page} / {pagination.totalPages} — {pagination.total} orders
        </div>
        <button
          type="button"
          disabled={page >= pagination.totalPages}
          onClick={() => setPage((p) => p + 1)}
          style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--oma-border)', background: '#fff' }}
        >
          Next
        </button>
      </div>
      {timelineId && <TimelineModal orderId={timelineId} onClose={() => setTimelineId(null)} />}
    </div>
  );
}
