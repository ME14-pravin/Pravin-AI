import React, { useState } from 'react';
import './IgnoreButton.css';

function IgnoreButton({ orderId, onIgnore, disabled = false }) {
  const [showModal, setShowModal] = useState(false);
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleIgnoreClick = () => {
    setShowModal(true);
  };

  const handleCancel = () => {
    setShowModal(false);
    setReason('');
  };

  const handleConfirm = async () => {
    if (!reason.trim()) return;

    setIsSubmitting(true);
    try {
      await onIgnore(orderId, reason);
      setShowModal(false);
      setReason('');
    } catch (error) {
      console.error('Failed to ignore order:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const predefinedReasons = [
    'Test order',
    'Duplicate order',
    'Customer requested cancellation',
    'Payment issue',
    'Out of stock items'
  ];

  return (
    <>
      <button 
        className="ignore-btn"
        onClick={handleIgnoreClick}
        disabled={disabled}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M2 2L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5"/>
        </svg>
        <span>Ignore</span>
      </button>

      {showModal && (
        <div className="ignore-modal-overlay" onClick={handleCancel}>
          <div className="ignore-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ignore-modal-header">
              <h3>Ignore Order</h3>
              <button className="ignore-modal-close" onClick={handleCancel}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            <div className="ignore-modal-body">
              <p className="ignore-modal-description">
                This will mark the order as ignored and remove it from the action required list. 
                Please provide a reason for ignoring this order.
              </p>

              <div className="ignore-reason-quick">
                <label className="ignore-label">Quick select:</label>
                <div className="ignore-reason-chips">
                  {predefinedReasons.map((presetReason) => (
                    <button
                      key={presetReason}
                      className={`ignore-reason-chip ${reason === presetReason ? 'active' : ''}`}
                      onClick={() => setReason(presetReason)}
                    >
                      {presetReason}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ignore-reason-custom">
                <label className="ignore-label" htmlFor="ignore-reason">
                  Reason <span className="required">*</span>
                </label>
                <textarea
                  id="ignore-reason"
                  className="ignore-textarea"
                  placeholder="Enter reason for ignoring this order..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                />
              </div>
            </div>

            <div className="ignore-modal-footer">
              <button 
                className="ignore-modal-btn cancel"
                onClick={handleCancel}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button 
                className="ignore-modal-btn confirm"
                onClick={handleConfirm}
                disabled={!reason.trim() || isSubmitting}
              >
                {isSubmitting ? 'Ignoring...' : 'Confirm Ignore'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default IgnoreButton;
