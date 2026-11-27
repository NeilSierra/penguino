'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Search, Upload } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { DeckCard } from '@/components/DeckCard';
import {
  deleteDeck,
  ensureStarterDeckSeeded,
  getAttempts,
  getUserStats,
} from '@/lib/storage';
import { playClick } from '@/lib/soundEffects';
import type { QuizAttempt, QuizDeck, UserStats } from '@/types/quiz';

export default function LibraryPage() {
  const [decks, setDecks] = useState<QuizDeck[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [stats, setStats] = useState<UserStats>({
    bestStreak: 0,
    quizzesCompleted: 0,
  });
  const [query, setQuery] = useState('');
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

  const filteredDecks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return decks;
    return decks.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        (d.description?.toLowerCase().includes(q) ?? false)
    );
  }, [decks, query]);

  return (
    <AppShell stats={stats} recentAttempts={attempts}>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#3F5783] dark:text-[#84D8FF] sm:text-3xl">
              Library ({decks.length})
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#777777] dark:text-[#9BB0BC]">
              All of your saved study decks stored locally in your browser.
            </p>
          </div>
          <Link
            href="/import"
            onClick={() => playClick()}
            className="tactile-btn inline-flex items-center justify-center gap-2 self-start rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_3px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_3px_0_#8F460A]"
          >
            <Upload className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Import CSV</span>
          </Link>
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#AFAFAF] dark:text-[#637985]"
            strokeWidth={2.5}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search decks by title or description..."
            className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-[#4B4B4B] placeholder-[#AFAFAF] outline-none transition-colors focus:border-[#1CB0F6] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:placeholder-[#637985]"
          />
        </div>

        {!loaded ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-44 animate-pulse rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33]"
              />
            ))}
          </div>
        ) : filteredDecks.length === 0 ? (
          <div className="tactile-card flex flex-col items-center justify-center p-10 text-center">
            <BookOpen className="mb-3 h-10 w-10 text-[#AFAFAF]" strokeWidth={2.2} />
            <h2 className="font-display text-xl font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
              {decks.length === 0 ? 'No quiz decks yet' : 'No matching decks'}
            </h2>
            <p className="mt-1 max-w-sm text-sm font-medium text-[#777777] dark:text-[#9BB0BC]">
              {decks.length === 0
                ? 'Import a CSV file to start building your study library.'
                : 'Try a different search term or clear your filter.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {filteredDecks.map((deck) => (
              <DeckCard key={deck.id} deck={deck} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
