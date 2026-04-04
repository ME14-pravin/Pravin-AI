import { useState } from 'react';
import { ordersApi } from '../../services/api';
import './DepartmentButton.css';

const STATUS_CONFIG = {
  'NA': {
    color: 'na',
    label: 'NA',
    disabled: true
  },
  'PENDING': {
    color: 'pending',
    label: 'PENDING',
    icon: 'print',
    action: 'print'
  },
  'IN-PROGRESS': {
    color: 'in-progress',
    label: 'Printing...',
    icon: 'spinner',
    disabled: true
  },
  'SUCCESS': {
    color: 'success',
    label: 'Success',
    icon: 'check',
    action: 'download'
  },
  'FAILED': {
    color: 'failed',
    label: 'Failed',
    icon: 'x',
    actions: ['retry', 'download']
  }
};

export default function DepartmentButton({ 
  orderId, 
  department, 
  status, 
  disabled = false,
  onStatusChange 
}) {
  const [loading, setLoading] = useState(false);
  const config = STATUS_CONFIG[status] || STATUS_CONFIG['NA'];

  const handlePrint = async () => {
    if (loading || config.disabled || disabled) return;
    
    setLoading(true);
    try {
      await ordersApi.triggerPrint(orderId, department);
      onStatusChange?.(department, 'IN-PROGRESS');
    } catch (error) {
      console.error('Print failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = async () => {
    if (loading || disabled) return;
    
    setLoading(true);
    try {
      await ordersApi.retryPrint(orderId, department);
      onStatusChange?.(department, 'IN-PROGRESS');
    } catch (error) {
      console.error('Retry failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    const url = ordersApi.downloadPdf(orderId, department);
    window.open(url, '_blank');
  };

  if (status === 'FAILED') {
    return (
      <div className="department-btn-group">
        <button 
          className={`department-btn department-btn--failed`}
          onClick={handleRetry}
          disabled={loading || disabled}
          title="Retry print"
        >
          {loading ? (
            <span className="spinner" />
          ) : (
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          )}
          <span className="btn-label">Retry</span>
        </button>
        <button 
          className="department-btn department-btn--download"
          onClick={handleDownload}
          disabled={disabled}
          title="Download PDF"
        >
          <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
        </button>
      </div>
    );
  }

  const isDisabled = config.disabled || disabled || loading;

  return (
    <button 
      className={`department-btn department-btn--${config.color}`}
      onClick={config.action === 'print' ? handlePrint : config.action === 'download' ? handleDownload : undefined}
      disabled={isDisabled}
      title={config.label}
    >
      {loading || config.icon === 'spinner' ? (
        <span className="spinner" />
      ) : config.icon === 'print' ? (
        <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
        </svg>
      ) : config.icon === 'check' ? (
        <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 13l4 4L19 7" />
        </svg>
      ) : config.icon === 'x' ? (
        <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M6 18L18 6M6 6l12 12" />
        </svg>
      ) : null}
      <span className="btn-label">{config.label}</span>
    </button>
  );
}
