'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className = '' }: ThemeToggleProps) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Dark Mode — Switch to light' : 'Light Mode — Switch to dark'}
      className={`tactile-btn flex items-center justify-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white font-bold uppercase tracking-[0.05em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740] ${
        compact ? 'h-11 min-w-[44px] px-3 text-xs sm:h-10' : 'w-full px-4 py-2.5 text-sm'
      } ${className}`}
    >
      {isDark ? (
        <Sun className="h-5 w-5 text-[#FFC800]" strokeWidth={2.5} />
      ) : (
        <Moon className="h-5 w-5 text-[#3F5783]" strokeWidth={2.5} />
      )}
      {!compact && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
    </button>
  );
}
