import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Tabs from '../../components/Tabs';
import SearchFilter from '../../components/SearchFilter';
import OrderTable from '../../components/OrderTable';
import Pagination from '../../components/Pagination';
import { mockOrders, filterOrders, paginateOrders, getActionRequiredOrders } from '../../utils/mockData';
import './OrdersPage.css';

const tabs = [
  { id: 'action-required', label: 'Action Required' },
  { id: 'all-orders', label: 'All Orders' }
];

function OrdersPage() {
  const [activeTab, setActiveTab] = useState('action-required');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    department: '',
    dateRange: { start: null, end: null }
  });

  const ordersPerPage = 20;

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      if (activeTab === 'action-required') {
        setOrders(getActionRequiredOrders());
      } else {
        setOrders(mockOrders);
      }
      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [activeTab]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, activeTab]);

  const handleTabChange = useCallback((tabId) => {
    setActiveTab(tabId);
    setFilters({
      search: '',
      status: '',
      department: '',
      dateRange: { start: null, end: null }
    });
  }, []);

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters({
      search: '',
      status: '',
      department: '',
      dateRange: { start: null, end: null }
    });
  }, []);

  const handleIgnoreOrder = useCallback(async (orderId, reason) => {
    setOrders(prev => prev.map(order => {
      if (order.id === orderId) {
        return {
          ...order,
          status: 'ignored',
          requiresAction: false,
          ignoredReason: reason,
          timeline: [
            { timestamp: new Date().toISOString(), event: 'Order ignored', details: reason },
            ...order.timeline
          ]
        };
      }
      return order;
    }));

    if (activeTab === 'action-required') {
      setOrders(prev => prev.filter(order => order.id !== orderId));
    }
  }, [activeTab]);

  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
  }, []);

  const filteredOrders = useMemo(() => {
    return filterOrders(orders, filters);
  }, [orders, filters]);

  const paginatedData = useMemo(() => {
    return paginateOrders(filteredOrders, currentPage, ordersPerPage);
  }, [filteredOrders, currentPage]);

  const tabCounts = useMemo(() => ({
    'action-required': getActionRequiredOrders().length,
    'all-orders': mockOrders.length
  }), []);

  return (
    <div className="orders-page">
      <div className="orders-page-header">
        <h1 className="page-title">Orders</h1>
        <p className="page-subtitle">Manage and track all Shopify orders</p>
      </div>

      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        counts={tabCounts}
      />

      <SearchFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
      />

      {loading ? (
        <div className="orders-loading">
          <div className="loading-spinner"></div>
          <p>Loading orders...</p>
        </div>
      ) : (
        <>
          <OrderTable
            orders={paginatedData.orders}
            showIgnoreButton={activeTab === 'action-required'}
            onIgnoreOrder={handleIgnoreOrder}
          />

          <Pagination
            currentPage={currentPage}
            totalPages={paginatedData.totalPages}
            totalItems={paginatedData.total}
            itemsPerPage={ordersPerPage}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}

export default OrdersPage;
