'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Flame, Sparkles, Trophy, Upload } from 'lucide-react';
import type { QuizAttempt, UserStats } from '@/types/quiz';
import { APP_VERSION } from '@/lib/version';
import { SoundToggle } from './SoundToggle';
import { ThemeToggle } from './ThemeToggle';
import { PatchNotesModal } from './PatchNotesModal';
import { playClick } from '@/lib/soundEffects';

interface AppShellProps {
  children: React.ReactNode;
  stats: UserStats;
  recentAttempts: QuizAttempt[];
  onOpenImporter?: () => void;
}

export function AppShell({
  children,
  stats,
  recentAttempts,
  onOpenImporter,
}: AppShellProps) {
  const pathname = usePathname();
  const [showPatchNotes, setShowPatchNotes] = useState(false);

  const navItems = [
    {
      href: '/',
      label: 'My Decks',
      icon: BookOpen,
      active: pathname === '/',
    },
    {
      href: '/prompt',
      label: 'AI Prompt',
      icon: Sparkles,
      active: pathname === '/prompt',
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--duo-snow)]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b-2 border-[#E5E5E5] bg-white px-3 py-3 dark:border-[#2B3F49] dark:bg-[#131F24] sm:px-4 lg:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <Link href="/" className="flex min-w-0 items-center gap-2" onClick={() => playClick()}>
            <img
              src="/images/penguino-logo.png"
              alt="Penguino"
              className="h-8 w-8 shrink-0 rounded-md bg-[#DDF4FF] object-contain sm:h-9 sm:w-9"
            />
            <span className="truncate font-display text-xl font-bold tracking-tight text-[#3F5783] dark:text-[#84D8FF] sm:text-2xl">
              penguino
            </span>
          </Link>
          <button
            type="button"
            onClick={() => {
              playClick();
              setShowPatchNotes(true);
            }}
            title="View Patch Notes"
            className="shrink-0 rounded-full border border-[#E5E5E5] bg-[#F7F7F7] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#777777] hover:border-[#84D8FF] hover:text-[#1899D6] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:hover:border-[#1CB0F6] dark:hover:text-[#84D8FF]"
          >
            {APP_VERSION}
          </button>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div
            title="Best Correct Streak"
            className="flex items-center gap-1 rounded-full border-2 border-[#E5E5E5] bg-[#FFE8CC] px-2.5 py-1 text-xs font-extrabold text-[#E07B00] dark:border-[#2B3F49] dark:bg-[#2A2218]"
          >
            <Flame className="h-3.5 w-3.5 fill-[#FF9600] text-[#E07B00]" strokeWidth={2.5} />
            <span>{stats.bestStreak}</span>
          </div>
          <ThemeToggle compact />
          <SoundToggle compact />
        </div>
      </header>

      {/* Desktop 3-Column Layout */}
      <div className="flex min-h-screen w-full flex-col lg:flex-row">
        {/* Left Navigation Rail (240px) */}
        <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[240px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-r-2 lg:border-[#E5E5E5] lg:bg-white lg:p-5 dark:lg:border-[#2B3F49] dark:lg:bg-[#131F24]">
          <div className="space-y-6">
            <Link
              href="/"
              onClick={() => playClick()}
              className="flex items-center gap-3 px-2 pt-1"
            >
              <img
                src="/images/penguino-logo.png"
                alt="Penguino Mascot"
                className="h-11 w-11 rounded-md bg-[#DDF4FF] object-contain"
              />
              <span className="font-display text-3xl font-bold tracking-tight text-[#3F5783] dark:text-[#84D8FF]">
                penguino
              </span>
            </Link>

            <nav className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => playClick()}
                    className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-sm font-extrabold uppercase tracking-[0.05em] transition-colors ${
                      item.active
                        ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                        : 'border-transparent text-[#777777] hover:bg-[#F7F7F7] hover:text-[#4B4B4B] dark:text-[#9BB0BC] dark:hover:bg-[#1C2C33] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={2.5} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              {onOpenImporter && (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onOpenImporter();
                  }}
                  className="tactile-btn flex w-full items-center gap-3 rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-4 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_4px_0_#8F460A]"
                >
                  <Upload className="h-5 w-5" strokeWidth={2.5} />
                  <span>Import CSV</span>
                </button>
              )}
            </nav>
          </div>

          <div className="space-y-2.5">
            <ThemeToggle />
            <SoundToggle />
            <div className="flex items-center justify-between px-2 pt-1 text-xs font-bold uppercase tracking-[0.04em] text-[#AFAFAF] dark:text-[#637985]">
              <span>Patch Notes</span>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowPatchNotes(true);
                }}
                className="cursor-pointer rounded-full border border-[#E5E5E5] bg-[#F7F7F7] px-2.5 py-0.5 text-[#777777] transition-colors hover:border-[#84D8FF] hover:bg-[#DDF4FF] hover:text-[#1899D6] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:hover:border-[#1CB0F6] dark:hover:bg-[#163447] dark:hover:text-[#84D8FF]"
              >
                {APP_VERSION}
              </button>
            </div>
          </div>
        </aside>

        {/* Center Content Canvas */}
        <main className="min-w-0 flex-1 px-4 py-6 pb-24 sm:px-8 lg:py-8 lg:pb-12">
          <div className="mx-auto w-full max-w-4xl">{children}</div>
        </main>

        {/* Right Gamification Sidebar (320px) */}
        <aside className="hidden xl:block xl:w-[320px] xl:shrink-0 xl:border-l-2 xl:border-[#E5E5E5] xl:p-6 dark:xl:border-[#2B3F49]">
          <div className="sticky top-6 space-y-5">
            {/* Best Streak & Quizzes Done */}
            <div className="grid grid-cols-2 gap-3">
              <div className="tactile-card flex min-w-0 items-center gap-3 p-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFE8CC] dark:bg-[#2A2218]">
                  <Flame className="h-5 w-5 fill-[#FF9600] text-[#E07B00]" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[11px] font-bold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
                    Best Streak
                  </div>
                  <div className="font-display text-xl font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                    {stats.bestStreak}
                  </div>
                </div>
              </div>

              <div className="tactile-card flex min-w-0 items-center gap-3 p-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8EDF5] dark:bg-[#1E2E3B]">
                  <Trophy className="h-5 w-5 text-[#3F5783] dark:text-[#84D8FF]" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[11px] font-bold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
                    Quizzes
                  </div>
                  <div className="font-display text-xl font-bold text-[#3F5783] dark:text-[#84D8FF]">
                    {stats.quizzesCompleted}
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Attempts */}
            <div className="tactile-card p-4">
              <h3 className="mb-3 text-xs font-extrabold uppercase tracking-[0.05em] text-[#777777] dark:text-[#9BB0BC]">
                Recent Activity
              </h3>
              {recentAttempts.length === 0 ? (
                <p className="text-sm font-medium text-[#777777] dark:text-[#9BB0BC]">
                  Complete a quiz to see your score history and streaks here.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {recentAttempts.slice(0, 5).map((attempt) => (
                    <li
                      key={attempt.id}
                      className="flex items-center justify-between rounded-xl border-2 border-[#F7F7F7] bg-[#F7F7F7] px-3 py-2 dark:border-[#2B3F49] dark:bg-[#1C2C33]"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-sm font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                          {attempt.deckTitle}
                        </p>
                        <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                          {attempt.earnedPoints}/{attempt.totalPoints} · {attempt.mode}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                          attempt.passed
                            ? 'bg-[#D7FFB8] text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]'
                            : 'bg-[#FFDFE0] text-[#EA2B2B] dark:bg-[#3B191B] dark:text-[#FF7A7A]'
                        }`}
                      >
                        {attempt.scorePercent}%
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t-2 border-[#E5E5E5] bg-white px-2 py-2 dark:border-[#2B3F49] dark:bg-[#131F24] lg:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => playClick()}
              className={`flex flex-col items-center gap-1 rounded-xl px-4 py-1.5 text-xs font-extrabold uppercase ${
                item.active
                  ? 'text-[#1899D6] dark:text-[#84D8FF]'
                  : 'text-[#777777] dark:text-[#9BB0BC]'
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={2.5} />
              <span>{item.label}</span>
            </Link>
          );
        })}
        {onOpenImporter && (
          <button
            type="button"
            onClick={() => {
              playClick();
              onOpenImporter();
            }}
            className="flex flex-col items-center gap-1 rounded-xl px-4 py-1.5 text-xs font-extrabold uppercase text-[#FF9428]"
          >
            <Upload className="h-5 w-5" strokeWidth={2.5} />
            <span>Import</span>
          </button>
        )}
      </nav>

      {showPatchNotes && (
        <PatchNotesModal onClose={() => setShowPatchNotes(false)} />
      )}
    </div>
  );
}
