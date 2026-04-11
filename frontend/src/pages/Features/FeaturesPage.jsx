import { useEffect, useState } from 'react';

const STORAGE_KEYS = {
  realtime: 'oma_feature_realtime',
  sound: 'oma_feature_sound',
  compact: 'oma_feature_compact',
};

export default function FeaturesPage() {
  const [flags, setFlags] = useState({
    realtime: true,
    sound: false,
    compact: false,
  });

  useEffect(() => {
    setFlags({
      realtime: localStorage.getItem(STORAGE_KEYS.realtime) !== 'false',
      sound: localStorage.getItem(STORAGE_KEYS.sound) === 'true',
      compact: localStorage.getItem(STORAGE_KEYS.compact) === 'true',
    });
  }, []);

  const toggle = (key) => {
    const next = !flags[key];
    setFlags((f) => ({ ...f, [key]: next }));
    localStorage.setItem(STORAGE_KEYS[key], String(next));
  };

  return (
    <div>
      <h1 style={{ margin: '0 0 16px', fontSize: 26 }}>Enable / disable features</h1>
      <p style={{ color: 'var(--oma-muted)', marginTop: 0 }}>
        Local UI preferences (stored in this browser). Wire to backend toggles here when APIs are available.
      </p>
      <div className="oma-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 520 }}>
        <label style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
          <span>Live status updates</span>
          <input type="checkbox" checked={flags.realtime} onChange={() => toggle('realtime')} />
        </label>
        <label style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
          <span>Sound alerts</span>
          <input type="checkbox" checked={flags.sound} onChange={() => toggle('sound')} />
        </label>
        <label style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
          <span>Compact table</span>
          <input type="checkbox" checked={flags.compact} onChange={() => toggle('compact')} />
        </label>
      </div>
    </div>
  );
}
