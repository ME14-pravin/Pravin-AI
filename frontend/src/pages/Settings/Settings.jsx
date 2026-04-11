import { useState } from 'react';
import { PrinterSettings } from '../../components/PrinterSettings/PrinterSettings.jsx';
import './Settings.css';

export function Settings() {
  const [msg, setMsg] = useState(null);

  return (
    <div className="oma-settings">
      <h1>Configuration</h1>
      <p className="oma-settings-lead">
        Printers are discovered by the desktop app and synced here. Assign each department to a
        printer, then keep the agent online for automatic printing.
      </p>
      {msg && (
        <div className="oma-settings-toast" role="status">
          {msg}
        </div>
      )}
      <section className="oma-settings-section">
        <h2>Printers</h2>
        <PrinterSettings
          onMessage={(m) => {
            setMsg(m);
            setTimeout(() => setMsg(null), 4000);
          }}
        />
      </section>
    </div>
  );
}
