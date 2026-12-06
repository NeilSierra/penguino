'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  RotateCw,
  Shuffle,
  X,
} from 'lucide-react';
import { playClick } from '@/lib/soundEffects';
import type { Question, QuizDeck } from '@/types/quiz';

interface FlashcardReviewerProps {
  deck: QuizDeck;
  onExit: () => void;
  onStartQuiz: () => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function FlashcardReviewer({
  deck,
  onExit,
  onStartQuiz,
}: FlashcardReviewerProps) {
  const [cards, setCards] = useState<Question[]>(deck.questions);
  const [shuffled, setShuffled] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const current = cards[index];
  const progressPercent =
    cards.length > 0 ? Math.round(((index + 1) / cards.length) * 100) : 0;

  const goPrev = useCallback(() => {
    if (index <= 0) return;
    playClick();
    setFlipped(false);
    setIndex((i) => i - 1);
  }, [index]);

  const goNext = useCallback(() => {
    if (index >= cards.length - 1) return;
    playClick();
    setFlipped(false);
    setIndex((i) => i + 1);
  }, [cards.length, index]);

  const toggleFlip = useCallback(() => {
    playClick();
    setFlipped((f) => !f);
  }, []);

  const handleToggleShuffle = () => {
    playClick();
    setFlipped(false);
    setIndex(0);
    if (!shuffled) {
      setCards(shuffleArray(deck.questions));
      setShuffled(true);
    } else {
      setCards(deck.questions);
      setShuffled(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        toggleFlip();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev, onExit, toggleFlip]);

  if (!current) return null;

  const answerItems = current.answer
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  const typeLabel =
    current.type === 'multiple_choice'
      ? 'Multiple Choice'
      : current.type === 'true_false'
      ? 'True / False'
      : current.type === 'modified_true_false'
      ? 'Modified True / False'
      : current.type === 'identification'
      ? 'Identification'
      : 'Enumeration';

  const renderQuestionFront = (text: string) => {
    if (current.type !== 'modified_true_false') return text;
    return text.split(/(__[^_]+__)/g).map((part, idx) =>
      part.startsWith('__') && part.endsWith('__') ? (
        <span
          key={idx}
          className="underline decoration-[#1CB0F6] decoration-2 underline-offset-4"
        >
          {part.slice(2, -2)}
        </span>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  const renderBackAnswer = () => {
    if (current.type === 'true_false') {
      const val = answerItems[0] ?? current.answer;
      const isFalse = val.toLowerCase() === 'false';
      return (
        <p
          className={`break-words font-display text-xl font-bold leading-snug sm:text-2xl ${
            isFalse
              ? 'text-[#D92626] dark:text-[#FF7A7A]'
              : 'text-[#58A700] dark:text-[#89E219]'
          }`}
        >
          {isFalse ? 'False' : 'True'}
        </p>
      );
    }

    if (current.type === 'modified_true_false') {
      const isFalse = answerItems[0]?.toLowerCase() === 'false';
      const replacement = answerItems[1];
      return (
        <div className="space-y-1.5">
          <p
            className={`break-words font-display text-xl font-bold leading-snug sm:text-2xl ${
              isFalse
                ? 'text-[#D92626] dark:text-[#FF7A7A]'
                : 'text-[#58A700] dark:text-[#89E219]'
            }`}
          >
            {isFalse ? 'False' : 'True'}
          </p>
          {isFalse && replacement && (
            <p className="break-words text-base font-extrabold text-[#58A700] dark:text-[#89E219] sm:text-lg">
              Correction: {replacement}
            </p>
          )}
        </div>
      );
    }

    if (current.type === 'enumeration' && answerItems.length > 0) {
      return (
        <ul className="space-y-1.5">
          {answerItems.map((item, i) => (
            <li
              key={i}
              className="flex items-start gap-2 font-display text-lg font-bold text-[#58A700] dark:text-[#89E219] sm:text-xl"
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D7FFB8] text-xs font-extrabold text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]">
                {i + 1}
              </span>
              <span className="break-words">{item}</span>
            </li>
          ))}
        </ul>
      );
    }

    return (
      <p className="break-words font-display text-xl font-bold leading-snug text-[#58A700] dark:text-[#89E219] sm:text-2xl">
        {answerItems.join(' / ')}
      </p>
    );
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--duo-snow)]">
      {/* Top HUD */}
      <div className="mx-auto w-full max-w-[680px] px-4 pt-5">
        <div className="flex items-center gap-2.5 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              playClick();
              onExit();
            }}
            aria-label="Exit flashcard review"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] text-[#777777] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:text-[#9BB0BC] dark:hover:bg-[#1C2C33] sm:h-10 sm:w-10"
          >
            <X className="h-5 w-5" strokeWidth={2.5} />
          </button>

          <div className="relative h-4 min-w-0 flex-1 overflow-hidden rounded-full bg-[#E5E5E5] dark:bg-[#2B3F49]">
            <div
              className="relative h-full rounded-full bg-[#1CB0F6] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute left-1.5 right-1.5 top-1 h-1 rounded-full bg-white/30" />
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleShuffle}
            aria-pressed={shuffled}
            title={shuffled ? 'Shuffled order (click to reset)' : 'Shuffle cards'}
            className={`flex h-11 shrink-0 items-center gap-1.5 rounded-xl border-2 px-3 text-xs font-extrabold uppercase sm:h-10 ${
              shuffled
                ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]'
                : 'border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC]'
            }`}
          >
            <Shuffle className="h-4 w-4" strokeWidth={2.5} />
            <span className="hidden sm:inline">Shuffle</span>
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 text-xs font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
          <span className="truncate">{deck.title}</span>
          <span className="shrink-0">
            Card {index + 1} of {cards.length}
          </span>
        </div>
      </div>

      {/* Flashcard Stage */}
      <main className="mx-auto my-auto w-full max-w-[680px] px-4 py-6">
        <button
          type="button"
          onClick={toggleFlip}
          aria-label={flipped ? 'Show question front' : 'Reveal answer back'}
          className={`tactile-card flex min-h-[260px] w-full cursor-pointer flex-col justify-between p-6 text-left transition-colors sm:min-h-[300px] sm:p-8 ${
            flipped
              ? 'border-[#84D8FF] bg-[#DDF4FF]/35 dark:border-[#1CB0F6] dark:bg-[#163447]/60'
              : 'hover:border-[#84D8FF] dark:hover:border-[#1CB0F6]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-[0.04em] ${
                flipped
                  ? 'bg-[#D7FFB8] text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]'
                  : 'bg-[#E8EDF5] text-[#3F5783] dark:bg-[#1E2E3B] dark:text-[#84D8FF]'
              }`}
            >
              {flipped ? 'Answer' : typeLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase text-[#777777] dark:text-[#9BB0BC]">
              <RotateCw className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span>{flipped ? 'Front' : 'Flip'}</span>
            </span>
          </div>

          <div className="my-auto max-h-[340px] w-full overflow-y-auto py-4">
            {!flipped ? (
              <h2 className="break-words font-display text-xl font-bold leading-snug text-[#4B4B4B] dark:text-[#F1F5F9] sm:text-2xl">
                {renderQuestionFront(current.question)}
              </h2>
            ) : (
              <div className="space-y-4">
                {renderBackAnswer()}

                {current.explanation && (
                  <p className="break-words border-t-2 border-[#E5E5E5] pt-3 text-sm font-semibold text-[#4B4B4B] dark:border-[#2B3F49] dark:text-[#CBD5E1]">
                    {current.explanation}
                  </p>
                )}
              </div>
            )}
          </div>

          <p className="text-center text-[11px] font-bold uppercase tracking-[0.04em] text-[#AFAFAF] dark:text-[#637985]">
            Tap card or press Space / Enter to flip
          </p>
        </button>
      </main>

      {/* Bottom Controls */}
      <div className="border-t-2 border-[#E5E5E5] bg-white px-4 py-4 dark:border-[#2B3F49] dark:bg-[#131F24]">
        <div className="mx-auto flex max-w-[680px] items-center justify-between gap-2.5">
          <button
            type="button"
            disabled={index === 0}
            onClick={goPrev}
            className="tactile-btn flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49]"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Prev</span>
          </button>

          <button
            type="button"
            onClick={toggleFlip}
            className="tactile-btn flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#1CB0F6] bg-[#DDF4FF] px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#1899D6] shadow-[0_3px_0_#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF] sm:flex-none sm:px-6"
          >
            <RotateCw className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Flip</span>
          </button>

          {index < cards.length - 1 ? (
            <button
              type="button"
              onClick={goNext}
              className="tactile-btn flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 border-[#2C3E60] bg-[#3F5783] px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] text-white shadow-[0_3px_0_#2C3E60] dark:border-[#22314D] dark:bg-[#31456B] dark:shadow-[0_3px_0_#22314D]"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                playClick();
                onStartQuiz();
              }}
              className="tactile-btn flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#58A700] bg-[#58CC02] px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] text-white shadow-[0_3px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_3px_0_#255C12]"
            >
              <Play className="h-4 w-4 shrink-0 fill-white" />
              <span>Quiz</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
