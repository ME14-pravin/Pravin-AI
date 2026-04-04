import { useState } from 'react';
import { usePrinters } from '../../hooks/usePrinters';
import './PrinterSettings.css';

const DEPARTMENTS = [
  { value: 'dm', label: 'DM' },
  { value: 'confectionery', label: 'Confectionery' },
  { value: 'design', label: 'Design' }
];

export default function PrinterSettings() {
  const { printers, loading, error, refresh, assignDepartment, toggleActive, getDepartmentPrinter } = usePrinters();
  const [updating, setUpdating] = useState(null);

  const handleAssign = async (printerId, department) => {
    setUpdating(printerId);
    try {
      await assignDepartment(printerId, department || null);
    } catch (err) {
      console.error('Failed to assign printer:', err);
    } finally {
      setUpdating(null);
    }
  };

  const handleToggleActive = async (printerId, currentActive) => {
    setUpdating(printerId);
    try {
      await toggleActive(printerId, !currentActive);
    } catch (err) {
      console.error('Failed to toggle printer:', err);
    } finally {
      setUpdating(null);
    }
  };

  if (loading) {
    return (
      <div className="printer-settings-loading">
        <span className="spinner" />
        <span>Loading printers...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="printer-settings-error">
        <p>Failed to load printers: {error}</p>
        <button className="btn btn-primary" onClick={refresh}>Retry</button>
      </div>
    );
  }

  return (
    <div className="printer-settings">
      <div className="department-cards">
        {DEPARTMENTS.map(dept => {
          const printer = getDepartmentPrinter(dept.value);
          return (
            <div key={dept.value} className={`department-card ${!printer ? 'department-card--warning' : ''}`}>
              <h3 className="department-name">{dept.label}</h3>
              {printer ? (
                <>
                  <p className="department-printer">{printer.printer_name}</p>
                  <span className={`status-badge status-badge--${printer.status}`}>
                    {printer.status === 'online' ? '● Online' : '○ Offline'}
                  </span>
                </>
              ) : (
                <>
                  <p className="department-printer">Not Assigned</p>
                  <span className="status-badge status-badge--warning">⚠ Warning</span>
                </>
              )}
            </div>
          );
        })}
      </div>

      <div className="printers-section">
        <div className="section-header">
          <h2 className="section-title">All Printers</h2>
          <button className="btn btn-secondary" onClick={refresh}>
            <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>

        {printers.length === 0 ? (
          <div className="printers-empty">
            <p>No printers found. Make sure the Electron desktop app is running.</p>
          </div>
        ) : (
          <div className="printers-table-container">
            <table className="printers-table">
              <thead>
                <tr>
                  <th>Printer Name</th>
                  <th>Machine ID</th>
                  <th>Status</th>
                  <th>Active</th>
                  <th>Department</th>
                </tr>
              </thead>
              <tbody>
                {printers.map(printer => (
                  <tr key={printer.printer_id}>
                    <td className="cell-name">{printer.printer_name}</td>
                    <td className="cell-machine">{printer.machine_id}</td>
                    <td className="cell-status">
                      <span className={`status-badge status-badge--${printer.status}`}>
                        {printer.status === 'online' ? '● Online' : '○ Offline'}
                      </span>
                    </td>
                    <td className="cell-active">
                      <label className="toggle">
                        <input
                          type="checkbox"
                          checked={printer.is_active}
                          onChange={() => handleToggleActive(printer.printer_id, printer.is_active)}
                          disabled={updating === printer.printer_id}
                        />
                        <span className="toggle-slider" />
                      </label>
                    </td>
                    <td className="cell-department">
                      <select
                        className="department-select"
                        value={printer.assigned_department || ''}
                        onChange={(e) => handleAssign(printer.printer_id, e.target.value)}
                        disabled={updating === printer.printer_id}
                      >
                        <option value="">Unassigned</option>
                        {DEPARTMENTS.map(dept => (
                          <option key={dept.value} value={dept.value}>{dept.label}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="printers-cards">
          {printers.map(printer => (
            <div key={printer.printer_id} className="printer-card">
              <div className="printer-card-header">
                <h4 className="printer-name">{printer.printer_name}</h4>
                <span className={`status-badge status-badge--${printer.status}`}>
                  {printer.status === 'online' ? '● Online' : '○ Offline'}
                </span>
              </div>
              <p className="printer-machine">{printer.machine_id}</p>
              <div className="printer-card-controls">
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={printer.is_active}
                    onChange={() => handleToggleActive(printer.printer_id, printer.is_active)}
                    disabled={updating === printer.printer_id}
                  />
                  <span className="toggle-slider" />
                  <span className="toggle-label">{printer.is_active ? 'Active' : 'Inactive'}</span>
                </label>
                <select
                  className="department-select"
                  value={printer.assigned_department || ''}
                  onChange={(e) => handleAssign(printer.printer_id, e.target.value)}
                  disabled={updating === printer.printer_id}
                >
                  <option value="">Unassigned</option>
                  {DEPARTMENTS.map(dept => (
                    <option key={dept.value} value={dept.value}>{dept.label}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
