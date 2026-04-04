import React, { useState, useCallback } from 'react';
import './SearchFilter.css';

function SearchFilter({ filters, onFilterChange, onClearFilters }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSearchChange = useCallback((e) => {
    onFilterChange({ search: e.target.value });
  }, [onFilterChange]);

  const handleStatusChange = useCallback((e) => {
    onFilterChange({ status: e.target.value });
  }, [onFilterChange]);

  const handleDepartmentChange = useCallback((e) => {
    onFilterChange({ department: e.target.value });
  }, [onFilterChange]);

  const handleDateChange = useCallback((field, value) => {
    onFilterChange({
      dateRange: {
        ...filters.dateRange,
        [field]: value || null
      }
    });
  }, [filters.dateRange, onFilterChange]);

  const hasActiveFilters = filters.search || filters.status || filters.department || 
    filters.dateRange?.start || filters.dateRange?.end;

  return (
    <div className="search-filter">
      <div className="search-filter-main">
        <div className="search-input-wrapper">
          <svg className="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search by order ID, customer name, or email..."
            value={filters.search}
            onChange={handleSearchChange}
          />
          {filters.search && (
            <button 
              className="clear-search-btn"
              onClick={() => onFilterChange({ search: '' })}
              aria-label="Clear search"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          )}
        </div>

        <button 
          className={`filter-toggle-btn ${isExpanded ? 'active' : ''} ${hasActiveFilters ? 'has-filters' : ''}`}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M2.5 5H17.5M5 10H15M7.5 15H12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <span>Filters</span>
          {hasActiveFilters && <span className="filter-badge"></span>}
        </button>
      </div>

      {isExpanded && (
        <div className="search-filter-expanded">
          <div className="filter-group">
            <label className="filter-label">Status</label>
            <select 
              className="filter-select"
              value={filters.status}
              onChange={handleStatusChange}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
              <option value="ignored">Ignored</option>
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label">Department</label>
            <select 
              className="filter-select"
              value={filters.department}
              onChange={handleDepartmentChange}
            >
              <option value="">All Departments</option>
              <option value="kitchen">Kitchen</option>
              <option value="bakery">Bakery</option>
              <option value="packaging">Packaging</option>
              <option value="delivery">Delivery</option>
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label">From Date</label>
            <input
              type="date"
              className="filter-date"
              value={filters.dateRange?.start || ''}
              onChange={(e) => handleDateChange('start', e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label className="filter-label">To Date</label>
            <input
              type="date"
              className="filter-date"
              value={filters.dateRange?.end || ''}
              onChange={(e) => handleDateChange('end', e.target.value)}
            />
          </div>

          {hasActiveFilters && (
            <button className="clear-filters-btn" onClick={onClearFilters}>
              Clear All Filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchFilter;
