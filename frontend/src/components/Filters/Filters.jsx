import { useState } from 'react';
import './Filters.css';

export default function Filters({ filters, onApply, onReset }) {
  const [localFilters, setLocalFilters] = useState({
    order_no: filters.order_no || '',
    order_date: filters.order_date || '',
    delivery_date: filters.delivery_date || '',
    delivery_slot: filters.delivery_slot || ''
  });

  const handleChange = (field, value) => {
    setLocalFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const activeFilters = Object.fromEntries(
      Object.entries(localFilters).filter(([_, v]) => v !== '')
    );
    onApply(activeFilters);
  };

  const handleReset = () => {
    setLocalFilters({
      order_no: '',
      order_date: '',
      delivery_date: '',
      delivery_slot: ''
    });
    onReset();
  };

  return (
    <form className="filters" onSubmit={handleSubmit}>
      <div className="filters-grid">
        <div className="filter-field">
          <label className="filter-label" htmlFor="order_no">Order No</label>
          <input
            type="text"
            id="order_no"
            className="filter-input"
            placeholder="Search order..."
            value={localFilters.order_no}
            onChange={(e) => handleChange('order_no', e.target.value)}
          />
        </div>
        
        <div className="filter-field">
          <label className="filter-label" htmlFor="order_date">Order Date</label>
          <input
            type="date"
            id="order_date"
            className="filter-input"
            value={localFilters.order_date}
            onChange={(e) => handleChange('order_date', e.target.value)}
          />
        </div>
        
        <div className="filter-field">
          <label className="filter-label" htmlFor="delivery_date">Delivery Date</label>
          <input
            type="date"
            id="delivery_date"
            className="filter-input"
            value={localFilters.delivery_date}
            onChange={(e) => handleChange('delivery_date', e.target.value)}
          />
        </div>
        
        <div className="filter-field">
          <label className="filter-label" htmlFor="delivery_slot">Delivery Slot</label>
          <input
            type="text"
            id="delivery_slot"
            className="filter-input"
            placeholder="e.g., 03:00PM-04:00PM"
            value={localFilters.delivery_slot}
            onChange={(e) => handleChange('delivery_slot', e.target.value)}
          />
        </div>
      </div>
      
      <div className="filters-actions">
        <button type="submit" className="btn btn-primary">
          <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          Search
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          Reset Filter
        </button>
      </div>
    </form>
  );
}
