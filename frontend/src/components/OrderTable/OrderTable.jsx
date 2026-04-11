import { DepartmentButton } from '../DepartmentButton/DepartmentButton.jsx';
import { IgnoreButton } from '../IgnoreButton/IgnoreButton.jsx';
import './OrderTable.css';

export function OrderTable({
  orders,
  mode,
  busyKey,
  onDepartmentAction,
  onIgnore,
  onOpenTimeline,
}) {
  return (
    <div className="oma-table-wrap">
      <table className="oma-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Order date</th>
            <th>Delivery</th>
            <th>DM</th>
            <th>Confectionery</th>
            <th>Design</th>
            <th>Timeline</th>
            {mode === 'action' && <th>Ignore</th>}
          </tr>
        </thead>
        <tbody>
          {orders.map((row) => (
            <tr key={row.order_id}>
              <td>
                <div className="oma-cell-order">{row.order_number}</div>
                {row.reserved && <span className="oma-badge">Reserved</span>}
              </td>
              <td>{row.customer_name}</td>
              <td className="oma-nowrap">{formatDate(row.order_created_at)}</td>
              <td>
                <div className="oma-delivery">
                  {row.delivery_date && <div>{row.delivery_date}</div>}
                  {row.delivery_slot && <div className="oma-delivery-slot">{row.delivery_slot}</div>}
                </div>
              </td>
              {['dm', 'confectionery', 'design'].map((dept) => (
                <td key={dept}>
                  <DepartmentButton
                    department={dept}
                    status={row[`${dept}_status`]}
                    busy={busyKey === `${row.order_id}:${dept}`}
                    onPrint={() => onDepartmentAction(row, dept, 'print')}
                    onRetry={() => onDepartmentAction(row, dept, 'retry')}
                    onDownload={() => onDepartmentAction(row, dept, 'download')}
                  />
                </td>
              ))}
              <td>
                <button
                  type="button"
                  className="oma-btn oma-btn-ghost"
                  onClick={() => onOpenTimeline(row.order_id)}
                >
                  History
                </button>
              </td>
              {mode === 'action' && (
                <td>
                  <IgnoreButton
                    ignored={row.is_ignored}
                    disabled={busyKey === `${row.order_id}:ignore`}
                    onToggle={() => onIgnore(row)}
                  />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {orders.length === 0 && <p className="oma-empty">No orders match the current filters.</p>}
    </div>
  );
}

function formatDate(iso) {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
}
