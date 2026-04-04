import React, { useState } from 'react';
import DepartmentStatus from '../DepartmentStatus';
import Timeline from '../Timeline';
import IgnoreButton from '../IgnoreButton';
import { formatDate, formatTime, formatCurrency, getStatusLabel, getStatusColor } from '../../utils/formatters';
import './OrderTable.css';

function OrderTable({ orders, showIgnoreButton = false, onIgnoreOrder, onOrderClick }) {
  const [expandedOrder, setExpandedOrder] = useState(null);

  const handleRowClick = (order) => {
    if (expandedOrder === order.id) {
      setExpandedOrder(null);
    } else {
      setExpandedOrder(order.id);
    }
    onOrderClick?.(order);
  };

  if (!orders || orders.length === 0) {
    return (
      <div className="order-table-empty">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
          <path d="M6 12H42M6 24H42M6 36H30" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        <h3>No orders found</h3>
        <p>There are no orders matching your current filters.</p>
      </div>
    );
  }

  return (
    <div className="order-table-wrapper">
      <table className="order-table">
        <thead>
          <tr>
            <th className="col-order">Order</th>
            <th className="col-customer">Customer</th>
            <th className="col-date">Order Date</th>
            <th className="col-delivery">Delivery</th>
            <th className="col-status">Status</th>
            <th className="col-departments">Departments</th>
            <th className="col-timeline">Timeline</th>
            {showIgnoreButton && <th className="col-actions">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <React.Fragment key={order.id}>
              <tr 
                className={`order-row ${expandedOrder === order.id ? 'expanded' : ''} ${order.requiresAction ? 'requires-action' : ''}`}
                onClick={() => handleRowClick(order)}
              >
                <td className="col-order">
                  <div className="order-info">
                    <span className="order-id">{order.shopifyOrderId}</span>
                    <span className="order-amount">{formatCurrency(order.totalAmount)}</span>
                  </div>
                </td>
                <td className="col-customer">
                  <div className="customer-info">
                    <span className="customer-name">{order.customerName}</span>
                    <span className="customer-email">{order.customerEmail}</span>
                  </div>
                </td>
                <td className="col-date">
                  <div className="date-info">
                    <span className="date">{formatDate(order.orderDate)}</span>
                    <span className="time">{formatTime(order.orderDate)}</span>
                  </div>
                </td>
                <td className="col-delivery">
                  <div className="date-info">
                    <span className="date">{formatDate(order.deliveryDate)}</span>
                    <span className="time">{formatTime(order.deliveryDate)}</span>
                  </div>
                </td>
                <td className="col-status">
                  <span 
                    className="status-badge"
                    style={{ 
                      backgroundColor: `${getStatusColor(order.status)}20`,
                      color: getStatusColor(order.status)
                    }}
                  >
                    {getStatusLabel(order.status)}
                  </span>
                </td>
                <td className="col-departments">
                  <DepartmentStatus departments={order.departments} compact />
                </td>
                <td className="col-timeline">
                  <Timeline events={order.timeline} compact />
                </td>
                {showIgnoreButton && (
                  <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                    <IgnoreButton 
                      orderId={order.id}
                      onIgnore={onIgnoreOrder}
                    />
                  </td>
                )}
              </tr>
              {expandedOrder === order.id && (
                <tr className="order-details-row">
                  <td colSpan={showIgnoreButton ? 8 : 7}>
                    <div className="order-details">
                      <div className="order-details-section">
                        <h4>Order Items</h4>
                        <div className="order-items">
                          {order.items.map((item) => (
                            <div key={item.id} className="order-item">
                              <span className="item-quantity">{item.quantity}x</span>
                              <span className="item-name">{item.name}</span>
                              <span className="item-department">{item.department}</span>
                              <span className="item-price">{formatCurrency(item.price)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="order-details-section">
                        <h4>Department Status</h4>
                        <DepartmentStatus departments={order.departments} />
                      </div>
                      <div className="order-details-section">
                        <h4>Timeline</h4>
                        <Timeline events={order.timeline} />
                      </div>
                      {order.actionReason && (
                        <div className="order-details-section action-reason">
                          <h4>Action Required</h4>
                          <p>{order.actionReason}</p>
                        </div>
                      )}
                      {order.ignoredReason && (
                        <div className="order-details-section ignored-reason">
                          <h4>Ignored Reason</h4>
                          <p>{order.ignoredReason}</p>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>

      <div className="order-cards">
        {orders.map((order) => (
          <div 
            key={order.id}
            className={`order-card ${order.requiresAction ? 'requires-action' : ''}`}
            onClick={() => handleRowClick(order)}
          >
            <div className="order-card-header">
              <div className="order-card-id">
                <span className="order-id">{order.shopifyOrderId}</span>
                <span 
                  className="status-badge"
                  style={{ 
                    backgroundColor: `${getStatusColor(order.status)}20`,
                    color: getStatusColor(order.status)
                  }}
                >
                  {getStatusLabel(order.status)}
                </span>
              </div>
              <span className="order-amount">{formatCurrency(order.totalAmount)}</span>
            </div>

            <div className="order-card-customer">
              <span className="customer-name">{order.customerName}</span>
              <span className="customer-email">{order.customerEmail}</span>
            </div>

            <div className="order-card-dates">
              <div className="order-card-date">
                <span className="date-label">Ordered</span>
                <span className="date-value">{formatDate(order.orderDate)} {formatTime(order.orderDate)}</span>
              </div>
              <div className="order-card-date">
                <span className="date-label">Delivery</span>
                <span className="date-value">{formatDate(order.deliveryDate)} {formatTime(order.deliveryDate)}</span>
              </div>
            </div>

            <div className="order-card-departments">
              <DepartmentStatus departments={order.departments} compact />
            </div>

            <div className="order-card-timeline">
              <Timeline events={order.timeline} compact />
            </div>

            {showIgnoreButton && (
              <div className="order-card-actions" onClick={(e) => e.stopPropagation()}>
                <IgnoreButton 
                  orderId={order.id}
                  onIgnore={onIgnoreOrder}
                />
              </div>
            )}

            {expandedOrder === order.id && (
              <div className="order-card-details">
                <div className="order-details-section">
                  <h4>Order Items</h4>
                  <div className="order-items">
                    {order.items.map((item) => (
                      <div key={item.id} className="order-item">
                        <span className="item-quantity">{item.quantity}x</span>
                        <span className="item-name">{item.name}</span>
                        <span className="item-department">{item.department}</span>
                        <span className="item-price">{formatCurrency(item.price)}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="order-details-section">
                  <h4>Full Timeline</h4>
                  <Timeline events={order.timeline} />
                </div>
                {order.actionReason && (
                  <div className="order-details-section action-reason">
                    <h4>Action Required</h4>
                    <p>{order.actionReason}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default OrderTable;
