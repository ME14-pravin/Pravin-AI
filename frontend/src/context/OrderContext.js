import React, { createContext, useContext, useReducer, useCallback } from 'react';

const OrderContext = createContext();

const initialState = {
  orders: [],
  actionRequiredOrders: [],
  loading: false,
  error: null,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalOrders: 0,
    ordersPerPage: 20
  },
  filters: {
    search: '',
    status: '',
    department: '',
    dateRange: { start: null, end: null }
  },
  activeTab: 'action-required'
};

function orderReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'SET_ORDERS':
      return { 
        ...state, 
        orders: action.payload.orders,
        pagination: {
          ...state.pagination,
          totalOrders: action.payload.total,
          totalPages: Math.ceil(action.payload.total / state.pagination.ordersPerPage)
        },
        loading: false 
      };
    case 'SET_ACTION_REQUIRED_ORDERS':
      return { 
        ...state, 
        actionRequiredOrders: action.payload.orders,
        pagination: {
          ...state.pagination,
          totalOrders: action.payload.total,
          totalPages: Math.ceil(action.payload.total / state.pagination.ordersPerPage)
        },
        loading: false 
      };
    case 'UPDATE_ORDER':
      return {
        ...state,
        orders: state.orders.map(order => 
          order.id === action.payload.id ? { ...order, ...action.payload } : order
        ),
        actionRequiredOrders: state.actionRequiredOrders.map(order =>
          order.id === action.payload.id ? { ...order, ...action.payload } : order
        )
      };
    case 'REMOVE_FROM_ACTION_REQUIRED':
      return {
        ...state,
        actionRequiredOrders: state.actionRequiredOrders.filter(
          order => order.id !== action.payload
        )
      };
    case 'SET_PAGE':
      return {
        ...state,
        pagination: { ...state.pagination, currentPage: action.payload }
      };
    case 'SET_FILTERS':
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
        pagination: { ...state.pagination, currentPage: 1 }
      };
    case 'CLEAR_FILTERS':
      return {
        ...state,
        filters: initialState.filters,
        pagination: { ...state.pagination, currentPage: 1 }
      };
    case 'SET_ACTIVE_TAB':
      return {
        ...state,
        activeTab: action.payload,
        pagination: { ...state.pagination, currentPage: 1 }
      };
    default:
      return state;
  }
}

export function OrderProvider({ children }) {
  const [state, dispatch] = useReducer(orderReducer, initialState);

  const setLoading = useCallback((loading) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, []);

  const setError = useCallback((error) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  }, []);

  const setOrders = useCallback((orders, total) => {
    dispatch({ type: 'SET_ORDERS', payload: { orders, total } });
  }, []);

  const setActionRequiredOrders = useCallback((orders, total) => {
    dispatch({ type: 'SET_ACTION_REQUIRED_ORDERS', payload: { orders, total } });
  }, []);

  const updateOrder = useCallback((order) => {
    dispatch({ type: 'UPDATE_ORDER', payload: order });
  }, []);

  const removeFromActionRequired = useCallback((orderId) => {
    dispatch({ type: 'REMOVE_FROM_ACTION_REQUIRED', payload: orderId });
  }, []);

  const setPage = useCallback((page) => {
    dispatch({ type: 'SET_PAGE', payload: page });
  }, []);

  const setFilters = useCallback((filters) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  }, []);

  const clearFilters = useCallback(() => {
    dispatch({ type: 'CLEAR_FILTERS' });
  }, []);

  const setActiveTab = useCallback((tab) => {
    dispatch({ type: 'SET_ACTIVE_TAB', payload: tab });
  }, []);

  const value = {
    ...state,
    setLoading,
    setError,
    setOrders,
    setActionRequiredOrders,
    updateOrder,
    removeFromActionRequired,
    setPage,
    setFilters,
    clearFilters,
    setActiveTab
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
}

export default OrderContext;
