const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`API request failed: ${endpoint}`, error);
    throw error;
  }
}

export const ordersApi = {
  getAll: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return request(`/orders${queryString ? `?${queryString}` : ''}`);
  },

  getActionRequired: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return request(`/orders/action-required${queryString ? `?${queryString}` : ''}`);
  },

  getById: (id) => request(`/orders/${id}`),

  updateStatus: (id, status) => request(`/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  }),

  updateDepartmentStatus: (orderId, departmentId, status) => 
    request(`/orders/${orderId}/departments/${departmentId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    }),

  ignoreOrder: (id, reason) => request(`/orders/${id}/ignore`, {
    method: 'POST',
    body: JSON.stringify({ reason })
  }),

  getTimeline: (id) => request(`/orders/${id}/timeline`),

  reprintKOT: (orderId, departmentId) => request(`/orders/${orderId}/reprint`, {
    method: 'POST',
    body: JSON.stringify({ departmentId })
  })
};

export const printersApi = {
  getAll: () => request('/printers'),

  getById: (id) => request(`/printers/${id}`),

  create: (printer) => request('/printers', {
    method: 'POST',
    body: JSON.stringify(printer)
  }),

  update: (id, printer) => request(`/printers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(printer)
  }),

  delete: (id) => request(`/printers/${id}`, {
    method: 'DELETE'
  }),

  testConnection: (id) => request(`/printers/${id}/test`, {
    method: 'POST'
  }),

  assignToDepartment: (printerId, departmentId) => 
    request(`/printers/${printerId}/assign`, {
      method: 'POST',
      body: JSON.stringify({ departmentId })
    })
};

export const departmentsApi = {
  getAll: () => request('/departments'),

  getById: (id) => request(`/departments/${id}`),

  update: (id, department) => request(`/departments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(department)
  })
};

export default {
  orders: ordersApi,
  printers: printersApi,
  departments: departmentsApi
};
