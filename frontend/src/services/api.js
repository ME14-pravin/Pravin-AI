import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '';

export const api = axios.create({
  baseURL: baseURL || undefined,
  headers: { 'Content-Type': 'application/json' },
});

export async function fetchOrders({ mode, page, limit, filters }) {
  const path = mode === 'action' ? '/api/orders/action-required' : '/api/orders';
  const params = { page, limit, ...filters };
  const { data } = await api.get(path, { params });
  return data;
}

export async function fetchOrderDetail(orderId) {
  const { data } = await api.get(`/api/orders/${encodeURIComponent(orderId)}`);
  return data;
}

export async function fetchTimeline(orderId) {
  const { data } = await api.get(`/api/orders/${encodeURIComponent(orderId)}/timeline`);
  return data;
}

export async function toggleIgnore(orderId, ignored) {
  const { data } = await api.patch(`/api/orders/${encodeURIComponent(orderId)}/ignore`, { ignored });
  return data;
}

export async function triggerPrint(orderId, department, type = 'standard') {
  const { data } = await api.post(
    `/api/orders/${encodeURIComponent(orderId)}/departments/${department}/print`,
    { type },
  );
  return data;
}

export async function retryPrint(orderId, department) {
  const { data } = await api.post(
    `/api/orders/${encodeURIComponent(orderId)}/departments/${department}/retry`,
    {},
  );
  return data;
}

export async function fetchPrinters() {
  const { data } = await api.get('/api/printers');
  return data;
}

export async function assignPrinter(printerId, department) {
  const { data } = await api.patch(`/api/printers/${printerId}/assign`, {
    department: department === '' ? null : department,
  });
  return data;
}

export async function togglePrinterActive(printerId, active) {
  const { data } = await api.patch(`/api/printers/${printerId}/active`, { active });
  return data;
}

export function downloadPdfUrl(orderId, department) {
  const base = baseURL || '';
  return `${base}/api/orders/${encodeURIComponent(orderId)}/departments/${department}/download-pdf`;
}
