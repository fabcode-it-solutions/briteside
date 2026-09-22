'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const getSystemTheme = (): 'light' | 'dark' =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

const getCookieTheme = (): Theme => {
  if (typeof document === 'undefined') return 'dark'; // SSR → always dark
  const match = document.cookie.split('; ').find(r => r.startsWith('theme='));
  return (match?.split('=')[1] as Theme) ?? 'dark';
};

export const ThemeProvider = ({
  children,
  defaultTheme = 'dark',
}: {
  children: ReactNode;
  defaultTheme?: Theme;
}) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    // On the server this function still runs but document is undefined,
    // so getCookieTheme() returns defaultTheme safely.
    return getCookieTheme();
  });

  const resolved =
    theme === 'system' ? (typeof window !== 'undefined' ? getSystemTheme() : 'dark') : theme;
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(resolved);

  const setTheme = (t: Theme) => {
    setThemeState(t);
    document.cookie = `theme=${t}; path=/; max-age=31536000; SameSite=Lax`;
  };

  useEffect(() => {
    const r = theme === 'system' ? getSystemTheme() : theme;
    setResolvedTheme(r);
    document.documentElement.classList.toggle('dark', r === 'dark');
  }, [theme]);

  useEffect(() => {
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      const r = e.matches ? 'dark' : 'light';
      setResolvedTheme(r);
      document.documentElement.classList.toggle('dark', r === 'dark');
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
};
