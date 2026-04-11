import { useEffect, useState } from 'react';
import { assignPrinter, fetchPrinters, togglePrinterActive } from '../../services/api.js';
import './SettingsPage.css';

const DEPTS = [
  { value: 'dm', label: 'DM' },
  { value: 'confectionery', label: 'Confectionery' },
  { value: 'design', label: 'Design' },
];

export default function SettingsPage() {
  const [printers, setPrinters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchPrinters();
      setPrinters(res.data || []);
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onAssign = async (printerId, department) => {
    try {
      await assignPrinter(printerId, department);
      await load();
    } catch (e) {
      alert(e.response?.data?.message || e.message);
    }
  };

  const onActive = async (printerId, active) => {
    try {
      await togglePrinterActive(printerId, active);
      await load();
    } catch (e) {
      alert(e.response?.data?.message || e.message);
    }
  };

  return (
    <div className="settings">
      <div className="settings__intro oma-surface">
        <h1>Printer configuration</h1>
        <p>Assign each department to a synced printer. Printers are detected by the desktop print agent.</p>
      </div>

      {error && <div className="settings__error">{error}</div>}
      {loading && <p>Loading printers…</p>}

      <div className="settings__grid">
        {printers.map((p) => (
          <div key={p.printer_id} className="settings__card oma-surface">
            <div className="settings__name">{p.printer_name}</div>
            <div className="settings__meta">
              <span>{p.machine_id}</span>
              <span className={`settings__dot settings__dot--${p.status}`}>{p.status}</span>
            </div>
            <label className="settings__field">
              <span>Department</span>
              <select
                value={p.assigned_department || ''}
                onChange={(e) => onAssign(p.printer_id, e.target.value)}
              >
                <option value="">Unassigned</option>
                {DEPTS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="settings__toggle">
              <input
                type="checkbox"
                checked={p.is_active}
                onChange={(e) => onActive(p.printer_id, e.target.checked)}
              />
              <span>Active</span>
            </label>
          </div>
        ))}
        {!printers.length && !loading && (
          <p className="settings__empty">No printers synced yet. Start the desktop app on the print station.</p>
        )}
      </div>
    </div>
  );
}
