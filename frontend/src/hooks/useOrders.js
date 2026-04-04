import { useState, useEffect, useCallback } from 'react';
import { ordersApi } from '../services/api';
import { subscribeToEvent } from '../services/socket';

export function useOrders(type = 'all', initialFilters = {}) {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  });
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = useCallback(async (page = 1) => {
    setLoading(true);
    setError(null);
    
    try {
      const params = { page, limit: 20, ...filters };
      const response = type === 'action-required' 
        ? await ordersApi.getActionRequired(params)
        : await ordersApi.getAll(params);
      
      setOrders(response.data.orders);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [type, filters]);

  useEffect(() => {
    fetchOrders(pagination.page);
  }, [fetchOrders]);

  useEffect(() => {
    const unsubscribeStatus = subscribeToEvent('order_status_update', (data) => {
      setOrders(prevOrders => 
        prevOrders.map(order => {
          if (order.order_id === data.order_id) {
            if (data.department) {
              return {
                ...order,
                [`${data.department}_status`]: data.status
              };
            }
            if (typeof data.is_ignored !== 'undefined') {
              return { ...order, is_ignored: data.is_ignored };
            }
          }
          return order;
        })
      );
    });

    const unsubscribeNew = subscribeToEvent('new_order', (data) => {
      if (pagination.page === 1) {
        setOrders(prevOrders => [data.order, ...prevOrders.slice(0, 19)]);
        setPagination(prev => ({ ...prev, total: prev.total + 1 }));
      }
    });

    const unsubscribeCancelled = subscribeToEvent('order_cancelled', (data) => {
      setOrders(prevOrders => 
        prevOrders.filter(order => order.order_id !== data.order_id)
      );
    });

    return () => {
      unsubscribeStatus();
      unsubscribeNew();
      unsubscribeCancelled();
    };
  }, [pagination.page]);

  const changePage = (newPage) => {
    fetchOrders(newPage);
  };

  const applyFilters = (newFilters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const resetFilters = () => {
    setFilters({});
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const refresh = () => {
    fetchOrders(pagination.page);
  };

  return {
    orders,
    pagination,
    filters,
    loading,
    error,
    changePage,
    applyFilters,
    resetFilters,
    refresh
  };
}
