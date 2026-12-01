'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Keyboard, Play, Sparkles, Upload } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PatchNotesModal } from '@/components/PatchNotesModal';
import { playClick } from '@/lib/soundEffects';
import { getAttempts, getUserStats } from '@/lib/storage';
import { APP_VERSION } from '@/lib/version';
import type { QuizAttempt, UserStats } from '@/types/quiz';

const SHORTCUTS = [
  { key: '1 – 5', desc: 'Switch between Home, Import, Library, Settings, and Help' },
  { key: '[', desc: 'Fold or expand the sidebar' },
  { key: 'D', desc: 'Toggle Light / Dark theme' },
  { key: 'M', desc: 'Mute or unmute sound effects' },
  { key: '/', desc: 'Focus the search bar in Library' },
  { key: '1 – 4', desc: 'Select multiple-choice option during a quiz' },
  { key: 'T / F', desc: 'Select True or False during a quiz' },
  { key: 'H', desc: 'Use a hint on the current question' },
  { key: 'S', desc: 'Skip the current question' },
  { key: 'Enter', desc: 'Check Answer or Continue to the next question' },
  { key: 'Esc', desc: 'Exit the current quiz' },
];

export default function HelpPage() {
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [stats, setStats] = useState<UserStats>({
    bestStreak: 0,
    quizzesCompleted: 0,
  });
  const [showPatchNotes, setShowPatchNotes] = useState(false);

  useEffect(() => {
    setAttempts(getAttempts());
    setStats(getUserStats());
  }, []);

  return (
    <AppShell stats={stats} recentAttempts={attempts}>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#E07B00] dark:text-[#FF9428] sm:text-3xl">
              Help
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Quick guide and keyboard shortcuts for Penguino.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              setShowPatchNotes(true);
            }}
            className="tactile-btn flex min-h-[44px] w-full items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.05em] text-[#3F5783] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#84D8FF] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740] sm:w-auto"
          >
            Patch Notes ({APP_VERSION})
          </button>
        </div>

        {/* 3-Step Workflow */}
        <section className="tactile-card space-y-4 p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
            Getting Started
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 dark:border-[#2B3F49] dark:bg-[#1C2C33]">
              <Sparkles className="mb-2 h-5 w-5 text-[#1899D6] dark:text-[#84D8FF]" strokeWidth={2.5} />
              <h3 className="text-sm font-extrabold text-[#4B4B4B] dark:text-[#F1F5F9]">
                1. Generate JSON
              </h3>
              <p className="mt-1 text-xs font-medium text-[#777777] dark:text-[#9BB0BC]">
                Open Import → AI Prompt to copy a prompt for your study notes.
              </p>
            </div>

            <div className="rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 dark:border-[#2B3F49] dark:bg-[#1C2C33]">
              <Upload className="mb-2 h-5 w-5 text-[#E07B00] dark:text-[#FF9428]" strokeWidth={2.5} />
              <h3 className="text-sm font-extrabold text-[#4B4B4B] dark:text-[#F1F5F9]">
                2. Import Deck
              </h3>
              <p className="mt-1 text-xs font-medium text-[#777777] dark:text-[#9BB0BC]">
                Upload a `.json` or `.csv` file, or paste the output to save it locally.
              </p>
            </div>

            <div className="rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 dark:border-[#2B3F49] dark:bg-[#1C2C33]">
              <Play className="mb-2 h-5 w-5 text-[#58A700] dark:text-[#89E219]" strokeWidth={2.5} />
              <h3 className="text-sm font-extrabold text-[#4B4B4B] dark:text-[#F1F5F9]">
                3. Play &amp; Review
              </h3>
              <p className="mt-1 text-xs font-medium text-[#777777] dark:text-[#9BB0BC]">
                Choose Practice or Exam mode in Library and review missed questions.
              </p>
            </div>
          </div>
        </section>

        {/* Keyboard Shortcuts */}
        <section className="tactile-card space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Keyboard className="h-5 w-5 text-[#3F5783] dark:text-[#84D8FF]" strokeWidth={2.5} />
            <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
              Keyboard Shortcuts
            </h2>
          </div>

          <ul className="divide-y divide-[#E5E5E5] dark:divide-[#2B3F49]">
            {SHORTCUTS.map((s) => (
              <li
                key={s.key}
                className="flex flex-col items-start justify-between gap-1.5 py-2.5 text-sm sm:flex-row sm:items-center sm:gap-4"
              >
                <span className="font-semibold text-[#4B4B4B] dark:text-[#CBD5E1]">
                  {s.desc}
                </span>
                <kbd className="shrink-0 rounded-lg border-2 border-[#E5E5E5] bg-[#F7F7F7] px-2.5 py-1 font-mono text-xs font-extrabold text-[#3F5783] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#84D8FF]">
                  {s.key}
                </kbd>
              </li>
            ))}
          </ul>
        </section>

        <div>
          <Link
            href="/import"
            onClick={() => playClick()}
            className="tactile-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_3px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_3px_0_#8F460A] sm:w-auto"
          >
            <Upload className="h-4 w-4" strokeWidth={2.5} />
            <span>Go to Import</span>
          </Link>
        </div>
      </div>

      {showPatchNotes && (
        <PatchNotesModal onClose={() => setShowPatchNotes(false)} />
      )}
    </AppShell>
  );
}
