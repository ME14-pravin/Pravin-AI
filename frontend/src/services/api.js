import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.response.use(
  response => response.data,
  error => {
    const message = error.response?.data?.message || error.message || 'An error occurred';
    console.error('API Error:', message);
    return Promise.reject(new Error(message));
  }
);

export const ordersApi = {
  getActionRequired: (params = {}) => 
    api.get('/orders/action-required', { params }),
  
  getAll: (params = {}) => 
    api.get('/orders', { params }),
  
  getDetail: (orderId) => 
    api.get(`/orders/${orderId}`),
  
  toggleIgnore: (orderId, ignored) => 
    api.patch(`/orders/${orderId}/ignore`, { ignored }),
  
  getTimeline: (orderId) => 
    api.get(`/orders/${orderId}/timeline`),
  
  triggerPrint: (orderId, department, type = 'standard') => 
    api.post(`/orders/${orderId}/departments/${department}/print`, { type }),
  
  retryPrint: (orderId, department) => 
    api.post(`/orders/${orderId}/departments/${department}/retry`),
  
  downloadPdf: (orderId, department) => 
    `${API_BASE_URL}/orders/${orderId}/departments/${department}/download-pdf`
};

export const printersApi = {
  getAll: () => 
    api.get('/printers'),
  
  sync: (machineId, printers) => 
    api.post('/printers/sync', { machine_id: machineId, printers }),
  
  updateStatus: (machineId, printerName, status) => 
    api.post('/printers/status', { machine_id: machineId, printer_name: printerName, status }),
  
  assignDepartment: (printerId, department) => 
    api.patch(`/printers/${printerId}/assign`, { department }),
  
  toggleActive: (printerId, isActive) => 
    api.patch(`/printers/${printerId}/active`, { is_active: isActive })
};

export default api;
