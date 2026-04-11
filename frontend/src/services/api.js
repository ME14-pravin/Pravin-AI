import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

export async function fetchOrders(params) {
  const { data } = await api.get('/orders', { params });
  return data;
}

export async function fetchActionRequired(params) {
  const { data } = await api.get('/orders/action-required', { params });
  return data;
}

export async function fetchOrderDetail(orderId) {
  const { data } = await api.get(`/orders/${encodeURIComponent(orderId)}`);
  return data;
}

export async function patchOrderIgnore(orderId, ignored) {
  const { data } = await api.patch(`/orders/${encodeURIComponent(orderId)}/ignore`, { ignored });
  return data;
}

export async function fetchTimeline(orderId) {
  const { data } = await api.get(`/orders/${encodeURIComponent(orderId)}/timeline`);
  return data;
}

export async function triggerPrint(orderId, department, type = 'standard') {
  const { data } = await api.post(
    `/orders/${encodeURIComponent(orderId)}/departments/${department}/print`,
    { type }
  );
  return data;
}

export async function retryPrint(orderId, department) {
  const { data } = await api.post(
    `/orders/${encodeURIComponent(orderId)}/departments/${department}/retry`,
    { type: 'reprint' }
  );
  return data;
}

export function downloadPdfUrl(orderId, department, template = 'standard') {
  const q = template ? `?template=${encodeURIComponent(template)}` : '';
  return `/api/orders/${encodeURIComponent(orderId)}/departments/${department}/download-pdf${q}`;
}

export async function fetchPrinters() {
  const { data } = await api.get('/printers');
  return data;
}

export async function assignPrinter(printerId, department) {
  const { data } = await api.patch(`/printers/${printerId}/assign`, { department });
  return data;
}

export async function setPrinterActive(printerId, is_active) {
  const { data } = await api.patch(`/printers/${printerId}/active`, { is_active });
  return data;
}

export async function syncPrinters(body) {
  const { data } = await api.post('/printers/sync', body);
  return data;
}

export { api };
