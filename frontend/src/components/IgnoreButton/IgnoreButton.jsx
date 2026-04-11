import './IgnoreButton.css';

export default function IgnoreButton({ ignored, busy, onToggle }) {
  return (
    <button
      type="button"
      className={`ignore-btn ${ignored ? 'ignore-btn--on' : ''}`}
      disabled={busy}
      onClick={onToggle}
    >
      {ignored ? 'Un-ignore' : 'Ignore'}
    </button>
  );
}
