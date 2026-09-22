'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type AccentColor = 'green' | 'blue' | 'purple' | 'orange' | 'pink' | 'red' | 'yellow';

interface AccentColorContextType {
  accentColor: AccentColor;
  setAccentColor: (color: AccentColor) => void;
}

const accentColorMap: Record<
  AccentColor,
  { primary: string; secondary: string; accent: string; accentForeground: string; ring: string }
> = {
  green: {
    primary: '155 91% 40%',
    secondary: '155 50% 25%',
    accent: '155 30% 15%',
    accentForeground: '0 0% 98%',
    ring: '155 91% 40%',
  },
  blue: {
    primary: '217 91% 60%',
    secondary: '217 50% 30%',
    accent: '217 30% 15%',
    accentForeground: '0 0% 98%',
    ring: '217 91% 60%',
  },
  purple: {
    primary: '270 91% 60%',
    secondary: '270 50% 30%',
    accent: '270 30% 15%',
    accentForeground: '0 0% 98%',
    ring: '270 91% 60%',
  },
  orange: {
    primary: '25 95% 53%',
    secondary: '25 50% 30%',
    accent: '25 30% 15%',
    accentForeground: '0 0% 98%',
    ring: '25 95% 53%',
  },
  pink: {
    primary: '330 81% 60%',
    secondary: '330 50% 30%',
    accent: '330 30% 15%',
    accentForeground: '0 0% 98%',
    ring: '330 81% 60%',
  },
  red: {
    primary: '0 84% 60%',
    secondary: '0 50% 30%',
    accent: '0 30% 15%',
    accentForeground: '0 0% 98%',
    ring: '0 84% 60%',
  },
  yellow: {
    primary: '48 96% 53%',
    secondary: '45 50% 30%',
    accent: '45 30% 15%',
    accentForeground: '0 0% 98%',
    ring: '48 96% 53%',
  },
};

const AccentColorContext = createContext<AccentColorContextType | undefined>(undefined);

export const AccentColorProvider = ({ children }: { children: ReactNode }) => {
  const [accentColor, setAccentColor] = useState<AccentColor>(() => {
    if (typeof window === 'undefined') return 'green';
    return (localStorage.getItem('accent-color') as AccentColor) || 'green';
  });

  useEffect(() => {
    const colors = accentColorMap[accentColor];
    if (!colors) return;
    const root = document.documentElement;
    root.style.setProperty('--primary', colors.primary);
    root.style.setProperty('--secondary', colors.secondary);
    root.style.setProperty('--accent', colors.accent);
    root.style.setProperty('--accent-foreground', colors.accentForeground);
    root.style.setProperty('--ring', colors.ring);
    localStorage.setItem('accent-color', accentColor);
  }, [accentColor]);

  return (
    <AccentColorContext.Provider value={{ accentColor, setAccentColor }}>
      {children}
    </AccentColorContext.Provider>
  );
};

export const useAccentColor = () => {
  const context = useContext(AccentColorContext);
  if (!context) throw new Error('useAccentColor must be used within AccentColorProvider');
  return context;
};
