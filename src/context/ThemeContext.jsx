import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const ThemeContext = createContext({ theme: 'light', setTheme: () => {}, toggleTheme: () => {} });
const readTheme = () => {
  try {
    const saved = localStorage.getItem('eventsphere_theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* Storage can be unavailable in restricted browser contexts. */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#101013' : '#fafaf9');
    try {
      localStorage.setItem('eventsphere_theme', theme);
    } catch {
      /* Keep the in-memory theme usable. */
    }
  }, [theme]);

  useEffect(() => {
    const syncTheme = (event) => {
      if (event.key === 'eventsphere_theme' && (event.newValue === 'light' || event.newValue === 'dark'))
        setTheme(event.newValue);
    };
    window.addEventListener('storage', syncTheme);
    return () => window.removeEventListener('storage', syncTheme);
  }, []);

  const toggleTheme = useCallback(() => setTheme((current) => (current === 'dark' ? 'light' : 'dark')), []);
  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
