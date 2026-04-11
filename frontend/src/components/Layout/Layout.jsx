import { Outlet, NavLink, useLocation } from 'react-router-dom';
import './Layout.css';

const nav = [
  { to: '/', label: 'All orders', end: true },
  { to: '/attention', label: 'Attention required' },
  { to: '/features', label: 'Enable/disable features' },
  { to: '/settings', label: 'Configuration' },
];

export function Layout() {
  const location = useLocation();

  return (
    <div className="oma-layout">
      <aside className="oma-sidebar">
        <div className="oma-brand">
          <span className="oma-brand-mark">L</span>
          <div>
            <div className="oma-brand-title">Liliyum</div>
            <div className="oma-brand-sub">Order lifecycle</div>
          </div>
        </div>
        <nav className="oma-nav">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `oma-nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="oma-main">
        <header className="oma-breadcrumb">
          <span className="oma-crumb-muted">Orders</span>
          <span className="oma-crumb-sep">/</span>
          <span className="oma-crumb-current">
            {nav.find((n) => (n.end ? location.pathname === n.to : location.pathname.startsWith(n.to)))?.label ||
              'Page'}
          </span>
        </header>
        <main className="oma-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
