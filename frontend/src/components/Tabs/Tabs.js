import React from 'react';
import './Tabs.css';

function Tabs({ tabs, activeTab, onTabChange, counts = {} }) {
  return (
    <div className="tabs-container">
      <div className="tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onTabChange(tab.id)}
          >
            <span className="tab-label">{tab.label}</span>
            {counts[tab.id] !== undefined && (
              <span className={`tab-count ${tab.id === 'action-required' && counts[tab.id] > 0 ? 'highlight' : ''}`}>
                {counts[tab.id]}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export default Tabs;
