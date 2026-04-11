import { useEffect, useState } from 'react';
import { assignPrinter, fetchPrinters, setPrinterActive } from '../../services/api.js';
import { connectFrontendSocket } from '../../services/socket.js';
import './PrinterSettings.css';

const DEPTS = [
  { value: '', label: '— Assign —' },
  { value: 'dm', label: 'DM' },
  { value: 'confectionery', label: 'Confectionery' },
  { value: 'design', label: 'Design' },
];

export function PrinterSettings({ onMessage }) {
  const [printers, setPrinters] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetchPrinters();
      if (res.success) setPrinters(res.data);
    } catch (e) {
      onMessage?.(e.message || 'Failed to load printers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const socket = connectFrontendSocket();
    const bump = () => load();
    socket.on('printers_updated', bump);
    return () => {
      socket.off('printers_updated', bump);
      socket.disconnect();
    };
  }, []);

  const onAssign = async (printerId, department) => {
    if (!department) return;
    try {
      await assignPrinter(printerId, department);
      await load();
      onMessage?.('Printer assigned');
    } catch (e) {
      onMessage?.(e.response?.data?.message || e.message);
    }
  };

  const onActive = async (printerId, is_active) => {
    try {
      await setPrinterActive(printerId, is_active);
      await load();
    } catch (e) {
      onMessage?.(e.response?.data?.message || e.message);
    }
  };

  if (loading) return <p className="oma-muted">Loading printers…</p>;

  return (
    <div className="ps-table-wrap">
      <table className="ps-table">
        <thead>
          <tr>
            <th>Printer</th>
            <th>Machine</th>
            <th>Status</th>
            <th>Active</th>
            <th>Department</th>
          </tr>
        </thead>
        <tbody>
          {printers.map((p) => (
            <tr key={p.printer_id}>
              <td>{p.printer_name}</td>
              <td className="ps-mono">{p.machine_id}</td>
              <td>
                <span className={`ps-pill ${p.status === 'online' ? 'ps-pill--on' : 'ps-pill--off'}`}>
                  {p.status}
                </span>
              </td>
              <td>
                <label className="ps-switch">
                  <input
                    type="checkbox"
                    checked={p.is_active}
                    onChange={(e) => onActive(p.printer_id, e.target.checked)}
                  />
                </label>
              </td>
              <td>
                <select
                  className="ps-select"
                  value={p.assigned_department || ''}
                  onChange={(e) => onAssign(p.printer_id, e.target.value)}
                >
                  {DEPTS.map((d) => (
                    <option key={d.label} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {printers.length === 0 && <p className="oma-muted">No printers synced yet. Start the desktop app.</p>}
    </div>
  );
}
