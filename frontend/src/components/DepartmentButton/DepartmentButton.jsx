const colors = {
  NA: { bg: '#e5e7eb', fg: '#6b7280', border: '#d1d5db' },
  PENDING: { bg: '#ffedd5', fg: '#c2410c', border: '#fdba74' },
  'IN-PROGRESS': { bg: '#dbeafe', fg: '#1d4ed8', border: '#93c5fd' },
  SUCCESS: { bg: '#dcfce7', fg: '#15803d', border: '#86efac' },
  FAILED: { bg: '#fee2e2', fg: '#b91c1c', border: '#fecaca' },
};

export default function DepartmentButton({
  label,
  status,
  loading,
  onPrint,
  onRetry,
  onDownload,
  disabled,
}) {
  const c = colors[status] || colors.NA;
  const isNa = status === 'NA';
  const isPending = status === 'PENDING';
  const isProgress = status === 'IN-PROGRESS';
  const isSuccess = status === 'SUCCESS';
  const isFailed = status === 'FAILED';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        minWidth: 140,
      }}
    >
      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--oma-muted)' }}>{label}</div>
      <div
        style={{
          border: `1px solid ${c.border}`,
          background: c.bg,
          color: c.fg,
          borderRadius: 8,
          padding: '10px 12px',
          fontWeight: 600,
          fontSize: 13,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <span>{status}</span>
        {isProgress && <Spinner />}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {isPending && (
          <button type="button" disabled={disabled} onClick={onPrint} style={smallBtn('#ea580c')}>
            Print
          </button>
        )}
        {isProgress && <button disabled style={smallBtn('#94a3b8')}>Printing…</button>}
        {isSuccess && (
          <button type="button" onClick={onDownload} style={smallBtn('#16a34a')}>
            Download PDF
          </button>
        )}
        {isFailed && (
          <>
            <button type="button" disabled={disabled} onClick={onRetry} style={smallBtn('#dc2626')}>
              Retry
            </button>
            <button type="button" onClick={onDownload} style={smallBtn('#64748b')}>
              Download
            </button>
          </>
        )}
        {isNa && (
          <button disabled style={smallBtn('#9ca3af')}>
            N/A
          </button>
        )}
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <span
      style={{
        width: 14,
        height: 14,
        border: '2px solid #93c5fd',
        borderTopColor: 'transparent',
        borderRadius: '50%',
        display: 'inline-block',
        animation: 'oma-spin 0.8s linear infinite',
      }}
    />
  );
}

function smallBtn(bg) {
  return {
    padding: '6px 10px',
    fontSize: 12,
    borderRadius: 6,
    border: 'none',
    background: bg,
    color: '#fff',
    cursor: 'pointer',
    fontWeight: 600,
  };
}
