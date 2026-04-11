import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE || '/api';

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

export function ordersPath(mode, params) {
  const search = new URLSearchParams(params || {});
  const q = search.toString();
  const suffix = q ? `?${q}` : '';
  return mode === 'attention' ? `/orders/action-required${suffix}` : `/orders${suffix}`;
}
