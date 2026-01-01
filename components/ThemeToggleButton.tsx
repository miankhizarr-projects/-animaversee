// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import { useTheme } from '../contexts/ThemeContext';

const ThemeToggleButton: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full text-text-secondary hover:text-accent-hover hover:bg-background-tertiary transition-colors"
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? (
        <i className="ri-moon-line text-2xl"></i>
      ) : (
        <i className="ri-sun-line text-2xl"></i>
      )}
    </button>
  );
};

export default ThemeToggleButton;
