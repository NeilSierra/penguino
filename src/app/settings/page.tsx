'use client';

import React, { useEffect, useState } from 'react';
import {
  Cloud,
  ExternalLink,
  Heart,
  Monitor,
  Moon,
  RotateCcw,
  Sun,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { AccountModal } from '@/components/AccountModal';
import { useAuth } from '@/components/AuthContext';
import { ConfirmDeleteModal } from '@/components/ConfirmDeleteModal';
import { SectionHeader } from '@/components/SectionHeader';
import { useSound } from '@/components/SoundContext';
import { useTheme } from '@/components/ThemeContext';
import { useUiSize, type UiSize } from '@/components/UiSizeContext';
import { playClick, playCorrect } from '@/lib/soundEffects';
import {
  getAttempts,
  getAutoSaveMode,
  getUserStats,
  resetAccountData,
  setAutoSaveMode,
  type AutoSaveMode,
} from '@/lib/storage';
import { APP_VERSION } from '@/lib/version';
import type { QuizAttempt, UserStats } from '@/types/quiz';

const UI_SIZE_OPTIONS: { value: UiSize; label: string; desc: string }[] = [
  { value: 'small', label: 'Compact', desc: '14px base' },
  { value: 'default', label: 'Default', desc: '16px base' },
  { value: 'large', label: 'Large', desc: '18px base' },
];

const AUTO_SAVE_OPTIONS: { value: AutoSaveMode; label: string; desc: string }[] = [
  { value: 'off', label: 'Off', desc: 'Manual Save only' },
  { value: 'on_new_quiz', label: 'New Quiz Added', desc: 'Save on import' },
  { value: 'always', label: 'All Changes', desc: 'Default · Edits, folders & scores' },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { uiSize, setUiSize } = useUiSize();
  const { muted, toggleMute, volume, setVolume } = useSound();
  const { user, username, syncing } = useAuth();

  const [autoSaveMode, setAutoSaveState] = useState<AutoSaveMode>('always');
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [stats, setStats] = useState<UserStats>({
    bestStreak: 0,
    quizzesCompleted: 0,
  });
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);

  useEffect(() => {
    setAutoSaveState(getAutoSaveMode());
    const refresh = () => {
      setAttempts(getAttempts());
      setStats(getUserStats());
    };
    refresh();
    window.addEventListener('penguino:decks-updated', refresh);
    return () => window.removeEventListener('penguino:decks-updated', refresh);
  }, []);

  return (
    <AppShell stats={stats} recentAttempts={attempts}>
      <div className="space-y-7">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#E07B00] dark:text-[#FF9428] sm:text-3xl">
            Settings
          </h1>
          <p className="mt-1 text-sm font-semibold text-[#777777] dark:text-[#9BB0BC]">
            Personalize your theme, interface size, sound effects, and view creator info.
          </p>
        </div>

        {/* Account & Cloud Sync */}
        <section className="tactile-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8EDF5] text-[#3F5783] dark:bg-[#1E2E3B] dark:text-[#84D8FF]">
              {user ? (
                <Cloud className="h-5 w-5 text-[#58A700] dark:text-[#89E219]" strokeWidth={2.5} />
              ) : (
                <User className="h-5 w-5" strokeWidth={2.5} />
              )}
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
                Account
              </h2>
              <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                {user
                  ? syncing
                    ? `${username ?? 'Account'} (${user.email}) · Syncing...`
                    : `${username ?? 'Account'} (${user.email}) · Cloud sync active`
                  : 'Sign in to sync your decks, folders, and streaks'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              setShowAccountModal(true);
            }}
            className="tactile-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-[0.05em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740] sm:w-auto"
          >
            <User className="h-4 w-4 text-[#3F5783] dark:text-[#84D8FF]" strokeWidth={2.5} />
            <span>{user ? 'Manage' : 'Sign In'}</span>
          </button>
        </section>

        {/* Cloud Auto-Save */}
        <section className="tactile-card space-y-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
              Cloud Auto-Save
            </h2>
            <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Choose when Penguino automatically saves changes to your signed-in account.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
            {AUTO_SAVE_OPTIONS.map((opt) => {
              const active = autoSaveMode === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    playClick();
                    setAutoSaveMode(opt.value);
                    setAutoSaveState(opt.value);
                  }}
                  className={`tactile-btn flex min-h-[60px] flex-col items-center justify-center gap-0.5 rounded-xl border-2 px-3 py-2.5 text-center transition-colors ${
                    active
                      ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] shadow-[0_3px_0_#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                      : 'border-[#E5E5E5] bg-white text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]'
                  }`}
                >
                  <span className="text-xs font-extrabold uppercase tracking-[0.04em]">
                    {opt.label}
                  </span>
                  <span className="text-[11px] font-semibold opacity-75">{opt.desc}</span>
                </button>
              );
            })}
          </div>
        </section>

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

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setTheme('light')}
              aria-pressed={theme === 'light'}
              className={`tactile-btn flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 px-2 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] sm:gap-2 sm:px-4 sm:py-3 sm:text-sm ${
                theme === 'light'
                  ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] shadow-[0_3px_0_#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                  : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]'
              }`}
            >
              <Sun className="h-4 w-4 shrink-0 text-[#FFC800] sm:h-5 sm:w-5" strokeWidth={2.5} />
              <span>Light</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`tactile-btn flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 px-2 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] sm:gap-2 sm:px-4 sm:py-3 sm:text-sm ${
                theme === 'dark'
                  ? 'border-[#1CB0F6] bg-[#163447] text-[#84D8FF] shadow-[0_3px_0_#1CB0F6]'
                  : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]'
              }`}
            >
              <Moon className="h-4 w-4 shrink-0 text-[#3F5783] dark:text-[#84D8FF] sm:h-5 sm:w-5" strokeWidth={2.5} />
              <span>Dark</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme('system')}
              aria-pressed={theme === 'system'}
              className={`tactile-btn flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 px-2 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] sm:gap-2 sm:px-4 sm:py-3 sm:text-sm ${
                theme === 'system'
                  ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] shadow-[0_3px_0_#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                  : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]'
              }`}
            >
              <Monitor className="h-4 w-4 shrink-0 text-[#3F5783] dark:text-[#84D8FF] sm:h-5 sm:w-5" strokeWidth={2.5} />
              <span>System</span>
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

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {UI_SIZE_OPTIONS.map((opt) => {
              const active = uiSize === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setUiSize(opt.value)}
                  aria-pressed={active}
                  className={`tactile-btn flex flex-col items-center justify-center whitespace-nowrap rounded-xl border-2 px-1.5 py-2.5 text-center sm:px-3 sm:py-3 ${
                    active
                      ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] shadow-[0_3px_0_#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                      : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]'
                  }`}
                >
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.03em] sm:text-sm">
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
          <SectionHeader
            icon={<Volume2 className="h-4 w-4" strokeWidth={2.5} />}
            iconBgClassName="bg-[#D7FFB8] text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]"
            title="Sound Effects (SFX)"
            subtitle="Toggle synthesized chimes and adjust playback volume."
          />

          <div className="grid grid-cols-1 gap-2.5 sm:flex sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={!muted}
              className={`tactile-btn flex min-h-[44px] flex-1 items-center justify-center gap-2.5 rounded-xl border-2 px-4 py-3 text-sm font-extrabold uppercase tracking-[0.04em] ${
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
              disabled={muted || volume === 0}
              onClick={() => playCorrect()}
              className="tactile-btn rounded-xl border-2 border-[#E5E5E5] bg-white px-5 py-3 text-sm font-extrabold uppercase tracking-[0.04em] text-[#3F5783] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#84D8FF] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]"
            >
              Test Sound
            </button>
          </div>

          <div className="space-y-2 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3.5 dark:border-[#2B3F49] dark:bg-[#1C2C33]">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sound-volume-slider"
                className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
              >
                Sound Volume
              </label>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-[#1899D6] dark:bg-[#131F24] dark:text-[#84D8FF]">
                {muted ? '0% (Muted)' : `${volume}%`}
              </span>
            </div>
            <input
              id="sound-volume-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              onPointerUp={() => {
                if (!muted) playClick();
              }}
              onKeyUp={() => {
                if (!muted) playClick();
              }}
              className="h-2.5 w-full cursor-pointer appearance-none rounded-full bg-[#E5E5E5] accent-[#58CC02] dark:bg-[#2B3F49]"
            />
          </div>
        </section>

        {/* About the Creator */}
        <section className="tactile-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-4">
            <img
              src="/images/penguin-happy.png"
              alt="Penguino mascot"
              className="h-14 w-14 shrink-0 object-contain"
            />
            <div>
              <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
                About the Creator
              </h2>
              <p className="text-sm font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                Built with <Heart className="inline h-3.5 w-3.5 fill-[#FF4B4B] text-[#FF4B4B]" /> by{' '}
                <span className="text-[#1899D6] dark:text-[#84D8FF]">Neil Sierra</span>
              </p>
              <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                Penguino {APP_VERSION} · Local-first gamified study companion
              </p>
            </div>
          </div>

          <a
            href="https://github.com/NeilSierra/penguino"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playClick()}
            className="tactile-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#2C3E60] bg-[#3F5783] px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_3px_0_#2C3E60] dark:border-[#22314D] dark:bg-[#31456B] dark:shadow-[0_3px_0_#22314D] sm:w-auto"
          >
            <span>GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={2.5} />
          </a>
        </section>

        {/* Reset Account Data */}
        <section className="tactile-card flex flex-col justify-between gap-4 border-[#FFDFE0] p-5 dark:border-[#5C2426] sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFDFE0] text-[#EA2B2B] dark:bg-[#3B191B] dark:text-[#FF7A7A]">
              <RotateCcw className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#EA2B2B] dark:text-[#FF7A7A]">
                Reset Account Data
              </h2>
              <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                {resetDone
                  ? 'All local decks, folders, streaks, and activity have been cleared.'
                  : 'Clear all saved quizzes, folders, streaks, and activity history.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              setConfirmReset(true);
            }}
            className="tactile-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#EA2B2B] bg-[#FF4B4B] px-4 py-2 text-xs font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_3px_0_#EA2B2B] dark:border-[#8F2424] dark:bg-[#BD3535] dark:shadow-[0_3px_0_#8F2424] sm:w-auto"
          >
            <RotateCcw className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Reset Data</span>
          </button>
        </section>
      </div>

      {confirmReset && (
        <ConfirmDeleteModal
          title="account data"
          heading="Reset all account data?"
          description="This will permanently delete all saved quizzes, folders, streaks, and activity history from your browser and synced account."
          onCancel={() => setConfirmReset(false)}
          onConfirm={() => {
            resetAccountData();
            setAttempts([]);
            setStats({ bestStreak: 0, quizzesCompleted: 0 });
            setConfirmReset(false);
            setResetDone(true);
          }}
        />
      )}

      {showAccountModal && <AccountModal onClose={() => setShowAccountModal(false)} />}
    </AppShell>
  );
}
