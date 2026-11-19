import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export const ACCENT_PRESETS = [
  { id: 'red', name: 'Crimson Red', hex: '#dc2626', desc: 'Classic Lifesaver' },
  { id: 'emerald', name: 'Vital Emerald', hex: '#059669', desc: 'Healing & Vitality' },
  { id: 'blue', name: 'Clinical Blue', hex: '#2563eb', desc: 'Medical Precision' },
  { id: 'violet', name: 'Amethyst Hope', hex: '#7c3aed', desc: 'Care & Hope' }
];

export const ThemeProvider = ({ children }) => {
  // Theme Mode (Light / Dark)
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('lifelink_theme');
    if (savedTheme) return savedTheme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Color Accent Preset
  const [accent, setAccent] = useState(() => {
    return localStorage.getItem('lifelink_accent') || 'red';
  });

  // Apply Theme Mode (dark class)
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('lifelink_theme', theme);
  }, [theme]);

  // Apply Color Accent (data-accent attribute)
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-accent', accent);
    localStorage.setItem('lifelink_accent', accent);
  }, [accent]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        isDark: theme === 'dark',
        accent,
        setAccent,
        accents: ACCENT_PRESETS
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
