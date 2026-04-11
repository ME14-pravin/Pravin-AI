import { NavLink, Outlet } from 'react-router-dom';
import './Layout.css';

const tabs = [
  { to: '/all', label: 'All orders' },
  { to: '/attention', label: 'Attention required' },
  { to: '/features', label: 'Enable/disable features' },
  { to: '/settings', label: 'Configuration' },
];

export default function Layout() {
  return (
    <div className="layout">
      <header className="layout__header oma-surface">
        <div className="layout__brand">
          <span className="layout__title">Liliyum Order Lifecycle</span>
          <span className="layout__subtitle">Order Management Automation</span>
        </div>
        <nav className="layout__nav" aria-label="Primary">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              className={({ isActive }) => `layout__tab ${isActive ? 'layout__tab--active' : ''}`}
            >
              {t.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="layout__main">
        <Outlet />
      </main>
    </div>
  );
}
