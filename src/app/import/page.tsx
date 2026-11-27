'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { CsvImporter } from '@/components/CsvImporter';
import { getAttempts, getUserStats } from '@/lib/storage';
import { playClick } from '@/lib/soundEffects';
import type { QuizAttempt, UserStats } from '@/types/quiz';

export default function ImportPage() {
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [stats, setStats] = useState<UserStats>({
    bestStreak: 0,
    quizzesCompleted: 0,
  });

  const refreshStats = () => {
    setAttempts(getAttempts());
    setStats(getUserStats());
  };

  useEffect(() => {
    refreshStats();
  }, []);

  return (
    <AppShell stats={stats} recentAttempts={attempts}>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#3F5783] dark:text-[#84D8FF] sm:text-3xl">
              Import Deck
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Upload a CSV file or paste your generated quiz table to add it to your library.
            </p>
          </div>
          <Link
            href="/prompt"
            onClick={() => playClick()}
            className="tactile-btn inline-flex items-center justify-center gap-2 self-start rounded-xl border-2 border-[#2C3E60] bg-[#3F5783] px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_3px_0_#2C3E60] dark:border-[#22314D] dark:bg-[#31456B] dark:shadow-[0_3px_0_#22314D]"
          >
            <Sparkles className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>AI Prompt Builder</span>
          </Link>
        </div>

        <CsvImporter inline onSaved={() => refreshStats()} />
      </div>
    </AppShell>
  );
}
