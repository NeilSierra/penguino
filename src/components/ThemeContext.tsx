'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { playClick } from '@/lib/soundEffects';

export type Theme = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const THEME_KEY = 'penguino_theme_v1';

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (next: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'system',
  resolvedTheme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
});

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('system');
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('light');
  const transitionTimerRef = useRef<number | null>(null);

  const applyResolved = useCallback((resolved: ResolvedTheme, animate: boolean) => {
    const root = document.documentElement;
    if (animate) {
      root.classList.add('theme-transition');
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      void root.offsetHeight;
    }

    root.classList.toggle('dark', resolved === 'dark');
    setResolvedTheme(resolved);

    if (animate) {
      transitionTimerRef.current = window.setTimeout(() => {
        root.classList.remove('theme-transition');
        transitionTimerRef.current = null;
      }, 200);
    }
  }, []);

  useEffect(() => {
    const saved = window.localStorage.getItem(THEME_KEY) as Theme | null;
    const initial: Theme =
      saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
    setThemeState(initial);
    const resolved = initial === 'system' ? getSystemTheme() : initial;
    applyResolved(resolved, false);

    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, [applyResolved]);

  useEffect(() => {
    if (theme !== 'system') return;
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;

    const handleChange = () => {
      applyResolved(mq.matches ? 'dark' : 'light', true);
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [applyResolved, theme]);

  const setTheme = (next: Theme) => {
    playClick();
    setThemeState(next);
    window.localStorage.setItem(THEME_KEY, next);
    const resolved = next === 'system' ? getSystemTheme() : next;
    applyResolved(resolved, true);
  };

  const toggleTheme = () => {
    const next: Theme = resolvedTheme === 'dark' ? 'light' : 'dark';
    setTheme(next);
  };

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
