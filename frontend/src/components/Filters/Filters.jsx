import './Filters.css';

export function Filters({ values, onChange, onApply }) {
  return (
    <div className="oma-filters">
      <div className="oma-filters-row">
        <label className="oma-filter-field">
          <span>Order No</span>
          <input
            value={values.order_no}
            onChange={(e) => onChange({ ...values, order_no: e.target.value })}
            placeholder="Search"
          />
        </label>
        <label className="oma-filter-field">
          <span>Order date</span>
          <input
            type="date"
            value={values.order_date}
            onChange={(e) => onChange({ ...values, order_date: e.target.value })}
          />
        </label>
        <label className="oma-filter-field">
          <span>Delivery date</span>
          <input
            type="date"
            value={values.delivery_date}
            onChange={(e) => onChange({ ...values, delivery_date: e.target.value })}
          />
        </label>
        <label className="oma-filter-field">
          <span>Delivery slot</span>
          <input
            value={values.delivery_slot}
            onChange={(e) => onChange({ ...values, delivery_slot: e.target.value })}
            placeholder="e.g. 03:00PM"
          />
        </label>
        <button type="button" className="oma-btn oma-btn-primary" onClick={onApply}>
          Apply filters
        </button>
      </div>
    </div>
  );
}
