import { NavLink, Outlet } from 'react-router-dom';

const tabs = [
  { to: '/', label: 'All orders', end: true },
  { to: '/attention-required', label: 'Attention required' },
  { to: '/features', label: 'Enable/disable features' },
  { to: '/configuration', label: 'Configuration' },
];

export default function Layout() {
  return (
    <div className="oma-page" style={{ display: 'flex', minHeight: '100vh' }}>
      <aside
        style={{
          width: 280,
          maxWidth: '100%',
          background: 'var(--oma-sidebar)',
          borderRight: '1px solid var(--oma-border)',
          padding: '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ padding: '8px 12px 20px', fontWeight: 700, fontSize: 18 }}>Liliyum OLM</div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              style={({ isActive }) => ({
                padding: '12px 14px',
                borderRadius: 8,
                fontWeight: isActive ? 600 : 500,
                background: isActive ? '#eef2ff' : 'transparent',
                color: isActive ? '#1e3a8a' : 'var(--oma-text)',
                border: isActive ? '1px solid #c7d2fe' : '1px solid transparent',
              })}
            >
              {t.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main style={{ flex: 1, padding: '24px', background: 'var(--oma-bg)', overflow: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
}
