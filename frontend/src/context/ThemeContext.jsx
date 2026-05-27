import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  // default to dark mode, but check localStorage first
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('campuscart_theme');
    if (saved) {
      return saved === 'dark';
    }
    return true; // default dark
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('campuscart_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('campuscart_theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(prev => !prev);
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  return useContext(ThemeContext);
};
