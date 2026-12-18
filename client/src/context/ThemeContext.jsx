import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

export const ACCENT_PRESETS = [
  { id: 'sunset', label: 'Sunset Gradient', swatch: 'linear-gradient(135deg, #f97316, #fb7185, #8b5cf6)' },
  { id: 'blue', label: 'Royal Blue', swatch: '#2563eb' },
  { id: 'indigo', label: 'Slate Indigo', swatch: '#4f46e5' },
  { id: 'emerald', label: 'Emerald', swatch: '#059669' },
  { id: 'teal', label: 'Deep Teal', swatch: '#0d9488' },
];

function getSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => localStorage.getItem('sums_theme_mode') || 'system');
  const [accent, setAccent] = useState(() => localStorage.getItem('sums_theme_accent_v2') || 'sunset');
  const [resolvedTheme, setResolvedTheme] = useState(() =>
    mode === 'system' ? getSystemTheme() : mode
  );

  useEffect(() => {
    const apply = () => {
      const next = mode === 'system' ? getSystemTheme() : mode;
      setResolvedTheme(next);
      document.documentElement.setAttribute('data-theme', next);
      document.documentElement.setAttribute('data-accent', accent);
    };

    apply();
    localStorage.setItem('sums_theme_mode', mode);
    localStorage.setItem('sums_theme_accent_v2', accent);

    if (mode !== 'system' || !window.matchMedia) return undefined;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [mode, accent]);

  const toggleTheme = () => {
    setMode((prev) => {
      const current = prev === 'system' ? getSystemTheme() : prev;
      return current === 'light' ? 'dark' : 'light';
    });
  };

  return (
    <ThemeContext.Provider
      value={{
        theme: resolvedTheme,
        mode,
        setMode,
        accent,
        setAccent,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
