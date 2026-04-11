import { useCallback, useEffect, useState } from 'react';
import Filters from '../../components/Filters/Filters.jsx';
import DepartmentButton from '../../components/DepartmentButton/DepartmentButton.jsx';
import TimelineModal from '../../components/Timeline/TimelineModal.jsx';
import IgnoreButton from '../../components/IgnoreButton/IgnoreButton.jsx';
import { fetchOrders, toggleIgnore, triggerPrint, retryPrint } from '../../services/api.js';
import { connectFrontendSocket } from '../../services/socket.js';
import './OrderManagement.css';

const DEPTS = ['dm', 'confectionery', 'design'];

export default function OrderManagement({ mode }) {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({});
  const [data, setData] = useState({ orders: [], pagination: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyKey, setBusyKey] = useState(null);
  const [timelineId, setTimelineId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchOrders({
        mode: mode === 'attention' ? 'action' : 'all',
        page,
        limit: 20,
        filters: {
          order_no: filters.order_no || undefined,
          order_date: filters.order_date || undefined,
          delivery_date: filters.delivery_date || undefined,
          delivery_slot: filters.delivery_slot || undefined,
        },
      });
      setData(res.data || { orders: [], pagination: {} });
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [mode, page, filters]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const socket = connectFrontendSocket({
      onOrderStatus: () => load(),
      onNewOrder: () => load(),
      onCancelled: () => load(),
      onPrinters: () => {},
    });
    return () => socket.disconnect();
  }, [load]);

  const pagination = data.pagination || {};
  const orders = data.orders || [];

  const handleDept = async (orderId, department, action) => {
    const key = `${orderId}-${department}-${action}`;
    setBusyKey(key);
    try {
      if (action === 'print') await triggerPrint(orderId, department, 'standard');
      if (action === 'retry') await retryPrint(orderId, department);
      await load();
    } catch (e) {
      alert(e.response?.data?.message || e.message);
    } finally {
      setBusyKey(null);
    }
  };

  const handleIgnore = async (orderId, ignored) => {
    setBusyKey(`ignore-${orderId}`);
    try {
      await toggleIgnore(orderId, ignored);
      await load();
    } catch (e) {
      alert(e.response?.data?.message || e.message);
    } finally {
      setBusyKey(null);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [filters, mode]);

  return (
    <div className="om">
      <Filters value={filters} onChange={(v) => setFilters(v)} />

      {error && <div className="om__error">{error}</div>}
      {loading && <div className="om__hint">Loading orders…</div>}

      <div className="om__table-wrap oma-surface">
        <table className="om__table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Order date</th>
              <th>Delivery</th>
              <th>Departments</th>
              {mode === 'attention' && <th>Ignore</th>}
              <th>Timeline</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.order_id}>
                <td>
                  <div className="om__order-no">{o.order_number}</div>
                  <div className="om__muted">{o.order_id}</div>
                </td>
                <td>{o.customer_name}</td>
                <td>{(o.order_created_at || '').slice(0, 10)}</td>
                <td>
                  <div>{o.delivery_date || '—'}</div>
                  <div className="om__muted">{o.delivery_slot || o.delivery_time || ''}</div>
                </td>
                <td>
                  <div className="om__depts">
                    {DEPTS.map((d) => {
                      const st = o[`${d}_status`];
                      return (
                        <DepartmentButton
                          key={d}
                          department={d}
                          status={st}
                          orderId={o.order_id}
                          busy={busyKey?.startsWith(o.order_id)}
                          onPrint={() => handleDept(o.order_id, d, 'print')}
                          onRetry={() => handleDept(o.order_id, d, 'retry')}
                        />
                      );
                    })}
                  </div>
                </td>
                {mode === 'attention' && (
                  <td>
                    <IgnoreButton
                      ignored={o.is_ignored}
                      busy={busyKey === `ignore-${o.order_id}`}
                      onToggle={() => handleIgnore(o.order_id, !o.is_ignored)}
                    />
                  </td>
                )}
                <td>
                  <button type="button" className="om__link" onClick={() => setTimelineId(o.order_id)}>
                    View
                  </button>
                </td>
              </tr>
            ))}
            {!orders.length && !loading && (
              <tr>
                <td colSpan={mode === 'attention' ? 7 : 6} className="om__empty">
                  No orders
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="om__pager">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          Previous
        </button>
        <span>
          Page {pagination.page || page} / {pagination.totalPages || 1}
        </span>
        <button
          type="button"
          disabled={page >= (pagination.totalPages || 1)}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>

      {timelineId && <TimelineModal orderId={timelineId} onClose={() => setTimelineId(null)} />}
    </div>
  );
}
