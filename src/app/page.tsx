'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Sparkles, Upload } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { CsvImporter } from '@/components/CsvImporter';
import { DeckCard } from '@/components/DeckCard';
import {
  deleteDeck,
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
  }, []);

  const handleDelete = (id: string, title: string) => {
    playClick();
    if (window.confirm(`Delete "${title}" from your local library?`)) {
      deleteDeck(id);
      refreshData();
    }
  };

  const featuredDecks = decks.slice(0, 4);

  return (
    <AppShell
      stats={stats}
      recentAttempts={attempts}
      onOpenImporter={() => setShowImporter(true)}
    >
      <div className="space-y-8">
        {/* Welcome Hero Banner */}
        <section className="tactile-card flex flex-col items-center justify-between gap-5 bg-[#E8EDF5]/45 p-5 dark:bg-[#1C2C33] sm:flex-row sm:p-6">
          <div className="flex min-w-0 flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <img
              src="/images/penguin-waving.png"
              alt="Penguino waving"
              className="h-20 w-20 shrink-0 object-contain sm:h-24 sm:w-24"
            />
            <div className="min-w-0">
              <h1 className="break-words font-display text-2xl font-bold text-[#3F5783] dark:text-[#84D8FF] sm:text-3xl">
                Ready to study?
              </h1>
              <p className="mt-1 max-w-md break-words text-sm font-semibold text-[#777777] dark:text-[#9BB0BC] sm:text-base">
                Generate a quiz with AI, import your CSV, and build your best answer streak with Penguino.
              </p>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto sm:flex-row">
            <Link
              href="/import"
              onClick={() => playClick()}
              className="tactile-btn flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_4px_0_#8F460A]"
            >
              <Upload className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>Import CSV</span>
            </Link>
            <Link
              href="/prompt"
              onClick={() => playClick()}
              className="tactile-btn flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#2C3E60] bg-[#3F5783] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#2C3E60] dark:border-[#22314D] dark:bg-[#31456B] dark:shadow-[0_4px_0_#22314D]"
            >
              <Sparkles className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>AI Prompt</span>
            </Link>
          </div>
        </section>

        {/* Quick-Start Decks */}
        <section>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
              Quick Start ({decks.length})
            </h2>
            <Link
              href="/library"
              onClick={() => playClick()}
              className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-[0.05em] text-[#1899D6] hover:underline dark:text-[#84D8FF]"
            >
              <span>View Library</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
            </Link>
          </div>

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
              <BookOpen className="mb-3 h-10 w-10 text-[#AFAFAF]" strokeWidth={2.2} />
              <h3 className="font-display text-xl font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                No quiz decks yet
              </h3>
              <p className="mt-1 max-w-sm text-sm font-medium text-[#777777] dark:text-[#9BB0BC]">
                Use the AI Prompt Builder or head to Import to add your first study deck.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {featuredDecks.map((deck) => (
                <DeckCard key={deck.id} deck={deck} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </section>
      </div>

      {showImporter && (
        <CsvImporter
          onClose={() => setShowImporter(false)}
          onSaved={() => refreshData()}
        />
      )}
    </AppShell>
  );
}
