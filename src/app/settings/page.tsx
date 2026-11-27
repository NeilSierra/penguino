'use client';

import React, { useEffect, useState } from 'react';
import { Monitor, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useSound } from '@/components/SoundContext';
import { useTheme } from '@/components/ThemeContext';
import { useUiSize, type UiSize } from '@/components/UiSizeContext';
import { playClick, playCorrect } from '@/lib/soundEffects';
import { getAttempts, getUserStats } from '@/lib/storage';
import type { QuizAttempt, UserStats } from '@/types/quiz';

const UI_SIZE_OPTIONS: { value: UiSize; label: string; desc: string }[] = [
  { value: 'small', label: 'Compact', desc: '14px base' },
  { value: 'default', label: 'Default', desc: '16px base' },
  { value: 'large', label: 'Large', desc: '18px base' },
];

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { uiSize, setUiSize } = useUiSize();
  const { muted, toggleMute } = useSound();

  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [stats, setStats] = useState<UserStats>({
    bestStreak: 0,
    quizzesCompleted: 0,
  });

  useEffect(() => {
    setAttempts(getAttempts());
    setStats(getUserStats());
  }, []);

  const isDark = theme === 'dark';

  return (
    <AppShell stats={stats} recentAttempts={attempts}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3F5783] dark:text-[#84D8FF] sm:text-3xl">
            Settings
          </h1>
          <p className="mt-1 text-sm font-semibold text-[#777777] dark:text-[#9BB0BC]">
            Customize appearance, interface scale, and sound effects.
          </p>
        </div>

        {/* Theme */}
        <section className="tactile-card space-y-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
              Theme
            </h2>
            <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Switch between bright daylight mode and comfortable dark mode.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                if (isDark) toggleTheme();
                else playClick();
              }}
              aria-pressed={!isDark}
              className={`tactile-btn flex items-center justify-center gap-2.5 rounded-xl border-2 px-4 py-3 text-sm font-extrabold uppercase tracking-[0.04em] ${
                !isDark
                  ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] shadow-[0_3px_0_#1CB0F6]'
                  : 'border-[#2B3F49] bg-[#1C2C33] text-[#9BB0BC] shadow-[0_3px_0_#2B3F49] hover:bg-[#243740]'
              }`}
            >
              <Sun className="h-5 w-5 text-[#FFC800]" strokeWidth={2.5} />
              <span>Light</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!isDark) toggleTheme();
                else playClick();
              }}
              aria-pressed={isDark}
              className={`tactile-btn flex items-center justify-center gap-2.5 rounded-xl border-2 px-4 py-3 text-sm font-extrabold uppercase tracking-[0.04em] ${
                isDark
                  ? 'border-[#1CB0F6] bg-[#163447] text-[#84D8FF] shadow-[0_3px_0_#1CB0F6]'
                  : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7]'
              }`}
            >
              <Moon className="h-5 w-5 text-[#3F5783] dark:text-[#84D8FF]" strokeWidth={2.5} />
              <span>Dark</span>
            </button>
          </div>
        </section>

        {/* UI Size */}
        <section className="tactile-card space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Monitor className="h-5 w-5 text-[#3F5783] dark:text-[#84D8FF]" strokeWidth={2.5} />
            <div>
              <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
                UI Size
              </h2>
              <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                Adjust overall text and spacing scale across the app.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {UI_SIZE_OPTIONS.map((opt) => {
              const active = uiSize === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setUiSize(opt.value)}
                  aria-pressed={active}
                  className={`tactile-btn flex flex-col items-center justify-center rounded-xl border-2 px-3 py-3 text-center ${
                    active
                      ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] shadow-[0_3px_0_#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                      : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]'
                  }`}
                >
                  <span className="text-sm font-extrabold uppercase tracking-[0.04em]">
                    {opt.label}
                  </span>
                  <span className="mt-0.5 text-[11px] font-semibold opacity-80">
                    {opt.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* SFX */}
        <section className="tactile-card space-y-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
              Sound Effects (SFX)
            </h2>
            <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Toggle synthesized chimes for clicks, correct answers, and streaks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={!muted}
              className={`tactile-btn flex flex-1 items-center justify-center gap-2.5 rounded-xl border-2 px-4 py-3 text-sm font-extrabold uppercase tracking-[0.04em] ${
                !muted
                  ? 'border-[#58A700] bg-[#58CC02] text-white shadow-[0_3px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_3px_0_#255C12]'
                  : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_3px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_3px_0_#2B3F49]'
              }`}
            >
              {muted ? (
                <>
                  <VolumeX className="h-5 w-5" strokeWidth={2.5} />
                  <span>SFX Off</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-5 w-5" strokeWidth={2.5} />
                  <span>SFX On</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={muted}
              onClick={() => playCorrect()}
              className="tactile-btn rounded-xl border-2 border-[#E5E5E5] bg-white px-5 py-3 text-sm font-extrabold uppercase tracking-[0.04em] text-[#3F5783] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#84D8FF] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]"
            >
              Test Sound
            </button>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
