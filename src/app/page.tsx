'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Play, Sparkles, Trash2, Upload } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { CsvImporter } from '@/components/CsvImporter';
import {
  deleteDeck,
  ensureStarterDeckSeeded,
  getAttempts,
  getUserStats,
} from '@/lib/storage';
import { playClick } from '@/lib/soundEffects';
import type { QuizAttempt, QuizDeck, UserStats } from '@/types/quiz';

export default function DashboardPage() {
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
            <button
              type="button"
              onClick={() => {
                playClick();
                setShowImporter(true);
              }}
              className="tactile-btn flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_4px_0_#8F460A]"
            >
              <Upload className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>Import CSV</span>
            </button>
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

        {/* Saved Decks Grid */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
              Your Quiz Decks ({decks.length})
            </h2>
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
          ) : decks.length === 0 ? (
            <div className="tactile-card flex flex-col items-center justify-center p-10 text-center">
              <BookOpen className="mb-3 h-10 w-10 text-[#AFAFAF]" strokeWidth={2.2} />
              <h3 className="font-display text-xl font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                No quiz decks yet
              </h3>
              <p className="mt-1 max-w-sm text-sm font-medium text-[#777777] dark:text-[#9BB0BC]">
                Use the AI Prompt Builder to generate a CSV, then click Import CSV to start studying!
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {decks.map((deck) => {
                const mc = deck.questions.filter((q) => q.type === 'multiple_choice').length;
                const id = deck.questions.filter((q) => q.type === 'identification').length;
                const en = deck.questions.filter((q) => q.type === 'enumeration').length;

                return (
                  <div
                    key={deck.id}
                    className="tactile-card flex min-w-0 flex-col justify-between p-5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          {deck.isStarter && (
                            <span className="mb-1.5 inline-block rounded-full bg-[#FFF5CC] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#E5A400] dark:bg-[#2A2218]">
                              Starter Deck
                            </span>
                          )}
                          <h3 className="break-words font-display text-lg font-bold leading-snug text-[#3F5783] dark:text-[#84D8FF]">
                            {deck.title}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDelete(deck.id, deck.title)}
                          aria-label={`Delete ${deck.title}`}
                          className="shrink-0 rounded-lg p-1.5 text-[#AFAFAF] transition-colors hover:bg-[#FFDFE0] hover:text-[#EA2B2B] dark:hover:bg-[#3B191B]"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={2.5} />
                        </button>
                      </div>

                      {deck.description && (
                        <p className="mt-1 line-clamp-2 break-words text-xs font-medium text-[#777777] dark:text-[#9BB0BC]">
                          {deck.description}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-extrabold uppercase">
                        <span className="rounded-full bg-[#F7F7F7] px-2.5 py-0.5 text-[#4B4B4B] dark:bg-[#1C2C33] dark:text-[#CBD5E1]">
                          {deck.questions.length} Qs
                        </span>
                        {mc > 0 && (
                          <span className="rounded-full bg-[#DDF4FF] px-2.5 py-0.5 text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]">
                            {mc} MC
                          </span>
                        )}
                        {id > 0 && (
                          <span className="rounded-full bg-[#FFF5CC] px-2.5 py-0.5 text-[#E5A400] dark:bg-[#2A2218] dark:text-[#FFC800]">
                            {id} ID
                          </span>
                        )}
                        {en > 0 && (
                          <span className="rounded-full bg-[#F3E5FF] px-2.5 py-0.5 text-[#A559D9] dark:bg-[#281A36] dark:text-[#CE82FF]">
                            {en} Enum
                          </span>
                        )}
                        {deck.bestScore !== undefined && (
                          <span className="rounded-full bg-[#D7FFB8] px-2.5 py-0.5 text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]">
                            Best: {deck.bestScore}%
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-5">
                      <Link
                        href={`/quiz/${deck.id}`}
                        onClick={() => playClick()}
                        className="tactile-btn flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#58A700] bg-[#58CC02] py-2.5 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_4px_0_#255C12]"
                      >
                        <Play className="h-4 w-4 fill-white" />
                        <span>Play Quiz</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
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
