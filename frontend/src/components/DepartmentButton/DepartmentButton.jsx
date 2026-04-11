import './DepartmentButton.css';

const LABELS = { dm: 'DM', confectionery: 'Conf.', design: 'Design' };

export function DepartmentButton({
  department,
  status,
  busy,
  onPrint,
  onRetry,
  onDownload,
}) {
  const label = LABELS[department] || department;
  const st = status || 'PENDING';

  const content = () => {
    if (st === 'NA') {
      return (
        <button type="button" className="dept-btn dept-btn--na" disabled>
          {label}
        </button>
      );
    }
    if (st === 'PENDING') {
      return (
        <button type="button" className="dept-btn dept-btn--pending" onClick={onPrint} disabled={busy}>
          {busy ? '…' : `Print ${label}`}
        </button>
      );
    }
    if (st === 'IN-PROGRESS') {
      return (
        <button type="button" className="dept-btn dept-btn--progress" disabled>
          <span className="dept-spinner" aria-hidden />
          {label}
        </button>
      );
    }
    if (st === 'SUCCESS') {
      return (
        <div className="dept-btn-group">
          <span className="dept-btn dept-btn--success dept-btn--static">{label} ✓</span>
          <button type="button" className="dept-link" onClick={onDownload}>
            PDF
          </button>
        </div>
      );
    }
    if (st === 'FAILED') {
      return (
        <div className="dept-btn-group dept-btn-group--fail">
          <span className="dept-btn dept-btn--failed dept-btn--static">{label}</span>
          <button type="button" className="dept-link" onClick={onRetry} disabled={busy}>
            Retry
          </button>
          <button type="button" className="dept-link" onClick={onDownload}>
            PDF
          </button>
        </div>
      );
    }
    return null;
  };

  return <div className="dept-wrap">{content()}</div>;
}
