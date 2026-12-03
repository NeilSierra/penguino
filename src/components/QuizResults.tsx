'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Home,
  MinusCircle,
  RotateCcw,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import type { QuizAttempt } from '@/types/quiz';
import { playClick, playFail, playPass } from '@/lib/soundEffects';

interface QuizResultsProps {
  attempt: QuizAttempt;
  onRetryWrong: () => void;
  onPlayAgain: () => void;
}

export function QuizResults({
  attempt,
  onRetryWrong,
  onPlayAgain,
}: QuizResultsProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const wrongCount = attempt.results.filter((r) => r.score < 1).length;
  const selectedResult = selectedIdx !== null ? attempt.results[selectedIdx] ?? null : null;

  useEffect(() => {
    if (attempt.passed) {
      playPass();
      void confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#FFC800', '#58CC02', '#1CB0F6', '#FF9428'],
      });
    } else {
      playFail();
    }
  }, [attempt.passed]);

  return (
    <div className="mx-auto max-w-[680px] px-4 py-8">
      {/* Hero Summary Card */}
      <div
        className={`animate-pop mb-6 rounded-[20px] border-2 p-6 text-center shadow-[0_4px_0_#E5E5E5] dark:shadow-[0_4px_0_#2B3F49] ${
          attempt.passed
            ? 'border-[#58CC02] bg-[#D7FFB8]/45 dark:bg-[#1A2F12]/70'
            : 'border-[#FF4B4B] bg-[#FFDFE0]/45 dark:bg-[#331618]/70'
        }`}
      >
        <img
          src={
            attempt.passed
              ? '/images/penguin-jumping.png'
              : '/images/penguin-sad.png'
          }
          alt={attempt.passed ? 'Penguino celebrating' : 'Penguino encouraging'}
          className="mx-auto mb-3 h-28 w-28 object-contain"
        />

        <h1
          className={`font-display text-3xl font-bold ${
            attempt.passed
              ? 'text-[#58A700] dark:text-[#89E219]'
              : 'text-[#EA2B2B] dark:text-[#FF7A7A]'
          }`}
        >
          {attempt.passed ? 'Lesson Complete!' : 'Keep Practicing!'}
        </h1>
        <p className="mt-1 text-sm font-semibold text-[#4B4B4B] dark:text-[#CBD5E1]">
          {attempt.deckTitle}
        </p>

        {/* Stat Pills */}
        <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          <div className="min-w-0 rounded-2xl border-2 border-[#E5E5E5] bg-white p-2.5 dark:border-[#2B3F49] dark:bg-[#1C2C33] sm:p-3">
            <div className="flex items-center justify-center gap-1 text-[10px] font-extrabold uppercase text-[#777777] dark:text-[#9BB0BC] sm:text-xs">
              <Trophy className="h-3.5 w-3.5 shrink-0 text-[#58CC02] sm:h-4 sm:w-4" />
              <span className="truncate">Score</span>
            </div>
            <div className="mt-1 font-display text-xl font-bold text-[#4B4B4B] dark:text-[#F1F5F9] sm:text-2xl">
              {attempt.scorePercent}%
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border-2 border-[#E5E5E5] bg-white p-2.5 dark:border-[#2B3F49] dark:bg-[#1C2C33] sm:p-3">
            <div className="flex items-center justify-center gap-1 text-[10px] font-extrabold uppercase text-[#777777] dark:text-[#9BB0BC] sm:text-xs">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1CB0F6] sm:h-4 sm:w-4" />
              <span className="truncate">Correct</span>
            </div>
            <div className="mt-1 font-display text-xl font-bold text-[#1899D6] dark:text-[#84D8FF] sm:text-2xl">
              {Number(attempt.earnedPoints.toFixed(2))}/{attempt.totalPoints}
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border-2 border-[#E5E5E5] bg-white p-2.5 dark:border-[#2B3F49] dark:bg-[#1C2C33] sm:p-3">
            <div className="flex items-center justify-center gap-1 text-[10px] font-extrabold uppercase text-[#777777] dark:text-[#9BB0BC] sm:text-xs">
              <Flame className="h-3.5 w-3.5 shrink-0 fill-[#FF9600] text-[#E07B00] sm:h-4 sm:w-4" />
              <span className="truncate">Best Streak</span>
            </div>
            <div className="mt-1 font-display text-xl font-bold text-[#E07B00] dark:text-[#FF9600] sm:text-2xl">
              {attempt.maxStreak}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div
          className={`mt-6 grid grid-cols-1 gap-2.5 ${
            wrongCount > 0 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
          }`}
        >
          {wrongCount > 0 && (
            <button
              type="button"
              onClick={() => {
                playClick();
                onRetryWrong();
              }}
              className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-3 py-3 text-xs font-extrabold uppercase tracking-[0.04em] text-white shadow-[0_4px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_4px_0_#8F460A]"
            >
              <RotateCcw className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>Retry Wrong ({wrongCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              playClick();
              onPlayAgain();
            }}
            className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#2C3E60] bg-[#3F5783] px-3 py-3 text-xs font-extrabold uppercase tracking-[0.04em] text-white shadow-[0_4px_0_#2C3E60] dark:border-[#22314D] dark:bg-[#31456B] dark:shadow-[0_4px_0_#22314D]"
          >
            <RotateCcw className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Play Again</span>
          </button>

          <Link
            href="/"
            onClick={() => playClick()}
            className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-3 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] shadow-[0_4px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_4px_0_#2B3F49] dark:hover:bg-[#243740]"
          >
            <Home className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Home</span>
          </Link>
        </div>
      </div>

      {/* Question-by-Question Review (Grid + Detail Viewer) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#3F5783] dark:text-[#84D8FF]">
            Question Breakdown
          </h2>
          <div className="flex items-center gap-3 text-xs font-bold text-[#777777] dark:text-[#9BB0BC]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#58CC02] dark:bg-[#36821B]" />
              Correct
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FFC800]" />
              Partial
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF4B4B]" />
              Wrong
            </span>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
          {attempt.results.map((res, idx) => {
            const isPartial = !res.isCorrect && res.score > 0;
            const isSelected = selectedIdx === idx;

            return (
              <button
                key={`${res.questionId}-${idx}`}
                type="button"
                onClick={() => {
                  playClick();
                  setSelectedIdx(isSelected ? null : idx);
                }}
                aria-label={`View question ${idx + 1}`}
                aria-pressed={isSelected}
                className={`tactile-btn flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl border-2 px-2 py-2.5 text-xs font-extrabold transition-all ${
                  res.isCorrect
                    ? 'border-[#58CC02] bg-[#D7FFB8]/50 text-[#58A700] shadow-[0_3px_0_#58CC02] dark:border-[#36821B] dark:bg-[#1A2F12]/80 dark:text-[#89E219] dark:shadow-[0_3px_0_#255C12]'
                    : isPartial
                    ? 'border-[#FFC800] bg-[#FFF5CC]/60 text-[#B88200] shadow-[0_3px_0_#E5A400] dark:border-[#A67C00] dark:bg-[#332A10]/70 dark:text-[#FFC800] dark:shadow-[0_3px_0_#6B5000]'
                    : 'border-[#FF4B4B] bg-[#FFDFE0]/60 text-[#EA2B2B] shadow-[0_3px_0_#EA2B2B] dark:border-[#9E2A2B] dark:bg-[#331618]/80 dark:text-[#FF7A7A] dark:shadow-[0_3px_0_#691B1C]'
                } ${
                  isSelected
                    ? 'ring-2 ring-[#1CB0F6] ring-offset-2 dark:ring-offset-[#131F24]'
                    : 'opacity-90 hover:opacity-100'
                }`}
              >
                <span className="text-[11px] leading-none">#{idx + 1}</span>
                {res.isCorrect ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                ) : isPartial ? (
                  <MinusCircle className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                )}
              </button>
            );
          })}
        </div>

        {selectedResult && selectedIdx !== null ? (
          (() => {
            const formattedUser = Array.isArray(selectedResult.userAnswer)
              ? selectedResult.userAnswer.filter(Boolean).join(' | ') || '(No answer)'
              : selectedResult.userAnswer || '(No answer)';
            const isPartial = !selectedResult.isCorrect && selectedResult.score > 0;

            return (
              <div
                key={`detail-${selectedResult.questionId}-${selectedIdx}`}
                className={`animate-pop rounded-2xl border-2 p-4 sm:p-5 ${
                  selectedResult.isCorrect
                    ? 'border-[#58CC02] bg-[#D7FFB8]/30 dark:border-[#36821B] dark:bg-[#1A2F12]/50'
                    : isPartial
                    ? 'border-[#FFC800] bg-[#FFF5CC]/45 dark:border-[#A67C00] dark:bg-[#332A10]/50'
                    : 'border-[#FF4B4B] bg-[#FFDFE0]/35 dark:border-[#9E2A2B] dark:bg-[#331618]/50'
                }`}
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-extrabold uppercase text-[#3F5783] dark:bg-[#131F24]/80 dark:text-[#84D8FF]">
                      Question #{selectedIdx + 1}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-extrabold uppercase ${
                        selectedResult.isCorrect
                          ? 'text-[#58A700] dark:text-[#89E219]'
                          : isPartial
                          ? 'text-[#B88200] dark:text-[#FFC800]'
                          : 'text-[#EA2B2B] dark:text-[#FF7A7A]'
                      }`}
                    >
                      {selectedResult.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" strokeWidth={2.5} />
                          Correct
                        </>
                      ) : isPartial ? (
                        <>
                          <XCircle className="h-4 w-4" strokeWidth={2.5} />
                          Partial ({Math.round(selectedResult.score * 100)}%)
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4" strokeWidth={2.5} />
                          Incorrect
                        </>
                      )}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={selectedIdx === 0}
                      onClick={() => {
                        playClick();
                        setSelectedIdx(selectedIdx - 1);
                      }}
                      aria-label="Previous question"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E5E5] bg-white text-[#4B4B4B] disabled:opacity-40 dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#CBD5E1] sm:h-9 sm:w-9"
                    >
                      <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
                    </button>
                    <button
                      type="button"
                      disabled={selectedIdx === attempt.results.length - 1}
                      onClick={() => {
                        playClick();
                        setSelectedIdx(selectedIdx + 1);
                      }}
                      aria-label="Next question"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E5E5] bg-white text-[#4B4B4B] disabled:opacity-40 dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#CBD5E1] sm:h-9 sm:w-9"
                    >
                      <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setSelectedIdx(null);
                      }}
                      aria-label="Close question details"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E5E5] bg-white text-[#777777] hover:text-[#4B4B4B] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:hover:text-[#F1F5F9] sm:h-9 sm:w-9"
                    >
                      <X className="h-4 w-4" strokeWidth={2.5} />
                    </button>
                  </div>
                </div>

                <p className="break-words text-base font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                  {selectedResult.prompt}
                </p>

                <div className="mt-3 space-y-1.5 text-sm">
                  <p className="break-words font-semibold text-[#4B4B4B] dark:text-[#CBD5E1]">
                    <span className="text-[#777777] dark:text-[#9BB0BC]">Your answer: </span>
                    <span
                      className={
                        selectedResult.isCorrect
                          ? 'font-bold text-[#58A700] dark:text-[#89E219]'
                          : 'font-bold text-[#EA2B2B] dark:text-[#FF7A7A]'
                      }
                    >
                      {formattedUser}
                    </span>
                  </p>
                  {!selectedResult.isCorrect && (
                    <p className="break-words font-semibold text-[#4B4B4B] dark:text-[#CBD5E1]">
                      <span className="text-[#777777] dark:text-[#9BB0BC]">Correct answer: </span>
                      <span className="font-bold text-[#58A700] dark:text-[#89E219]">
                        {selectedResult.correctAnswer}
                      </span>
                    </p>
                  )}
                  {selectedResult.explanation && (
                    <p className="break-words pt-1 text-xs font-medium text-[#777777] dark:text-[#9BB0BC]">
                      {selectedResult.explanation}
                    </p>
                  )}
                </div>
              </div>
            );
          })()
        ) : (
          <p className="rounded-2xl border-2 border-dashed border-[#E5E5E5] px-4 py-4 text-center text-xs font-bold text-[#777777] dark:border-[#2B3F49] dark:text-[#9BB0BC]">
            Click any question tile above to view the question and your answer.
          </p>
        )}
      </div>
    </div>
  );
}
