import { useState, useEffect } from 'react';
import { ordersApi } from '../../services/api';
import './Timeline.css';

const EVENT_ICONS = {
  'WEBHOOK_RECEIVED': '🔔',
  'RULE_EVALUATED': '📋',
  'PDF_GENERATED': '📄',
  'PRINT_TRIGGERED': '🖨️',
  'PRINT_RESULT': '✅',
  'ORDER_IGNORED': '🚫',
  'ORDER_UNIGNORED': '👁️',
  'ORDER_CANCELLED': '❌',
  'PRINT_CANCELLED': '🛑',
  'PRINTER_VALIDATION_FAILED': '⚠️',
  'MANUAL_PRINT_TRIGGERED': '👆'
};

const EVENT_COLORS = {
  'WEBHOOK_RECEIVED': 'info',
  'RULE_EVALUATED': 'info',
  'PDF_GENERATED': 'info',
  'PRINT_TRIGGERED': 'info',
  'PRINT_RESULT': 'success',
  'ORDER_IGNORED': 'warning',
  'ORDER_UNIGNORED': 'info',
  'ORDER_CANCELLED': 'error',
  'PRINT_CANCELLED': 'error',
  'PRINTER_VALIDATION_FAILED': 'error',
  'MANUAL_PRINT_TRIGGERED': 'info'
};

export default function Timeline({ orderId, isOpen, onClose }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && orderId) {
      fetchTimeline();
    }
  }, [isOpen, orderId]);

  const fetchTimeline = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await ordersApi.getTimeline(orderId);
      setEvents(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  if (!isOpen) return null;

  return (
    <div className="timeline-overlay" onClick={onClose}>
      <div className="timeline-drawer" onClick={e => e.stopPropagation()}>
        <div className="timeline-header">
          <h2 className="timeline-title">Order Timeline</h2>
          <button className="timeline-close" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="timeline-content">
          {loading ? (
            <div className="timeline-loading">
              <span className="spinner" />
              <span>Loading timeline...</span>
            </div>
          ) : error ? (
            <div className="timeline-error">
              <p>Failed to load timeline: {error}</p>
              <button className="btn btn-secondary" onClick={fetchTimeline}>Retry</button>
            </div>
          ) : events.length === 0 ? (
            <div className="timeline-empty">
              <p>No timeline events found</p>
            </div>
          ) : (
            <ul className="timeline-list">
              {events.map((event, index) => (
                <li key={event.id || index} className="timeline-item">
                  <div className="timeline-marker">
                    <span className="timeline-icon">{EVENT_ICONS[event.event_type] || '📌'}</span>
                    {index < events.length - 1 && <div className="timeline-line" />}
                  </div>
                  <div className="timeline-event">
                    <div className="timeline-event-header">
                      <span className={`timeline-badge badge-${EVENT_COLORS[event.event_type] || 'neutral'}`}>
                        {event.event_type.replace(/_/g, ' ')}
                      </span>
                      {event.department && (
                        <span className="timeline-department">{event.department.toUpperCase()}</span>
                      )}
                    </div>
                    <p className="timeline-message">{event.message}</p>
                    <time className="timeline-time">{formatTimestamp(event.timestamp)}</time>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
