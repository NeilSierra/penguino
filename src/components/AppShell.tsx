'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Flame, Sparkles, Trophy, Upload, Zap } from 'lucide-react';
import type { QuizAttempt, UserStats } from '@/types/quiz';
import { APP_VERSION } from '@/lib/version';
import { SoundToggle } from './SoundToggle';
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
    <div className="min-h-screen bg-white">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b-2 border-[#E5E5E5] bg-white px-4 py-3 lg:hidden">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => playClick()}>
          <img
            src="/images/penguino-logo.png"
            alt="Penguino"
            className="h-9 w-9 rounded-xl object-contain"
          />
          <span className="font-display text-2xl font-bold tracking-tight text-[#3F5783]">
            penguino
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full border-2 border-[#E5E5E5] bg-[#FFF5CC] px-2.5 py-1 text-xs font-extrabold text-[#E5A400]">
            <Zap className="h-3.5 w-3.5 fill-[#FFC800] text-[#E5A400]" strokeWidth={2.5} />
            <span>{stats.totalXp}</span>
          </div>
          <div className="flex items-center gap-1 rounded-full border-2 border-[#E5E5E5] bg-[#FFE8CC] px-2.5 py-1 text-xs font-extrabold text-[#E07B00]">
            <Flame className="h-3.5 w-3.5 fill-[#FF9600] text-[#E07B00]" strokeWidth={2.5} />
            <span>{stats.currentStreakDays}</span>
          </div>
          <SoundToggle compact />
        </div>
      </header>

      {/* Desktop 3-Column Layout */}
      <div className="mx-auto flex max-w-[1360px] flex-col lg:flex-row">
        {/* Left Navigation Rail (240px) */}
        <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[240px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-r-2 lg:border-[#E5E5E5] lg:bg-white lg:p-5">
          <div className="space-y-6">
            <Link
              href="/"
              onClick={() => playClick()}
              className="flex items-center gap-3 px-2 pt-1"
            >
              <img
                src="/images/penguino-logo.png"
                alt="Penguino Mascot"
                className="h-11 w-11 rounded-xl object-contain"
              />
              <span className="font-display text-3xl font-bold tracking-tight text-[#3F5783]">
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
                        ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6]'
                        : 'border-transparent text-[#777777] hover:bg-[#F7F7F7] hover:text-[#4B4B4B]'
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
                  className="tactile-btn flex w-full items-center gap-3 rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-4 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#D9730D]"
                >
                  <Upload className="h-5 w-5" strokeWidth={2.5} />
                  <span>Import CSV</span>
                </button>
              )}
            </nav>
          </div>

          <div className="space-y-3">
            <SoundToggle />
            <div className="flex items-center justify-between px-2 pt-1 text-xs font-bold uppercase tracking-[0.04em] text-[#AFAFAF]">
              <span>Penguino</span>
              <span className="rounded-full border border-[#E5E5E5] bg-[#F7F7F7] px-2 py-0.5 text-[#777777]">
                {APP_VERSION}
              </span>
            </div>
          </div>
        </aside>

        {/* Center Content Canvas */}
        <main className="min-w-0 flex-1 px-4 py-6 pb-24 sm:px-8 lg:py-8 lg:pb-12">
          {children}
        </main>

        {/* Right Gamification Sidebar (320px) */}
        <aside className="hidden xl:block xl:w-[320px] xl:shrink-0 xl:border-l-2 xl:border-[#E5E5E5] xl:p-6">
          <div className="sticky top-6 space-y-5">
            {/* XP & Streak Pills */}
            <div className="grid grid-cols-2 gap-3">
              <div className="tactile-card flex items-center gap-3 p-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF5CC]">
                  <Zap className="h-5 w-5 fill-[#FFC800] text-[#E5A400]" strokeWidth={2.5} />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-[0.04em] text-[#777777]">
                    Total XP
                  </div>
                  <div className="font-display text-xl font-bold text-[#4B4B4B]">
                    {stats.totalXp}
                  </div>
                </div>
              </div>

              <div className="tactile-card flex items-center gap-3 p-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFE8CC]">
                  <Flame className="h-5 w-5 fill-[#FF9600] text-[#E07B00]" strokeWidth={2.5} />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-[0.04em] text-[#777777]">
                    Streak
                  </div>
                  <div className="font-display text-xl font-bold text-[#4B4B4B]">
                    {stats.currentStreakDays}d
                  </div>
                </div>
              </div>
            </div>

            {/* Quizzes Completed Card */}
            <div className="tactile-card p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8EDF5]">
                    <Trophy className="h-5 w-5 text-[#3F5783]" strokeWidth={2.5} />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-[0.04em] text-[#777777]">
                      Quizzes Done
                    </div>
                    <div className="font-display text-lg font-bold text-[#3F5783]">
                      {stats.quizzesCompleted}
                    </div>
                  </div>
                </div>
                <span className="rounded-full bg-[#D7FFB8] px-2.5 py-1 text-xs font-extrabold uppercase tracking-[0.04em] text-[#58A700]">
                  Local
                </span>
              </div>
            </div>

            {/* Recent Attempts */}
            <div className="tactile-card p-4">
              <h3 className="mb-3 text-xs font-extrabold uppercase tracking-[0.05em] text-[#777777]">
                Recent Activity
              </h3>
              {recentAttempts.length === 0 ? (
                <p className="text-sm font-medium text-[#777777]">
                  Complete a quiz to see your score history and XP gains here.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {recentAttempts.slice(0, 4).map((attempt) => (
                    <li
                      key={attempt.id}
                      className="flex items-center justify-between rounded-xl border-2 border-[#F7F7F7] bg-[#F7F7F7] px-3 py-2"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-sm font-bold text-[#4B4B4B]">
                          {attempt.deckTitle}
                        </p>
                        <p className="text-xs font-semibold text-[#777777]">
                          +{attempt.xpEarned} XP · {attempt.mode}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                          attempt.passed
                            ? 'bg-[#D7FFB8] text-[#58A700]'
                            : 'bg-[#FFDFE0] text-[#EA2B2B]'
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
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t-2 border-[#E5E5E5] bg-white px-2 py-2 lg:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => playClick()}
              className={`flex flex-col items-center gap-1 rounded-xl px-4 py-1.5 text-xs font-extrabold uppercase ${
                item.active ? 'text-[#1899D6]' : 'text-[#777777]'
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
    </div>
  );
}
