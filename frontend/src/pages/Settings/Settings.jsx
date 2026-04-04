import PrinterSettings from '../../components/PrinterSettings';
import './Settings.css';

export default function Settings() {
  return (
    <div className="settings-page">
      <header className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Configure printer assignments and system settings</p>
      </header>

      <section className="settings-section">
        <h2 className="section-title">Printer Configuration</h2>
        <PrinterSettings />
      </section>
    </div>
  );
}
