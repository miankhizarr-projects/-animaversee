// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';

interface Tab {
  label: string;
  content: React.ReactNode;
}

interface TabsProps {
  tabs: Tab[];
}

const Tabs: React.FC<TabsProps> = ({ tabs }) => {
  // Fix: Used React.useState after changing to namespace import.
  const [activeTabIndex, setActiveTabIndex] = React.useState(0);

  return (
    <div>
      <div className="border-b border-background-tertiary">
        <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
          {tabs.map((tab, index) => (
            <button
              key={tab.label}
              onClick={() => setActiveTabIndex(index)}
              className={`${
                index === activeTabIndex
                  ? 'border-accent text-accent'
                  : 'border-transparent text-text-muted hover:text-text-secondary hover:border-text-muted'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-all duration-300`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
      <div className="mt-6">{tabs[activeTabIndex].content}</div>
    </div>
  );
};

export default Tabs;
