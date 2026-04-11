import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Card,
  IndexTable,
  LegacyStack,
  Pagination,
  TextField,
  Modal,
  Text,
  Button,
  Box,
} from '@shopify/polaris';
import { api, ordersPath } from '../../services/api.js';
import { createFrontendSocket } from '../../services/socket.js';
import { DepartmentColumn } from '../../components/orders/DepartmentColumn.jsx';

export default function OrderManagement({ mode }) {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [filters, setFilters] = useState({});
  const [orderNo, setOrderNo] = useState('');
  const [orderDate, setOrderDate] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliverySlot, setDeliverySlot] = useState('');
  const [timelineId, setTimelineId] = useState(null);
  const [timelineRows, setTimelineRows] = useState([]);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [error, setError] = useState('');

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

  useEffect(() => {
    if (!timelineId) return;
    let cancelled = false;
    (async () => {
      setTimelineLoading(true);
      try {
        const { data } = await api.get(`/orders/${encodeURIComponent(timelineId)}/timeline`);
        if (!cancelled) setTimelineRows(data.data || []);
      } catch {
        if (!cancelled) setTimelineRows([]);
      } finally {
        if (!cancelled) setTimelineLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [timelineId]);

  const applyFilters = () => {
    setPage(1);
    setFilters({
      order_no: orderNo || undefined,
      order_date: orderDate || undefined,
      delivery_date: deliveryDate || undefined,
      delivery_slot: deliverySlot || undefined,
    });
  };

  const clearFilters = () => {
    setOrderNo('');
    setOrderDate('');
    setDeliveryDate('');
    setDeliverySlot('');
    setPage(1);
    setFilters({});
  };

  const apiBase = useMemo(() => api.defaults.baseURL || '/api', []);

  const resourceName = { singular: 'order', plural: 'orders' };

  const headings =
    mode === 'attention'
      ? [
          { title: 'Order' },
          { title: 'Customer' },
          { title: 'Created' },
          { title: 'Delivery' },
          { title: 'DM' },
          { title: 'Confectionery' },
          { title: 'Design' },
          { title: 'History' },
          { title: 'Ignore' },
        ]
      : [
          { title: 'Order' },
          { title: 'Customer' },
          { title: 'Created' },
          { title: 'Delivery' },
          { title: 'DM' },
          { title: 'Confectionery' },
          { title: 'Design' },
          { title: 'History' },
        ];

  const rowMarkup = orders.map((o, index) => (
    <IndexTable.Row id={o.order_id} key={o.order_id} position={index}>
      <IndexTable.Cell>
        <Text as="span" fontWeight="semibold">
          {o.order_number}
        </Text>
      </IndexTable.Cell>
      <IndexTable.Cell>{o.customer_name}</IndexTable.Cell>
      <IndexTable.Cell>{new Date(o.order_created_at).toLocaleString()}</IndexTable.Cell>
      <IndexTable.Cell>
        <LegacyStack vertical spacing="extraTight">
          <Text as="span" variant="bodySm">
            {o.delivery_date || '—'}
          </Text>
          <Text as="span" tone="subdued" variant="bodySm">
            {o.delivery_slot || o.delivery_time || '—'}
          </Text>
        </LegacyStack>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <DepartmentColumn
          orderId={o.order_id}
          dept="dm"
          status={o.dm_status}
          disabled={o.is_ignored}
          onRefresh={load}
          apiBase={apiBase}
        />
      </IndexTable.Cell>
      <IndexTable.Cell>
        <DepartmentColumn
          orderId={o.order_id}
          dept="confectionery"
          status={o.confectionery_status}
          disabled={o.is_ignored}
          onRefresh={load}
          apiBase={apiBase}
        />
      </IndexTable.Cell>
      <IndexTable.Cell>
        <DepartmentColumn
          orderId={o.order_id}
          dept="design"
          status={o.design_status}
          disabled={o.is_ignored}
          onRefresh={load}
          apiBase={apiBase}
        />
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Button size="slim" onClick={() => setTimelineId(o.order_id)}>
          History
        </Button>
      </IndexTable.Cell>
      {mode === 'attention' && (
        <IndexTable.Cell>
          <Button
            size="slim"
            onClick={async () => {
              await api.patch(`/orders/${encodeURIComponent(o.order_id)}/ignore`, { ignored: !o.is_ignored });
              load();
            }}
          >
            {o.is_ignored ? 'Un-ignore' : 'Ignore'}
          </Button>
        </IndexTable.Cell>
      )}
    </IndexTable.Row>
  ));

  return (
    <LegacyStack vertical>
      {error && (
        <Text as="p" tone="critical">
          {error}
        </Text>
      )}
      <Card>
        <Box padding="400">
          <LegacyStack vertical spacing="tight">
            <Text as="h2" variant="headingMd">
              Filters
            </Text>
            <LegacyStack wrap>
              <Box minWidth="200px">
                <TextField label="Order No" value={orderNo} onChange={setOrderNo} autoComplete="off" />
              </Box>
              <Box minWidth="200px">
                <TextField label="Order date" type="date" value={orderDate} onChange={setOrderDate} autoComplete="off" />
              </Box>
              <Box minWidth="200px">
                <TextField
                  label="Delivery date"
                  type="date"
                  value={deliveryDate}
                  onChange={setDeliveryDate}
                  autoComplete="off"
                />
              </Box>
              <Box minWidth="200px">
                <TextField
                  label="Delivery slot"
                  value={deliverySlot}
                  onChange={setDeliverySlot}
                  autoComplete="off"
                  helpText="e.g. 03:00PM-04:00PM"
                />
              </Box>
            </LegacyStack>
            <LegacyStack spacing="tight">
              <Button primary onClick={applyFilters}>
                Apply
              </Button>
              <Button onClick={clearFilters}>Clear</Button>
            </LegacyStack>
          </LegacyStack>
        </Box>
      </Card>

      <Card padding="0">
        <IndexTable
          resourceName={resourceName}
          itemCount={pagination.total}
          selectedItemsCount={0}
          selectable={false}
          headings={headings}
          emptyState={<Text as="p">No orders to display.</Text>}
        >
          {rowMarkup}
        </IndexTable>
      </Card>

      <LegacyStack distribution="trailing">
        <Pagination
          hasPrevious={page > 1}
          onPrevious={() => setPage((p) => Math.max(1, p - 1))}
          hasNext={page < pagination.totalPages}
          onNext={() => setPage((p) => p + 1)}
          label={`Page ${pagination.page} of ${pagination.totalPages} · ${pagination.total} orders`}
        />
      </LegacyStack>

      <Modal
        open={Boolean(timelineId)}
        onClose={() => setTimelineId(null)}
        title="History"
        large
        primaryAction={{ content: 'Close', onAction: () => setTimelineId(null) }}
      >
        <Modal.Section>
          {timelineLoading ? (
            <Text as="p">Loading…</Text>
          ) : (
            <LegacyStack vertical>
              {timelineRows.map((t) => (
                <Box key={t.id} paddingBlockEnd="200" borderBlockEndWidth="025" borderColor="border">
                  <Text as="p" variant="bodySm" tone="subdued">
                    {new Date(t.timestamp).toLocaleString()} · {t.event_type}
                    {t.department ? ` · ${t.department}` : ''}
                  </Text>
                  <Text as="p">{t.message}</Text>
                </Box>
              ))}
            </LegacyStack>
          )}
        </Modal.Section>
      </Modal>
    </LegacyStack>
  );
}
