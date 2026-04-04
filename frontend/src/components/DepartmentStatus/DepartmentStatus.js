import React from 'react';
import './DepartmentStatus.css';

const departmentIcons = {
  kitchen: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M2 3V13M6 3V8M6 8H10M6 8V13M14 3C14 3 14 6 12 8C10 10 10 13 10 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  bakery: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 2C5 2 3 4 3 6C3 8 4 9 4 11H12C12 9 13 8 13 6C13 4 11 2 8 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M4 11V13C4 13.5523 4.44772 14 5 14H11C11.5523 14 12 13.5523 12 13V11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  packaging: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M2 4L8 1L14 4V12L8 15L2 12V4Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 4L8 7M8 7L14 4M8 7V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  delivery: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M1 9H10V3H1V9Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10 5H13L15 8V11H10V5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="4" cy="12" r="2" stroke="currentColor" strokeWidth="1.5"/>
      <circle cx="12" cy="12" r="2" stroke="currentColor" strokeWidth="1.5"/>
    </svg>
  )
};

const departmentColors = {
  kitchen: '#ef4444',
  bakery: '#f59e0b',
  packaging: '#3b82f6',
  delivery: '#22c55e'
};

const statusStyles = {
  pending: { bg: '#fef3c7', color: '#92400e', label: 'Pending' },
  processing: { bg: '#dbeafe', color: '#1e40af', label: 'Processing' },
  completed: { bg: '#dcfce7', color: '#166534', label: 'Completed' },
  failed: { bg: '#fee2e2', color: '#991b1b', label: 'Failed' },
  ignored: { bg: '#f1f5f9', color: '#475569', label: 'Ignored' }
};

function DepartmentStatus({ departments, onStatusClick, compact = false }) {
  const departmentList = ['kitchen', 'bakery', 'packaging', 'delivery'];

  if (compact) {
    return (
      <div className="department-status-compact">
        {departmentList.map((dept) => {
          const status = departments[dept]?.status || 'pending';
          const style = statusStyles[status];
          return (
            <button
              key={dept}
              className="dept-status-dot"
              style={{ 
                backgroundColor: status === 'completed' ? departmentColors[dept] : style.bg,
                borderColor: departmentColors[dept]
              }}
              title={`${dept.charAt(0).toUpperCase() + dept.slice(1)}: ${style.label}`}
              onClick={() => onStatusClick?.(dept)}
            >
              {status === 'completed' && (
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path d="M2 5L4 7L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="department-status">
      {departmentList.map((dept) => {
        const status = departments[dept]?.status || 'pending';
        const style = statusStyles[status];
        const deptColor = departmentColors[dept];

        return (
          <button
            key={dept}
            className={`dept-status-btn ${status}`}
            style={{ 
              '--dept-color': deptColor,
              '--status-bg': style.bg,
              '--status-color': style.color
            }}
            onClick={() => onStatusClick?.(dept)}
          >
            <span className="dept-icon" style={{ color: deptColor }}>
              {departmentIcons[dept]}
            </span>
            <span className="dept-name">{dept.charAt(0).toUpperCase() + dept.slice(1)}</span>
            <span className="dept-status-badge" style={{ backgroundColor: style.bg, color: style.color }}>
              {style.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default DepartmentStatus;
