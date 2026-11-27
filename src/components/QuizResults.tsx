'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import { CheckCircle2, Flame, Home, RotateCcw, Trophy, XCircle } from 'lucide-react';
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
  const wrongCount = attempt.results.filter((r) => r.score < 1).length;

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
              {attempt.earnedPoints}/{attempt.totalPoints}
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
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {wrongCount > 0 && (
            <button
              type="button"
              onClick={() => {
                playClick();
                onRetryWrong();
              }}
              className="tactile-btn flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#D9730D]"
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
            className="tactile-btn flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#2C3E60] bg-[#3F5783] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#2C3E60]"
          >
            <RotateCcw className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Play Again</span>
          </button>

          <Link
            href="/"
            onClick={() => playClick()}
            className="tactile-btn flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-[#4B4B4B] shadow-[0_4px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_4px_0_#2B3F49] dark:hover:bg-[#243740]"
          >
            <Home className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Dashboard</span>
          </Link>
        </div>
      </div>

      {/* Question-by-Question Review */}
      <div className="space-y-3">
        <h2 className="font-display text-xl font-bold text-[#3F5783] dark:text-[#84D8FF]">
          Question Breakdown
        </h2>
        {attempt.results.map((res, idx) => {
          const formattedUser = Array.isArray(res.userAnswer)
            ? res.userAnswer.filter(Boolean).join(' | ') || '(No answer)'
            : res.userAnswer || '(No answer)';

          const isPartial = !res.isCorrect && res.score > 0;

          return (
            <div
              key={`${res.questionId}-${idx}`}
              className={`rounded-2xl border-2 p-4 ${
                res.isCorrect
                  ? 'border-[#58CC02] bg-[#D7FFB8]/30 dark:bg-[#1A2F12]/50'
                  : isPartial
                  ? 'border-[#FFC800] bg-[#FFF5CC]/45 dark:bg-[#332A10]/50'
                  : 'border-[#FF4B4B] bg-[#FFDFE0]/35 dark:bg-[#331618]/50'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 flex-1 break-words text-base font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                  <span className="mr-2 text-xs font-extrabold uppercase text-[#777777] dark:text-[#9BB0BC]">
                    #{idx + 1}
                  </span>
                  {res.prompt}
                </p>
                {res.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#58CC02]" strokeWidth={2.5} />
                ) : (
                  <XCircle
                    className={`h-5 w-5 shrink-0 ${
                      isPartial ? 'text-[#E5A400]' : 'text-[#FF4B4B]'
                    }`}
                    strokeWidth={2.5}
                  />
                )}
              </div>

              <div className="mt-2.5 space-y-1 text-sm">
                <p className="break-words font-semibold text-[#4B4B4B] dark:text-[#CBD5E1]">
                  <span className="text-[#777777] dark:text-[#9BB0BC]">Your answer: </span>
                  <span
                    className={
                      res.isCorrect
                        ? 'font-bold text-[#58A700] dark:text-[#89E219]'
                        : 'font-bold text-[#EA2B2B] dark:text-[#FF7A7A]'
                    }
                  >
                    {formattedUser}
                  </span>
                </p>
                {!res.isCorrect && (
                  <p className="break-words font-semibold text-[#4B4B4B] dark:text-[#CBD5E1]">
                    <span className="text-[#777777] dark:text-[#9BB0BC]">Correct answer: </span>
                    <span className="font-bold text-[#58A700] dark:text-[#89E219]">
                      {res.correctAnswer}
                    </span>
                  </p>
                )}
                {res.explanation && (
                  <p className="break-words pt-1 text-xs font-medium text-[#777777] dark:text-[#9BB0BC]">
                    {res.explanation}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
