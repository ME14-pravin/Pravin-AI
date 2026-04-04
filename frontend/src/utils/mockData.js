export const mockOrders = [
  {
    id: 'ORD-001',
    shopifyOrderId: '#12345',
    customerName: 'John Smith',
    customerEmail: 'john.smith@email.com',
    customerPhone: '+1 (555) 123-4567',
    orderDate: '2024-01-15T10:30:00Z',
    deliveryDate: '2024-01-16T14:00:00Z',
    status: 'pending',
    totalAmount: 125.99,
    items: [
      { id: 1, name: 'Chocolate Cake', quantity: 1, price: 45.99, department: 'bakery' },
      { id: 2, name: 'Pasta Primavera', quantity: 2, price: 24.99, department: 'kitchen' },
      { id: 3, name: 'Caesar Salad', quantity: 1, price: 12.99, department: 'kitchen' }
    ],
    departments: {
      kitchen: { status: 'pending', printedAt: null },
      bakery: { status: 'pending', printedAt: null },
      packaging: { status: 'pending', printedAt: null },
      delivery: { status: 'pending', printedAt: null }
    },
    requiresAction: true,
    actionReason: 'New order awaiting processing',
    timeline: [
      { timestamp: '2024-01-15T10:30:00Z', event: 'Order received', details: 'Shopify webhook received' }
    ]
  },
  {
    id: 'ORD-002',
    shopifyOrderId: '#12346',
    customerName: 'Sarah Johnson',
    customerEmail: 'sarah.j@email.com',
    customerPhone: '+1 (555) 234-5678',
    orderDate: '2024-01-15T11:15:00Z',
    deliveryDate: '2024-01-16T12:00:00Z',
    status: 'processing',
    totalAmount: 89.50,
    items: [
      { id: 1, name: 'Grilled Salmon', quantity: 2, price: 32.99, department: 'kitchen' },
      { id: 2, name: 'Tiramisu', quantity: 1, price: 18.99, department: 'bakery' }
    ],
    departments: {
      kitchen: { status: 'processing', printedAt: '2024-01-15T11:20:00Z' },
      bakery: { status: 'pending', printedAt: null },
      packaging: { status: 'pending', printedAt: null },
      delivery: { status: 'pending', printedAt: null }
    },
    requiresAction: true,
    actionReason: 'Bakery KOT print failed',
    timeline: [
      { timestamp: '2024-01-15T11:15:00Z', event: 'Order received', details: 'Shopify webhook received' },
      { timestamp: '2024-01-15T11:20:00Z', event: 'Kitchen KOT printed', details: 'Sent to Kitchen Printer' },
      { timestamp: '2024-01-15T11:20:30Z', event: 'Bakery print failed', details: 'Printer offline' }
    ]
  },
  {
    id: 'ORD-003',
    shopifyOrderId: '#12347',
    customerName: 'Mike Davis',
    customerEmail: 'mike.d@email.com',
    customerPhone: '+1 (555) 345-6789',
    orderDate: '2024-01-15T09:00:00Z',
    deliveryDate: '2024-01-15T18:00:00Z',
    status: 'completed',
    totalAmount: 156.00,
    items: [
      { id: 1, name: 'Wedding Cake', quantity: 1, price: 120.00, department: 'bakery' },
      { id: 2, name: 'Appetizer Platter', quantity: 1, price: 36.00, department: 'kitchen' }
    ],
    departments: {
      kitchen: { status: 'completed', printedAt: '2024-01-15T09:05:00Z' },
      bakery: { status: 'completed', printedAt: '2024-01-15T09:05:00Z' },
      packaging: { status: 'completed', printedAt: '2024-01-15T16:00:00Z' },
      delivery: { status: 'completed', printedAt: '2024-01-15T17:30:00Z' }
    },
    requiresAction: false,
    timeline: [
      { timestamp: '2024-01-15T09:00:00Z', event: 'Order received', details: 'Shopify webhook received' },
      { timestamp: '2024-01-15T09:05:00Z', event: 'All KOTs printed', details: 'Kitchen and Bakery' },
      { timestamp: '2024-01-15T16:00:00Z', event: 'Packaging complete', details: 'Ready for delivery' },
      { timestamp: '2024-01-15T17:30:00Z', event: 'Out for delivery', details: 'Driver assigned' },
      { timestamp: '2024-01-15T18:00:00Z', event: 'Delivered', details: 'Customer confirmed' }
    ]
  },
  {
    id: 'ORD-004',
    shopifyOrderId: '#12348',
    customerName: 'Emily Chen',
    customerEmail: 'emily.c@email.com',
    customerPhone: '+1 (555) 456-7890',
    orderDate: '2024-01-15T12:00:00Z',
    deliveryDate: '2024-01-17T10:00:00Z',
    status: 'processing',
    totalAmount: 78.50,
    items: [
      { id: 1, name: 'Beef Lasagna', quantity: 1, price: 28.99, department: 'kitchen' },
      { id: 2, name: 'Cheesecake', quantity: 2, price: 14.99, department: 'bakery' },
      { id: 3, name: 'Garlic Bread', quantity: 1, price: 8.99, department: 'kitchen' }
    ],
    departments: {
      kitchen: { status: 'completed', printedAt: '2024-01-15T12:05:00Z' },
      bakery: { status: 'processing', printedAt: '2024-01-15T12:05:00Z' },
      packaging: { status: 'pending', printedAt: null },
      delivery: { status: 'pending', printedAt: null }
    },
    requiresAction: false,
    timeline: [
      { timestamp: '2024-01-15T12:00:00Z', event: 'Order received', details: 'Shopify webhook received' },
      { timestamp: '2024-01-15T12:05:00Z', event: 'All KOTs printed', details: 'Kitchen and Bakery' },
      { timestamp: '2024-01-15T14:00:00Z', event: 'Kitchen complete', details: 'Items ready' }
    ]
  },
  {
    id: 'ORD-005',
    shopifyOrderId: '#12349',
    customerName: 'Robert Wilson',
    customerEmail: 'robert.w@email.com',
    customerPhone: '+1 (555) 567-8901',
    orderDate: '2024-01-15T13:30:00Z',
    deliveryDate: '2024-01-16T11:00:00Z',
    status: 'pending',
    totalAmount: 210.00,
    items: [
      { id: 1, name: 'Catering Package A', quantity: 1, price: 150.00, department: 'kitchen' },
      { id: 2, name: 'Dessert Platter', quantity: 1, price: 60.00, department: 'bakery' }
    ],
    departments: {
      kitchen: { status: 'pending', printedAt: null },
      bakery: { status: 'pending', printedAt: null },
      packaging: { status: 'pending', printedAt: null },
      delivery: { status: 'pending', printedAt: null }
    },
    requiresAction: true,
    actionReason: 'Large order requires manual review',
    timeline: [
      { timestamp: '2024-01-15T13:30:00Z', event: 'Order received', details: 'Shopify webhook received' },
      { timestamp: '2024-01-15T13:31:00Z', event: 'Flagged for review', details: 'Order total exceeds $200' }
    ]
  },
  {
    id: 'ORD-006',
    shopifyOrderId: '#12350',
    customerName: 'Lisa Anderson',
    customerEmail: 'lisa.a@email.com',
    customerPhone: '+1 (555) 678-9012',
    orderDate: '2024-01-14T16:00:00Z',
    deliveryDate: '2024-01-15T12:00:00Z',
    status: 'ignored',
    totalAmount: 45.00,
    items: [
      { id: 1, name: 'Test Product', quantity: 1, price: 45.00, department: 'kitchen' }
    ],
    departments: {
      kitchen: { status: 'ignored', printedAt: null },
      bakery: { status: 'ignored', printedAt: null },
      packaging: { status: 'ignored', printedAt: null },
      delivery: { status: 'ignored', printedAt: null }
    },
    requiresAction: false,
    ignoredReason: 'Test order - customer requested cancellation',
    timeline: [
      { timestamp: '2024-01-14T16:00:00Z', event: 'Order received', details: 'Shopify webhook received' },
      { timestamp: '2024-01-14T16:30:00Z', event: 'Order ignored', details: 'Test order - customer requested cancellation' }
    ]
  }
];

export const mockPrinters = [
  {
    id: 'printer-001',
    name: 'Kitchen Printer',
    ipAddress: '192.168.1.100',
    port: 9100,
    status: 'online',
    department: 'kitchen',
    lastSeen: '2024-01-15T14:00:00Z'
  },
  {
    id: 'printer-002',
    name: 'Bakery Printer',
    ipAddress: '192.168.1.101',
    port: 9100,
    status: 'offline',
    department: 'bakery',
    lastSeen: '2024-01-15T10:00:00Z'
  },
  {
    id: 'printer-003',
    name: 'Packaging Printer',
    ipAddress: '192.168.1.102',
    port: 9100,
    status: 'online',
    department: 'packaging',
    lastSeen: '2024-01-15T14:00:00Z'
  },
  {
    id: 'printer-004',
    name: 'Delivery Printer',
    ipAddress: '192.168.1.103',
    port: 9100,
    status: 'online',
    department: 'delivery',
    lastSeen: '2024-01-15T14:00:00Z'
  }
];

export const mockDepartments = [
  { id: 'kitchen', name: 'Kitchen', color: '#ef4444', icon: 'utensils' },
  { id: 'bakery', name: 'Bakery', color: '#f59e0b', icon: 'cake' },
  { id: 'packaging', name: 'Packaging', color: '#3b82f6', icon: 'box' },
  { id: 'delivery', name: 'Delivery', color: '#22c55e', icon: 'truck' }
];

export function getActionRequiredOrders() {
  return mockOrders.filter(order => order.requiresAction);
}

export function getAllOrders() {
  return mockOrders;
}

export function getOrderById(id) {
  return mockOrders.find(order => order.id === id);
}

export function filterOrders(orders, filters) {
  let filtered = [...orders];

  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter(order =>
      order.shopifyOrderId.toLowerCase().includes(searchLower) ||
      order.customerName.toLowerCase().includes(searchLower) ||
      order.customerEmail.toLowerCase().includes(searchLower)
    );
  }

  if (filters.status) {
    filtered = filtered.filter(order => order.status === filters.status);
  }

  if (filters.department) {
    filtered = filtered.filter(order =>
      order.items.some(item => item.department === filters.department)
    );
  }

  if (filters.dateRange?.start) {
    filtered = filtered.filter(order =>
      new Date(order.orderDate) >= new Date(filters.dateRange.start)
    );
  }

  if (filters.dateRange?.end) {
    filtered = filtered.filter(order =>
      new Date(order.orderDate) <= new Date(filters.dateRange.end)
    );
  }

  return filtered;
}

export function paginateOrders(orders, page, perPage = 20) {
  const start = (page - 1) * perPage;
  const end = start + perPage;
  return {
    orders: orders.slice(start, end),
    total: orders.length,
    page,
    perPage,
    totalPages: Math.ceil(orders.length / perPage)
  };
}
