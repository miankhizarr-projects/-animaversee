// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

// Fix: Used React.createContext after changing to namespace import.
const ThemeContext = React.createContext<ThemeContextType | undefined>(undefined);

// Fix: Used React.ReactNode after changing to namespace import.
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Fix: Used React.useState and React.useEffect after changing to namespace import.
  const [theme, setTheme] = React.useState<Theme>(() => {
    const savedTheme = localStorage.getItem('animaa-verse-theme');
    return (savedTheme as Theme) || 'light'; // Default to light theme
  });

  React.useEffect(() => {
    const root = window.document.documentElement;
    const isDark = theme === 'dark';
    
    root.classList.remove(isDark ? 'light' : 'dark');
    root.classList.add(theme);

    localStorage.setItem('animaa-verse-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  // Fix: Used React.useContext after changing to namespace import.
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
