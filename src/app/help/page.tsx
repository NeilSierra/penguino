'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, FileSpreadsheet, Play, Sparkles, Upload } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PatchNotesModal } from '@/components/PatchNotesModal';
import { playClick } from '@/lib/soundEffects';
import { getAttempts, getUserStats } from '@/lib/storage';
import { APP_VERSION } from '@/lib/version';
import type { QuizAttempt, UserStats } from '@/types/quiz';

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
            <h1 className="font-display text-2xl font-bold text-[#3F5783] dark:text-[#84D8FF] sm:text-3xl">
              Help &amp; Guide
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Everything you need to create, import, and study quizzes in Penguino.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              setShowPatchNotes(true);
            }}
            className="tactile-btn self-start rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.05em] text-[#3F5783] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#84D8FF] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]"
          >
            Patch Notes ({APP_VERSION})
          </button>
        </div>

        {/* 3-Step Workflow */}
        <section className="tactile-card space-y-4 p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
            How Penguino Works
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 dark:border-[#2B3F49] dark:bg-[#1C2C33]">
              <Sparkles className="mb-2 h-5 w-5 text-[#1899D6] dark:text-[#84D8FF]" strokeWidth={2.5} />
              <h3 className="text-sm font-extrabold text-[#4B4B4B] dark:text-[#F1F5F9]">
                1. Generate CSV
              </h3>
              <p className="mt-1 text-xs font-medium text-[#777777] dark:text-[#9BB0BC]">
                Use the AI Prompt Builder to turn your notes into a 7-column CSV with any AI chatbot.
              </p>
            </div>

            <div className="rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 dark:border-[#2B3F49] dark:bg-[#1C2C33]">
              <Upload className="mb-2 h-5 w-5 text-[#E07B00] dark:text-[#FF9428]" strokeWidth={2.5} />
              <h3 className="text-sm font-extrabold text-[#4B4B4B] dark:text-[#F1F5F9]">
                2. Import Deck
              </h3>
              <p className="mt-1 text-xs font-medium text-[#777777] dark:text-[#9BB0BC]">
                Upload the `.csv` file or paste it directly on the Import page. Decks are saved locally.
              </p>
            </div>

            <div className="rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 dark:border-[#2B3F49] dark:bg-[#1C2C33]">
              <Play className="mb-2 h-5 w-5 text-[#58A700] dark:text-[#89E219]" strokeWidth={2.5} />
              <h3 className="text-sm font-extrabold text-[#4B4B4B] dark:text-[#F1F5F9]">
                3. Study &amp; Review
              </h3>
              <p className="mt-1 text-xs font-medium text-[#777777] dark:text-[#9BB0BC]">
                Pick Practice or Exam mode, toggle 3-Lives or Shuffle, and inspect missed questions after.
              </p>
            </div>
          </div>
        </section>

        {/* CSV Format */}
        <section className="tactile-card space-y-3 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-[#3F5783] dark:text-[#84D8FF]" strokeWidth={2.5} />
            <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
              Supported Question Types &amp; CSV Columns
            </h2>
          </div>
          <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
            Columns: <code className="rounded bg-[#F7F7F7] px-1.5 py-0.5 dark:bg-[#1C2C33]">type,question,answer,distractor_1,distractor_2,distractor_3,explanation</code>
          </p>
          <ul className="space-y-2 text-sm font-semibold text-[#4B4B4B] dark:text-[#CBD5E1]">
            <li>
              <span className="mr-2 rounded-full bg-[#DDF4FF] px-2.5 py-0.5 text-xs font-extrabold uppercase text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]">
                multiple_choice
              </span>
              Uses <code className="text-xs">answer</code> plus up to 3 distractors.
            </li>
            <li>
              <span className="mr-2 rounded-full bg-[#FFF5CC] px-2.5 py-0.5 text-xs font-extrabold uppercase text-[#E5A400] dark:bg-[#2A2218] dark:text-[#FFC800]">
                identification
              </span>
              Free-text answer with typo-tolerant grading.
            </li>
            <li>
              <span className="mr-2 rounded-full bg-[#F3E5FF] px-2.5 py-0.5 text-xs font-extrabold uppercase text-[#A559D9] dark:bg-[#281A36] dark:text-[#CE82FF]">
                enumeration
              </span>
              Separate multiple required items in <code className="text-xs">answer</code> using <code className="text-xs">|</code> (e.g. <code className="text-xs">Red | Green | Blue</code>).
            </li>
          </ul>
        </section>

        {/* Quick Links */}
        <div className="flex flex-wrap gap-3">
          <Link
            href="/prompt"
            onClick={() => playClick()}
            className="tactile-btn inline-flex items-center gap-2 rounded-xl border-2 border-[#2C3E60] bg-[#3F5783] px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_3px_0_#2C3E60] dark:border-[#22314D] dark:bg-[#31456B] dark:shadow-[0_3px_0_#22314D]"
          >
            <Sparkles className="h-4 w-4" strokeWidth={2.5} />
            <span>Open AI Prompt Builder</span>
          </Link>
          <Link
            href="/library"
            onClick={() => playClick()}
            className="tactile-btn inline-flex items-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.05em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]"
          >
            <BookOpen className="h-4 w-4" strokeWidth={2.5} />
            <span>Browse Library</span>
          </Link>
        </div>
      </div>

      {showPatchNotes && (
        <PatchNotesModal onClose={() => setShowPatchNotes(false)} />
      )}
    </AppShell>
  );
}
