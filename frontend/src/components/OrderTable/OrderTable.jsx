import { useState } from 'react';
import DepartmentButton from '../DepartmentButton';
import IgnoreButton from '../IgnoreButton';
import Timeline from '../Timeline';
import './OrderTable.css';

export default function OrderTable({ orders, showIgnore = false, loading = false }) {
  const [timelineOrder, setTimelineOrder] = useState(null);

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="order-table-loading">
        <span className="spinner" />
        <span>Loading orders...</span>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="order-table-empty">
        <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <p>No orders found</p>
      </div>
    );
  }

  return (
    <>
      <div className="order-table-container">
        <table className="order-table">
          <thead>
            <tr>
              <th>Order No</th>
              <th>Order Date</th>
              <th>Customer</th>
              <th>Delivery Date</th>
              <th>Delivery Time</th>
              <th>Specific Time</th>
              <th>Reserved</th>
              <th>DM</th>
              <th>Confectionery</th>
              <th>Design</th>
              <th>Timeline</th>
              {showIgnore && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr 
                key={order.order_id} 
                className={order.is_ignored ? 'row-ignored' : ''}
              >
                <td className="cell-order-no">{order.order_number}</td>
                <td className="cell-date">{formatDateTime(order.order_created_at)}</td>
                <td className="cell-customer">{order.customer_name}</td>
                <td className="cell-date">{formatDate(order.delivery_date)}</td>
                <td className="cell-time">{order.delivery_time || '-'}</td>
                <td className="cell-time">{order.specific_delivery_time || '-'}</td>
                <td className="cell-reserved">
                  <span className={`badge ${order.reserved ? 'badge-success' : 'badge-neutral'}`}>
                    {order.reserved ? 'Yes' : 'No'}
                  </span>
                </td>
                <td className="cell-status">
                  <DepartmentButton
                    orderId={order.order_id}
                    department="dm"
                    status={order.dm_status}
                    disabled={order.is_ignored}
                  />
                </td>
                <td className="cell-status">
                  <DepartmentButton
                    orderId={order.order_id}
                    department="confectionery"
                    status={order.confectionery_status}
                    disabled={order.is_ignored}
                  />
                </td>
                <td className="cell-status">
                  <DepartmentButton
                    orderId={order.order_id}
                    department="design"
                    status={order.design_status}
                    disabled={order.is_ignored}
                  />
                </td>
                <td className="cell-timeline">
                  <button 
                    className="timeline-btn"
                    onClick={() => setTimelineOrder(order.order_id)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </button>
                </td>
                {showIgnore && (
                  <td className="cell-action">
                    <IgnoreButton
                      orderId={order.order_id}
                      isIgnored={order.is_ignored}
                    />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Timeline
        orderId={timelineOrder}
        isOpen={!!timelineOrder}
        onClose={() => setTimelineOrder(null)}
      />

      <div className="order-cards">
        {orders.map((order) => (
          <div 
            key={order.order_id} 
            className={`order-card ${order.is_ignored ? 'card-ignored' : ''}`}
          >
            <div className="card-header">
              <span className="card-order-no">{order.order_number}</span>
              <button 
                className="timeline-btn"
                onClick={() => setTimelineOrder(order.order_id)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>
            </div>
            
            <div className="card-customer">{order.customer_name}</div>
            
            <div className="card-details">
              <div className="card-detail">
                <span className="detail-label">Order Date</span>
                <span className="detail-value">{formatDateTime(order.order_created_at)}</span>
              </div>
              <div className="card-detail">
                <span className="detail-label">Delivery</span>
                <span className="detail-value">{formatDate(order.delivery_date)}</span>
              </div>
              <div className="card-detail">
                <span className="detail-label">Time</span>
                <span className="detail-value">{order.delivery_time || '-'}</span>
              </div>
            </div>
            
            <div className="card-statuses">
              <div className="card-status">
                <span className="status-label">DM</span>
                <DepartmentButton
                  orderId={order.order_id}
                  department="dm"
                  status={order.dm_status}
                  disabled={order.is_ignored}
                />
              </div>
              <div className="card-status">
                <span className="status-label">CONF</span>
                <DepartmentButton
                  orderId={order.order_id}
                  department="confectionery"
                  status={order.confectionery_status}
                  disabled={order.is_ignored}
                />
              </div>
              <div className="card-status">
                <span className="status-label">DESIGN</span>
                <DepartmentButton
                  orderId={order.order_id}
                  department="design"
                  status={order.design_status}
                  disabled={order.is_ignored}
                />
              </div>
            </div>
            
            {showIgnore && (
              <div className="card-actions">
                <IgnoreButton
                  orderId={order.order_id}
                  isIgnored={order.is_ignored}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
