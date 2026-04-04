import { useState } from 'react';
import { useOrders } from '../../hooks/useOrders';
import Filters from '../../components/Filters';
import OrderTable from '../../components/OrderTable';
import './OrderManagement.css';

export default function OrderManagement() {
  const [activeTab, setActiveTab] = useState('action-required');
  
  const actionRequiredOrders = useOrders('action-required');
  const allOrders = useOrders('all');
  
  const currentOrders = activeTab === 'action-required' ? actionRequiredOrders : allOrders;

  return (
    <div className="order-management">
      <header className="page-header">
        <h1 className="page-title">Order Management Automation</h1>
      </header>

      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'action-required' ? 'tab--active' : ''}`}
          onClick={() => setActiveTab('action-required')}
        >
          Action Required
          {actionRequiredOrders.pagination.total > 0 && (
            <span className="tab-badge">{actionRequiredOrders.pagination.total}</span>
          )}
        </button>
        <button 
          className={`tab ${activeTab === 'all' ? 'tab--active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All Orders
        </button>
      </div>

      <Filters 
        filters={currentOrders.filters}
        onApply={currentOrders.applyFilters}
        onReset={currentOrders.resetFilters}
      />

      {currentOrders.error && (
        <div className="error-banner">
          <p>{currentOrders.error}</p>
          <button className="btn btn-secondary" onClick={currentOrders.refresh}>Retry</button>
        </div>
      )}

      <OrderTable 
        orders={currentOrders.orders}
        showIgnore={activeTab === 'action-required'}
        loading={currentOrders.loading}
      />

      {currentOrders.pagination.totalPages > 1 && (
        <div className="pagination">
          <button 
            className="pagination-btn"
            onClick={() => currentOrders.changePage(currentOrders.pagination.page - 1)}
            disabled={currentOrders.pagination.page <= 1}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 19l-7-7 7-7" />
            </svg>
            Previous
          </button>
          
          <div className="pagination-info">
            Page {currentOrders.pagination.page} of {currentOrders.pagination.totalPages}
            <span className="pagination-total">({currentOrders.pagination.total} orders)</span>
          </div>
          
          <button 
            className="pagination-btn"
            onClick={() => currentOrders.changePage(currentOrders.pagination.page + 1)}
            disabled={currentOrders.pagination.page >= currentOrders.pagination.totalPages}
          >
            Next
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
