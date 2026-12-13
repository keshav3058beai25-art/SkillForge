import React, { useState } from 'react';
import './Tabs.css';

/**
 * Tabs Component (Accessible Tablist / Tabpanel)
 * @param {{ tabs: Array<{ id: string, label: string, content: React.ReactNode }>, defaultTab?: string }} props
 */
function Tabs({ tabs = [], defaultTab }) {
  const [activeTab, setActiveTab] = useState(
    defaultTab || (tabs[0] ? tabs[0].id : '')
  );

  if (!tabs.length) return null;

  const currentTab = tabs.find((t) => t.id === activeTab) || tabs[0];

  return (
    <div className="sf-tabs">
      <div className="sf-tabs-list" role="tablist" aria-label="Content tabs">
        {tabs.map((tab) => {
          const isSelected = tab.id === currentTab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isSelected}
              aria-controls={`tabpanel-${tab.id}`}
              className={`sf-tab-btn ${isSelected ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        id={`tabpanel-${currentTab.id}`}
        role="tabpanel"
        aria-labelledby={`tab-${currentTab.id}`}
        className="sf-tab-panel"
      >
        {currentTab.content}
      </div>
    </div>
  );
}

export default React.memo(Tabs);
