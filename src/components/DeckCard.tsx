'use client';

import React from 'react';
import Link from 'next/link';
import { Play, Trash2 } from 'lucide-react';
import { playClick } from '@/lib/soundEffects';
import type { QuizDeck } from '@/types/quiz';

interface DeckCardProps {
  deck: QuizDeck;
  onDelete: (id: string, title: string) => void;
}

export function DeckCard({ deck, onDelete }: DeckCardProps) {
  const mc = deck.questions.filter((q) => q.type === 'multiple_choice').length;
  const id = deck.questions.filter((q) => q.type === 'identification').length;
  const en = deck.questions.filter((q) => q.type === 'enumeration').length;

  return (
    <div className="tactile-card flex min-w-0 flex-col justify-between p-5">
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
            onClick={() => onDelete(deck.id, deck.title)}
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
}
