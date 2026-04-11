import { useCallback, useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { createFrontendSocket } from '../../services/socket.js';

const departments = [
  { value: 'dm', label: 'DM' },
  { value: 'confectionery', label: 'Confectionery' },
  { value: 'design', label: 'Design' },
];

export default function SettingsPage() {
  const [printers, setPrinters] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const { data } = await api.get('/printers');
      setPrinters(data.data || []);
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to load printers');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const socket = createFrontendSocket();
    const bump = () => load();
    socket.on('printers_updated', bump);
    return () => socket.disconnect();
  }, [load]);

  const assign = async (printerId, department) => {
    await api.patch(`/printers/${printerId}/assign`, { department: department || null });
    await load();
  };

  const toggleActive = async (printerId, is_active) => {
    await api.patch(`/printers/${printerId}/active`, { is_active });
    await load();
  };

  return (
    <div>
      <h1 style={{ margin: '0 0 16px', fontSize: 26 }}>Configuration</h1>
      <p style={{ color: 'var(--oma-muted)', marginTop: 0 }}>
        Assign each detected printer to a department. Printers are synced from the Electron desktop app.
      </p>
      {error && <div style={{ color: 'var(--oma-danger)', marginBottom: 12 }}>{error}</div>}
      <div className="oma-card" style={{ overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', fontSize: 12, color: 'var(--oma-muted)' }}>
              <th style={{ padding: 12 }}>Printer</th>
              <th style={{ padding: 12 }}>Machine</th>
              <th style={{ padding: 12 }}>Status</th>
              <th style={{ padding: 12 }}>Active</th>
              <th style={{ padding: 12 }}>Department</th>
            </tr>
          </thead>
          <tbody>
            {printers.map((p) => (
              <tr key={p.printer_id} style={{ borderTop: '1px solid var(--oma-border)' }}>
                <td style={{ padding: 12, fontWeight: 600 }}>{p.printer_name}</td>
                <td style={{ padding: 12 }}>{p.machine_id}</td>
                <td style={{ padding: 12 }}>{p.status}</td>
                <td style={{ padding: 12 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="checkbox"
                      checked={p.is_active}
                      onChange={(e) => toggleActive(p.printer_id, e.target.checked)}
                    />
                    Active
                  </label>
                </td>
                <td style={{ padding: 12 }}>
                  <select
                    value={p.assigned_department || ''}
                    onChange={(e) => assign(p.printer_id, e.target.value)}
                    style={{ padding: 8, borderRadius: 8, border: '1px solid var(--oma-border)', minWidth: 160 }}
                  >
                    <option value="">Unassigned</option>
                    {departments.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {printers.length === 0 && (
          <div style={{ padding: 16, color: 'var(--oma-muted)' }}>No printers yet. Start the Electron agent to sync devices.</div>
        )}
      </div>
    </div>
  );
}
