import { useCallback, useEffect, useState } from 'react';
import {
  fetchActionRequired,
  fetchOrders,
  fetchTimeline,
  patchOrderIgnore,
  retryPrint,
  triggerPrint,
  downloadPdfUrl,
} from '../../services/api.js';
import { connectFrontendSocket } from '../../services/socket.js';
import { Filters } from '../../components/Filters/Filters.jsx';
import { OrderTable } from '../../components/OrderTable/OrderTable.jsx';
import { TimelineModal } from '../../components/Timeline/Timeline.jsx';
import './OrderManagement.css';

const emptyFilters = {
  order_no: '',
  order_date: '',
  delivery_date: '',
  delivery_slot: '',
};

export function OrderManagement({ mode }) {
  const [filterDraft, setFilterDraft] = useState(emptyFilters);
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ orders: [], pagination: { total: 0, totalPages: 1 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyKey, setBusyKey] = useState(null);

  const [tlOpen, setTlOpen] = useState(false);
  const [tlOrderId, setTlOrderId] = useState(null);
  const [tlEvents, setTlEvents] = useState([]);
  const [tlLoading, setTlLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page,
        limit: 20,
        ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== '')),
      };
      const res =
        mode === 'action' ? await fetchActionRequired(params) : await fetchOrders(params);
      if (res.success) {
        setData(res.data);
      } else {
        setError(res.message || 'Failed to load');
      }
    } catch (e) {
      setError(e.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [mode, page, filters]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const socket = connectFrontendSocket();
    const bump = () => load();
    socket.on('order_status_update', bump);
    socket.on('new_order', bump);
    socket.on('order_cancelled', bump);
    socket.on('printers_updated', bump);
    return () => {
      socket.off('order_status_update', bump);
      socket.off('new_order', bump);
      socket.off('order_cancelled', bump);
      socket.off('printers_updated', bump);
      socket.disconnect();
    };
  }, [load]);

  const onApplyFilters = () => {
    setFilters({ ...filterDraft });
    setPage(1);
  };

  const openTimeline = async (orderId) => {
    setTlOrderId(orderId);
    setTlOpen(true);
    setTlLoading(true);
    setTlEvents([]);
    try {
      const res = await fetchTimeline(orderId);
      if (res.success) setTlEvents(res.data);
    } finally {
      setTlLoading(false);
    }
  };

  const onDepartmentAction = async (row, dept, action) => {
    const oid = row.order_id;
    if (action === 'download') {
      window.open(downloadPdfUrl(oid, dept, 'standard'), '_blank', 'noopener,noreferrer');
      return;
    }
    setBusyKey(`${oid}:${dept}`);
    try {
      const r =
        action === 'print' ? await triggerPrint(oid, dept, 'standard') : await retryPrint(oid, dept);
      if (r && r.success === false) {
        setError(r.message || 'Print request failed');
      }
      await load();
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setBusyKey(null);
    }
  };

  const onIgnore = async (row) => {
    const oid = row.order_id;
    setBusyKey(`${oid}:ignore`);
    try {
      await patchOrderIgnore(oid, !row.is_ignored);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setBusyKey(null);
    }
  };

  const { orders, pagination } = data;

  return (
    <div className="oma-om">
      <div className="oma-om-head">
        <h1>{mode === 'action' ? 'Attention required' : 'All orders'}</h1>
        <p className="oma-om-sub">
          {mode === 'action'
            ? 'Orders with at least one department needing action.'
            : 'Full list of orders, newest first.'}
        </p>
      </div>

      <Filters values={filterDraft} onChange={setFilterDraft} onApply={onApplyFilters} />

      {error && (
        <div className="oma-alert" role="alert">
          {error}
        </div>
      )}

      {loading && <p className="oma-loading">Loading orders…</p>}

      {!loading && (
        <>
          <OrderTable
            orders={orders}
            mode={mode === 'action' ? 'action' : 'all'}
            busyKey={busyKey}
            onDepartmentAction={onDepartmentAction}
            onIgnore={onIgnore}
            onOpenTimeline={openTimeline}
          />

          <div className="oma-pagination">
            <button
              type="button"
              className="oma-btn oma-btn-ghost"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} orders)
            </span>
            <button
              type="button"
              className="oma-btn oma-btn-ghost"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}

      <TimelineModal
        open={tlOpen}
        onClose={() => setTlOpen(false)}
        events={tlEvents}
        loading={tlLoading}
      />
    </div>
  );
}
