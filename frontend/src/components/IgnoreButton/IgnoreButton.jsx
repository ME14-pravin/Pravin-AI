import './IgnoreButton.css';

export function IgnoreButton({ ignored, disabled, onToggle }) {
  return (
    <button
      type="button"
      className={`oma-ignore ${ignored ? 'oma-ignore--on' : ''}`}
      disabled={disabled}
      onClick={onToggle}
    >
      {ignored ? 'Ignored' : 'Ignore'}
    </button>
  );
}
