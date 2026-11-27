'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Flame, Heart, X, XCircle } from 'lucide-react';
import type {
  QuestionResult,
  QuizAttempt,
  QuizConfig,
  TransformedQuestion,
} from '@/types/quiz';
import {
  gradeEnumeration,
  gradeIdentification,
  gradeMultipleChoice,
} from '@/lib/grading';
import {
  playClick,
  playCorrect,
  playLifeLost,
  playStreak,
  playWrong,
} from '@/lib/soundEffects';
import { MultipleChoiceCard } from './questions/MultipleChoiceCard';
import { IdentificationCard } from './questions/IdentificationCard';
import { EnumerationCard } from './questions/EnumerationCard';

interface QuizRunnerProps {
  deckId: string;
  deckTitle: string;
  questions: TransformedQuestion[];
  config: QuizConfig;
  onExit: () => void;
  onComplete: (attempt: QuizAttempt) => void;
}

export function QuizRunner({
  deckId,
  deckTitle,
  questions,
  config,
  onExit,
  onComplete,
}: QuizRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mcSelection, setMcSelection] = useState('');
  const [idInput, setIdInput] = useState('');
  const [enumInputs, setEnumInputs] = useState<string[]>(() =>
    questions[0]?.effectiveType === 'enumeration'
      ? Array(questions[0].enumerationCount).fill('')
      : []
  );

  const [results, setResults] = useState<QuestionResult[]>([]);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [lives, setLives] = useState<number>(config.livesCount);
  const [gameOver, setGameOver] = useState(false);

  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    score: number;
    correctAnswer: string;
    explanation: string;
    matchedItems?: boolean[];
  } | null>(null);

  const currentQ = questions[currentIndex];
  const isEndMode = config.checkingMode === 'end';
  const isGamified = config.checkingMode === 'gamified';

  useEffect(() => {
    if (!currentQ) return;
    setMcSelection('');
    setIdInput('');
    setEnumInputs(
      currentQ.effectiveType === 'enumeration'
        ? Array(currentQ.enumerationCount).fill('')
        : []
    );
    setFeedback(null);
  }, [currentIndex, currentQ]);

  const canSubmit = (() => {
    if (!currentQ || feedback || gameOver) return false;
    if (currentQ.effectiveType === 'multiple_choice') return Boolean(mcSelection);
    if (currentQ.effectiveType === 'identification') return Boolean(idInput.trim());
    if (currentQ.effectiveType === 'enumeration') {
      return enumInputs.some((val) => val.trim().length > 0);
    }
    return false;
  })();

  const finalizeAttempt = (
    finalResults: QuestionResult[],
    finalMaxStreak: number
  ) => {
    const totalPoints = questions.length;
    const earnedPoints = Number(
      finalResults.reduce((sum, r) => sum + r.score, 0).toFixed(2)
    );
    const scorePercent =
      totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

    onComplete({
      id: `attempt-${Date.now()}`,
      deckId,
      deckTitle,
      completedAt: new Date().toISOString(),
      scorePercent,
      earnedPoints,
      totalPoints,
      maxStreak: finalMaxStreak,
      passed: scorePercent >= 70 && !gameOver,
      mode: config.checkingMode,
      results: finalResults,
    });
  };

  const handleSubmit = () => {
    if (!currentQ || !canSubmit) return;

    let isCorrect = false;
    let score = 0;
    let matchedItems: boolean[] | undefined;
    let userAnswer: string | string[] = '';

    if (currentQ.effectiveType === 'multiple_choice') {
      userAnswer = mcSelection;
      const graded = gradeMultipleChoice(mcSelection, currentQ.original.answer);
      isCorrect = graded.isCorrect;
      score = graded.score;
    } else if (currentQ.effectiveType === 'identification') {
      userAnswer = idInput.trim();
      const graded = gradeIdentification(
        userAnswer,
        currentQ.original.answer,
        config.strictMode
      );
      isCorrect = graded.isCorrect;
      score = graded.score;
    } else {
      userAnswer = enumInputs.map((v) => v.trim());
      const graded = gradeEnumeration(
        userAnswer,
        currentQ.original.answer,
        config.strictMode
      );
      isCorrect = graded.isCorrect;
      score = graded.score;
      matchedItems = graded.matchedItems;
    }

    const nextResult: QuestionResult = {
      questionId: currentQ.original.id,
      effectiveType: currentQ.effectiveType,
      prompt: currentQ.original.question,
      userAnswer,
      correctAnswer: currentQ.original.answer,
      explanation: currentQ.original.explanation,
      isCorrect,
      score,
      matchedItems,
    };

    const nextResults = [...results, nextResult];
    setResults(nextResults);

    const nextStreak = isCorrect ? streak + 1 : score > 0 ? streak : 0;
    const nextMaxStreak = Math.max(maxStreak, nextStreak);
    setStreak(nextStreak);
    setMaxStreak(nextMaxStreak);

    if (isEndMode) {
      playClick();
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex(currentIndex + 1);
      } else {
        finalizeAttempt(nextResults, nextMaxStreak);
      }
      return;
    }

    if (isCorrect) {
      if (nextStreak >= 3) playStreak();
      else playCorrect();
    } else if (score > 0) {
      playCorrect();
    } else {
      if (isGamified) {
        const nextLives = Math.max(0, lives - 1);
        setLives(nextLives);
        playLifeLost();
        if (nextLives === 0) {
          setFeedback({
            isCorrect,
            score,
            correctAnswer: currentQ.original.answer,
            explanation: currentQ.original.explanation,
            matchedItems,
          });
          setGameOver(true);
          return;
        }
      } else {
        playWrong();
      }
    }

    setFeedback({
      isCorrect,
      score,
      correctAnswer: currentQ.original.answer,
      explanation: currentQ.original.explanation,
      matchedItems,
    });
  };

  const handleContinue = () => {
    playClick();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      finalizeAttempt(results, maxStreak);
    }
  };

  if (!currentQ) return null;

  const progressPercent = Math.round(
    ((currentIndex + (feedback ? 1 : 0)) / questions.length) * 100
  );

  const typeLabel =
    currentQ.effectiveType === 'multiple_choice'
      ? 'Multiple Choice'
      : currentQ.effectiveType === 'identification'
      ? 'Identification'
      : `Enumeration (${currentQ.enumerationCount} items)`;

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--duo-snow)]">
      {/* Top Focus HUD */}
      <div className="mx-auto w-full max-w-[680px] px-4 pt-5">
        <div className="flex items-center gap-2.5 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              playClick();
              onExit();
            }}
            aria-label="Exit quiz"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] text-[#777777] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:text-[#9BB0BC] dark:hover:bg-[#1C2C33]"
          >
            <X className="h-5 w-5" strokeWidth={2.5} />
          </button>

          {/* Gamified Progress Bar */}
          <div className="relative h-4 min-w-0 flex-1 overflow-hidden rounded-full bg-[#E5E5E5] dark:bg-[#2B3F49]">
            <div
              className="relative h-full rounded-full bg-[#58CC02]"
              style={{
                width: `${progressPercent}%`,
                transition: 'width 350ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              <div className="absolute left-1.5 right-1.5 top-1 h-1 rounded-full bg-white/30" />
            </div>
          </div>

          {/* Stats Pills */}
          <div className="flex shrink-0 items-center gap-2">
            {!isEndMode && streak >= 2 && (
              <div className="animate-pop flex items-center gap-1 rounded-full bg-[#FFE8CC] px-2.5 py-1 text-xs font-extrabold text-[#E07B00] dark:bg-[#2A2218]">
                <Flame className="h-3.5 w-3.5 fill-[#FF9600]" />
                <span>{streak}</span>
              </div>
            )}

            {isGamified && (
              <div className="flex items-center gap-1 rounded-full border-2 border-[#FFDFE0] bg-[#FFDFE0]/60 px-2.5 py-1 text-xs font-extrabold text-[#EA2B2B] dark:border-[#5C2426] dark:bg-[#3B191B]">
                <Heart className="h-4 w-4 fill-[#FF4B4B] text-[#FF4B4B]" />
                <span>{lives}</span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-xs font-extrabold uppercase tracking-[0.04em] text-[#AFAFAF] dark:text-[#637985]">
          <span className="truncate">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <span className="shrink-0">{typeLabel}</span>
        </div>
      </div>

      {/* Main Question Canvas */}
      <main className="mx-auto my-auto w-full max-w-[680px] px-4 py-8">
        <div className="mb-6">
          <span className="inline-block rounded-full bg-[#E8EDF5] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.04em] text-[#3F5783] dark:bg-[#1E2E3B] dark:text-[#84D8FF]">
            {typeLabel}
          </span>
          <h2 className="mt-3 break-words font-display text-2xl font-bold leading-snug text-[#4B4B4B] dark:text-[#F1F5F9] sm:text-[28px]">
            {currentQ.original.question}
          </h2>
        </div>

        {currentQ.effectiveType === 'multiple_choice' && (
          <MultipleChoiceCard
            choices={currentQ.choices}
            selectedChoice={mcSelection}
            onSelect={(choice) => {
              playClick();
              setMcSelection(choice);
            }}
            revealedCorrectChoice={
              feedback ? currentQ.original.answer.split('|')[0].trim() : null
            }
            disabled={Boolean(feedback) || gameOver}
          />
        )}

        {currentQ.effectiveType === 'identification' && (
          <IdentificationCard
            value={idInput}
            onChange={setIdInput}
            onSubmit={handleSubmit}
            strictMode={config.strictMode}
            disabled={Boolean(feedback) || gameOver}
            feedbackState={
              feedback ? (feedback.isCorrect ? 'correct' : 'wrong') : null
            }
          />
        )}

        {currentQ.effectiveType === 'enumeration' && (
          <EnumerationCard
            values={enumInputs}
            onChange={(idx, val) => {
              const next = [...enumInputs];
              next[idx] = val;
              setEnumInputs(next);
            }}
            onSubmit={handleSubmit}
            strictMode={config.strictMode}
            disabled={Boolean(feedback) || gameOver}
            matchedItems={feedback?.matchedItems ?? null}
          />
        )}
      </main>

      {/* Bottom Action / Feedback Banner */}
      {!feedback ? (
        <div className="border-t-2 border-[#E5E5E5] bg-white px-4 py-5 dark:border-[#2B3F49] dark:bg-[#131F24]">
          <div className="mx-auto flex max-w-[680px] justify-end">
            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleSubmit}
              className="tactile-btn w-full rounded-2xl border-2 border-[#58A700] bg-[#58CC02] px-8 py-3.5 text-sm font-extrabold uppercase tracking-[0.06em] text-white shadow-[0_4px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_4px_0_#255C12] sm:w-auto"
            >
              {isEndMode
                ? currentIndex + 1 === questions.length
                  ? 'Finish Quiz'
                  : 'Record & Next'
                : 'Check Answer'}
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`animate-pop border-t-2 px-4 py-5 ${
            feedback.isCorrect || feedback.score > 0
              ? 'border-[#58CC02] bg-[#D7FFB8] dark:bg-[#1A2F12]'
              : 'border-[#FF4B4B] bg-[#FFDFE0] dark:bg-[#331618]'
          }`}
        >
          <div className="mx-auto flex max-w-[680px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-1 items-start gap-3.5">
              <img
                src={
                  feedback.isCorrect
                    ? streak >= 3
                      ? '/images/penguin-clapping.png'
                      : '/images/penguin-happy.png'
                    : '/images/penguin-confused.png'
                }
                alt="Penguino reaction"
                className="h-14 w-14 shrink-0 object-contain"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {feedback.isCorrect || feedback.score > 0 ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#58A700]" strokeWidth={2.5} />
                  ) : (
                    <XCircle className="h-5 w-5 shrink-0 text-[#EA2B2B]" strokeWidth={2.5} />
                  )}
                  <h3
                    className={`break-words font-display text-lg font-bold ${
                      feedback.isCorrect || feedback.score > 0
                        ? 'text-[#58A700] dark:text-[#89E219]'
                        : 'text-[#EA2B2B] dark:text-[#FF7A7A]'
                    }`}
                  >
                    {feedback.isCorrect
                      ? streak >= 3
                        ? `Awesome! ${streak} in a row!`
                        : 'Nicely done!'
                      : feedback.score > 0
                      ? `Partial credit (${Math.round(feedback.score * 100)}%)`
                      : 'Not quite!'}
                  </h3>
                </div>

                {!feedback.isCorrect && (
                  <p className="mt-1 break-words text-sm font-bold text-[#EA2B2B] dark:text-[#FF9E9E]">
                    Correct answer: {feedback.correctAnswer}
                  </p>
                )}
                {feedback.explanation && (
                  <p className="mt-0.5 break-words text-xs font-semibold text-[#4B4B4B] dark:text-[#CBD5E1]">
                    {feedback.explanation}
                  </p>
                )}
              </div>
            </div>

            {!gameOver && (
              <button
                type="button"
                onClick={handleContinue}
                className={`tactile-btn shrink-0 rounded-2xl border-2 px-7 py-3.5 text-sm font-extrabold uppercase tracking-[0.06em] text-white ${
                  feedback.isCorrect || feedback.score > 0
                    ? 'border-[#58A700] bg-[#58CC02] shadow-[0_4px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_4px_0_#255C12]'
                    : 'border-[#EA2B2B] bg-[#FF4B4B] shadow-[0_4px_0_#EA2B2B] dark:border-[#8F2424] dark:bg-[#BD3535] dark:shadow-[0_4px_0_#8F2424]'
                }`}
              >
                {currentIndex + 1 === questions.length ? 'See Results' : 'Continue'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Game Over Modal (0 Lives) */}
      {gameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#042C60]/55 p-4 backdrop-blur-[2px]">
          <div className="animate-pop w-full max-w-md rounded-[20px] border-2 border-[#FF4B4B] bg-white p-6 text-center shadow-[0_6px_0_#EA2B2B] dark:bg-[#131F24]">
            <img
              src="/images/penguin-sad.png"
              alt="Out of lives"
              className="mx-auto mb-3 h-24 w-24 object-contain"
            />
            <h2 className="font-display text-2xl font-bold text-[#EA2B2B] dark:text-[#FF7A7A]">
              Out of Hearts!
            </h2>
            <p className="mt-1 text-sm font-medium text-[#777777] dark:text-[#9BB0BC]">
              You ran out of lives, but every mistake is a step closer to mastery.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  finalizeAttempt(results, maxStreak);
                }}
                className="tactile-btn rounded-xl border-2 border-[#2C3E60] bg-[#3F5783] py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#2C3E60] dark:border-[#22314D] dark:bg-[#31456B] dark:shadow-[0_4px_0_#22314D]"
              >
                Review Answers So Far
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onExit();
                }}
                className="tactile-btn rounded-xl border-2 border-[#E5E5E5] bg-white py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-[#4B4B4B] shadow-[0_4px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_4px_0_#2B3F49]"
              >
                Back to Lobby
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
