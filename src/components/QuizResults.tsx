'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import { CheckCircle2, Flame, Home, RotateCcw, Trophy, XCircle, Zap } from 'lucide-react';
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
        className={`animate-pop mb-6 rounded-[20px] border-2 p-6 text-center shadow-[0_4px_0_#E5E5E5] ${
          attempt.passed
            ? 'border-[#58CC02] bg-[#D7FFB8]/45'
            : 'border-[#FF4B4B] bg-[#FFDFE0]/45'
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
            attempt.passed ? 'text-[#58A700]' : 'text-[#EA2B2B]'
          }`}
        >
          {attempt.passed ? 'Lesson Complete!' : 'Keep Practicing!'}
        </h1>
        <p className="mt-1 text-sm font-semibold text-[#4B4B4B]">
          {attempt.deckTitle}
        </p>

        {/* Stat Pills */}
        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-3">
            <div className="flex items-center justify-center gap-1 text-xs font-extrabold uppercase text-[#777777]">
              <Trophy className="h-4 w-4 text-[#58CC02]" />
              <span>Score</span>
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-[#4B4B4B]">
              {attempt.scorePercent}%
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-3">
            <div className="flex items-center justify-center gap-1 text-xs font-extrabold uppercase text-[#777777]">
              <Zap className="h-4 w-4 fill-[#FFC800] text-[#E5A400]" />
              <span>XP Earned</span>
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-[#E5A400]">
              +{attempt.xpEarned}
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-3">
            <div className="flex items-center justify-center gap-1 text-xs font-extrabold uppercase text-[#777777]">
              <Flame className="h-4 w-4 fill-[#FF9600] text-[#E07B00]" />
              <span>Best Streak</span>
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-[#E07B00]">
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
              <RotateCcw className="h-4 w-4" strokeWidth={2.5} />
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
            <RotateCcw className="h-4 w-4" strokeWidth={2.5} />
            <span>Play Again</span>
          </button>

          <Link
            href="/"
            onClick={() => playClick()}
            className="tactile-btn flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-[#4B4B4B] shadow-[0_4px_0_#E5E5E5] hover:bg-[#F7F7F7]"
          >
            <Home className="h-4 w-4" strokeWidth={2.5} />
            <span>Dashboard</span>
          </Link>
        </div>
      </div>

      {/* Question-by-Question Review */}
      <div className="space-y-3">
        <h2 className="font-display text-xl font-bold text-[#3F5783]">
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
                  ? 'border-[#58CC02] bg-[#D7FFB8]/30'
                  : isPartial
                  ? 'border-[#FFC800] bg-[#FFF5CC]/45'
                  : 'border-[#FF4B4B] bg-[#FFDFE0]/35'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-base font-bold text-[#4B4B4B]">
                  <span className="mr-2 text-xs font-extrabold uppercase text-[#777777]">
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
                <p className="font-semibold text-[#4B4B4B]">
                  <span className="text-[#777777]">Your answer: </span>
                  <span
                    className={
                      res.isCorrect ? 'font-bold text-[#58A700]' : 'font-bold text-[#EA2B2B]'
                    }
                  >
                    {formattedUser}
                  </span>
                </p>
                {!res.isCorrect && (
                  <p className="font-semibold text-[#4B4B4B]">
                    <span className="text-[#777777]">Correct answer: </span>
                    <span className="font-bold text-[#58A700]">{res.correctAnswer}</span>
                  </p>
                )}
                {res.explanation && (
                  <p className="pt-1 text-xs font-medium text-[#777777]">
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
