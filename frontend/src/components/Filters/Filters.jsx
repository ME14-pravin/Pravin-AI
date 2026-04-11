import './Filters.css';

export default function Filters({ value, onChange }) {
  const set = (k, v) => onChange({ ...value, [k]: v });

  return (
    <div className="filters oma-surface">
      <div className="filters__grid">
        <label className="filters__field">
          <span>Order No</span>
          <input
            value={value.order_no || ''}
            onChange={(e) => set('order_no', e.target.value)}
            placeholder="Search"
          />
        </label>
        <label className="filters__field">
          <span>Order date</span>
          <input
            type="date"
            value={value.order_date || ''}
            onChange={(e) => set('order_date', e.target.value)}
          />
        </label>
        <label className="filters__field">
          <span>Delivery date</span>
          <input
            type="date"
            value={value.delivery_date || ''}
            onChange={(e) => set('delivery_date', e.target.value)}
          />
        </label>
        <label className="filters__field">
          <span>Delivery slot</span>
          <input
            value={value.delivery_slot || ''}
            onChange={(e) => set('delivery_slot', e.target.value)}
            placeholder="e.g. 03:00PM"
          />
        </label>
      </div>
    </div>
  );
}
