import { downloadPdfUrl } from '../../services/api.js';
import './DepartmentButton.css';

const LABELS = { dm: 'DM', confectionery: 'Confectionery', design: 'Design' };

const STATUS_CLASS = {
  NA: 'oma-dept--na',
  PENDING: 'oma-dept--pending',
  'IN-PROGRESS': 'oma-dept--progress',
  SUCCESS: 'oma-dept--success',
  FAILED: 'oma-dept--failed',
};

export default function DepartmentButton({
  department,
  status,
  orderId,
  busy,
  onPrint,
  onRetry,
}) {
  const cls = STATUS_CLASS[status] || 'oma-dept--na';
  const label = LABELS[department] || department;

  const handleMain = () => {
    if (status === 'PENDING') onPrint?.();
    if (status === 'SUCCESS') {
      window.open(downloadPdfUrl(orderId, department), '_blank');
    }
  };

  const disabled =
    status === 'NA' || status === 'IN-PROGRESS' || busy;

  return (
    <div className={`oma-dept ${cls}`}>
      <div className="oma-dept__label">{label}</div>
      <div className="oma-dept__status">{status === 'IN-PROGRESS' && busy ? 'Printing…' : status}</div>
      <div className="oma-dept__actions">
        {status === 'PENDING' && (
          <button type="button" className="oma-dept__btn" disabled={disabled} onClick={handleMain}>
            Print
          </button>
        )}
        {status === 'IN-PROGRESS' && (
          <button type="button" className="oma-dept__btn" disabled>
            …
          </button>
        )}
        {status === 'SUCCESS' && (
          <button type="button" className="oma-dept__btn" onClick={handleMain}>
            Download PDF
          </button>
        )}
        {status === 'FAILED' && (
          <>
            <button type="button" className="oma-dept__btn" disabled={busy} onClick={() => onRetry?.()}>
              Retry
            </button>
            <button
              type="button"
              className="oma-dept__btn oma-dept__btn--ghost"
              onClick={() => window.open(downloadPdfUrl(orderId, department), '_blank')}
            >
              PDF
            </button>
          </>
        )}
      </div>
    </div>
  );
}
