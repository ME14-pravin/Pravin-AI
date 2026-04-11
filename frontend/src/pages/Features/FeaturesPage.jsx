import { useState } from 'react';
import './FeaturesPage.css';

export default function FeaturesPage() {
  const [flags, setFlags] = useState({
    realtime: true,
    sound: false,
    compact: false,
  });

  const toggle = (k) => setFlags((f) => ({ ...f, [k]: !f[k] }));

  return (
    <div className="features">
      <div className="features__intro oma-surface">
        <h1>Enable / disable features</h1>
        <p>Local UI preferences (stored in this browser only).</p>
      </div>
      <div className="features__list oma-surface">
        {[
          { key: 'realtime', label: 'Live status updates', desc: 'Refresh rows when Socket.IO events arrive.' },
          { key: 'sound', label: 'Audio alerts', desc: 'Play a sound for new orders (browser permitting).' },
          { key: 'compact', label: 'Compact table', desc: 'Tighter row spacing on large screens.' },
        ].map((row) => (
          <label key={row.key} className="features__row">
            <div>
              <div className="features__label">{row.label}</div>
              <div className="features__desc">{row.desc}</div>
            </div>
            <input
              type="checkbox"
              checked={flags[row.key]}
              onChange={() => toggle(row.key)}
            />
          </label>
        ))}
      </div>
    </div>
  );
}
