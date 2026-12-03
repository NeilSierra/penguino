'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight, BookOpen, Download, Flame, PlusCircle, Trophy, Upload } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { DeckCard } from '@/components/DeckCard';
import { EngagementPromptModal } from '@/components/EngagementPromptModal';
import { LoveAndFeedbackSection } from '@/components/LoveAndFeedbackSection';
import { SectionHeader } from '@/components/SectionHeader';

const CsvImporter = dynamic(
  () => import('@/components/CsvImporter').then((m) => m.CsvImporter),
  { ssr: false }
);
import {
  clearAttempts,
  ensureStarterDeckSeeded,
  getAttempts,
  getUserStats,
} from '@/lib/storage';
import { playClick } from '@/lib/soundEffects';
import type { QuizAttempt, QuizDeck, UserStats } from '@/types/quiz';

export default function HomePage() {
  const [decks, setDecks] = useState<QuizDeck[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [stats, setStats] = useState<UserStats>({
    bestStreak: 0,
    quizzesCompleted: 0,
  });
  const [showImporter, setShowImporter] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const refreshData = () => {
    setDecks(ensureStarterDeckSeeded());
    setAttempts(getAttempts());
    setStats(getUserStats());
    setLoaded(true);
  };

  useEffect(() => {
    refreshData();
    const handleSync = () => refreshData();
    window.addEventListener('penguino:decks-updated', handleSync);
    return () => window.removeEventListener('penguino:decks-updated', handleSync);
  }, []);

  const featuredDecks = decks.slice(0, 4);

  return (
    <AppShell
      stats={stats}
      recentAttempts={attempts}
      onOpenImporter={() => setShowImporter(true)}
    >
      <div className="space-y-7">
        {/* Welcome Hero Banner */}
        <section className="tactile-card flex flex-col gap-5 bg-[#E8EDF5]/55 p-5 dark:bg-[#162630] sm:p-6">
          <div className="flex min-w-0 flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <img
              src="/images/penguin-waving.png"
              alt="Penguino waving"
              className="h-20 w-20 shrink-0 object-contain sm:h-24 sm:w-24"
            />
            <div className="min-w-0 flex-1">
              <h1 className="break-words font-display text-2xl font-bold text-[#E07B00] dark:text-[#FF9428] sm:text-3xl">
                Ready to study?
              </h1>
              <p className="mt-1 break-words text-sm font-semibold text-[#777777] dark:text-[#9BB0BC] sm:text-base">
                Generate a quiz with AI, import your JSON or CSV, and build your best answer streak with Penguino.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/create?tab=import"
              onClick={() => playClick()}
              className="tactile-btn flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-3 py-3 text-xs font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_4px_0_#8F460A] sm:px-5 sm:text-sm"
            >
              <Upload className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>Import</span>
            </Link>
            <Link
              href="/create?tab=maker"
              onClick={() => playClick()}
              className="tactile-btn flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#2C3E60] bg-[#3F5783] px-3 py-3 text-xs font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#2C3E60] dark:border-[#22314D] dark:bg-[#31456B] dark:shadow-[0_4px_0_#22314D] sm:px-5 sm:text-sm"
            >
              <PlusCircle className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>Create</span>
            </Link>
          </div>
        </section>

        {/* Scoreboard & Recent Activity */}
        <section className="space-y-3">
          <SectionHeader
            icon={<Trophy className="h-4 w-4" strokeWidth={2.5} />}
            title="Progress"
          />
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <div className="tactile-card flex min-w-0 items-center justify-between gap-2 p-3 sm:gap-3 sm:p-3.5">
              <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFE8CC] dark:bg-[#2A2218] sm:h-10 sm:w-10">
                  <Flame className="h-4 w-4 fill-[#FF9600] text-[#E07B00] sm:h-5 sm:w-5" strokeWidth={2.5} />
                </div>
                <div className="truncate text-[11px] font-extrabold uppercase tracking-[0.03em] text-[#777777] dark:text-[#9BB0BC] sm:text-xs sm:tracking-[0.04em]">
                  Streak
                </div>
              </div>
              <div className="shrink-0 font-display text-xl font-bold text-[#4B4B4B] dark:text-[#F1F5F9] sm:text-2xl">
                {stats.bestStreak}
              </div>
            </div>

            <div className="tactile-card flex min-w-0 items-center justify-between gap-2 p-3 sm:gap-3 sm:p-3.5">
              <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8EDF5] dark:bg-[#1E2E3B] sm:h-10 sm:w-10">
                  <Trophy className="h-4 w-4 text-[#3F5783] dark:text-[#84D8FF] sm:h-5 sm:w-5" strokeWidth={2.5} />
                </div>
                <div className="truncate text-[11px] font-extrabold uppercase tracking-[0.03em] text-[#777777] dark:text-[#9BB0BC] sm:text-xs sm:tracking-[0.04em]">
                  Quizzes
                </div>
              </div>
              <div className="shrink-0 font-display text-xl font-bold text-[#3F5783] dark:text-[#84D8FF] sm:text-2xl">
                {stats.quizzesCompleted}
              </div>
            </div>
          </div>

          <div className="tactile-card p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-xs font-extrabold uppercase tracking-[0.05em] text-[#777777] dark:text-[#9BB0BC]">
                Recent Activity
              </h2>
              {attempts.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    clearAttempts();
                    setAttempts([]);
                  }}
                  className="text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#777777] transition-colors hover:text-[#EA2B2B] dark:text-[#9BB0BC] dark:hover:text-[#FF7A7A]"
                >
                  Clear
                </button>
              )}
            </div>
            {attempts.length === 0 ? (
              <p className="text-sm font-medium text-[#777777] dark:text-[#9BB0BC]">
                Complete a quiz to see your score history and streaks here.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {attempts.slice(0, 5).map((attempt) => (
                  <li
                    key={attempt.id}
                    className="flex items-center justify-between rounded-xl border-2 border-[#F7F7F7] bg-[#F7F7F7] px-3 py-2 dark:border-[#2B3F49] dark:bg-[#1C2C33]"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-sm font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                        {attempt.deckTitle}
                      </p>
                      <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                        {Number(attempt.earnedPoints.toFixed(2))}/{attempt.totalPoints} · {attempt.mode}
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
        </section>

        {/* Quick-Start Decks */}
        <section className="space-y-3">
          <SectionHeader
            icon={<BookOpen className="h-4 w-4" strokeWidth={2.5} />}
            iconBgClassName="bg-[#FFF0DF] text-[#E07B00] dark:bg-[#2A2014] dark:text-[#FF9428]"
            title="Quick Start"
            count={decks.length}
            action={
              <Link
                href="/library"
                onClick={() => playClick()}
                className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-[0.05em] text-[#1899D6] hover:underline dark:text-[#84D8FF]"
              >
                <span>View Library</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
              </Link>
            }
          />

          {!loaded ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-44 animate-pulse rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33]"
                />
              ))}
            </div>
          ) : featuredDecks.length === 0 ? (
            <div className="tactile-card flex flex-col items-center justify-center p-10 text-center">
              <img
                src="/images/penguin-confused.png"
                alt="Confused Penguino"
                className="mb-3 h-20 w-20 object-contain"
              />
              <h3 className="font-display text-xl font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                No quiz decks yet
              </h3>
              <p className="mt-1 max-w-sm text-sm font-medium text-[#777777] dark:text-[#9BB0BC]">
                Use the AI Prompt Builder or head to Import to add your first study deck.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {featuredDecks.map((deck, idx) => (
                <div key={deck.id} className={idx === 3 ? 'hidden sm:block' : ''}>
                  <DeckCard deck={deck} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Download the App */}
        <section className="tactile-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]">
              <Download className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
                Download the App
              </h2>
              <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                Install Penguino for offline study on Android (APK)
              </p>
            </div>
          </div>
          <a
            href="/api/download-app"
            download="penguino.apk"
            onClick={() => playClick()}
            className="tactile-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-[0.05em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740] sm:w-auto"
          >
            <Download className="h-4 w-4 shrink-0 text-[#1899D6] dark:text-[#84D8FF]" strokeWidth={2.5} />
            <span>Download APK</span>
          </a>
        </section>

        {/* Show Some Love & Feedback */}
        <LoveAndFeedbackSection />
      </div>

      {showImporter && (
        <CsvImporter
          onClose={() => setShowImporter(false)}
          onSaved={() => refreshData()}
        />
      )}
      <EngagementPromptModal quizzesCompleted={stats.quizzesCompleted} />
    </AppShell>
  );
}
