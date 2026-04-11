import './Features.css';

export function Features() {
  return (
    <div className="oma-features">
      <h1>Enable / disable features</h1>
      <p className="oma-features-lead">
        Toggle optional capabilities for the order workspace. (V1 placeholders — wire to backend when
        feature flags are available.)
      </p>
      <div className="oma-features-grid">
        <label className="oma-feature-card">
          <input type="checkbox" disabled />
          <span>Advanced scheduling</span>
        </label>
        <label className="oma-feature-card">
          <input type="checkbox" disabled />
          <span>Extra delivery alerts</span>
        </label>
        <label className="oma-feature-card">
          <input type="checkbox" disabled />
          <span>Bulk print queue</span>
        </label>
      </div>
    </div>
  );
}
