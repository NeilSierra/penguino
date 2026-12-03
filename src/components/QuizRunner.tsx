'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Flame,
  Heart,
  Lightbulb,
  SkipForward,
  X,
  XCircle,
} from 'lucide-react';
import type {
  QuestionResult,
  QuizAttempt,
  QuizConfig,
  TransformedQuestion,
} from '@/types/quiz';
import {
  gradeEnumeration,
  gradeIdentification,
  gradeModifiedTrueFalse,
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
import { TrueFalseCard } from './questions/TrueFalseCard';
import {
  ModifiedTrueFalseCard,
  renderUnderlinedPrompt,
} from './questions/ModifiedTrueFalseCard';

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
  const [queue, setQueue] = useState<TransformedQuestion[]>(questions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mcSelection, setMcSelection] = useState('');
  const [idInput, setIdInput] = useState('');
  const [mtfChoice, setMtfChoice] = useState<'True' | 'False' | ''>('');
  const [mtfCorrection, setMtfCorrection] = useState('');
  const [enumInputs, setEnumInputs] = useState<string[]>(() =>
    questions[0]?.effectiveType === 'enumeration'
      ? Array(questions[0].enumerationCount).fill('')
      : []
  );

  const [results, setResults] = useState<QuestionResult[]>([]);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [lives, setLives] = useState<number>(config.livesCount);
  const [skipsRemaining, setSkipsRemaining] = useState<number | 'unlimited'>(
    config.skipLimit
  );
  const [gameOver, setGameOver] = useState(false);
  const [eliminatedChoices, setEliminatedChoices] = useState<string[]>([]);
  const [revealedLetters, setRevealedLetters] = useState(0);

  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    score: number;
    correctAnswer: string;
    explanation: string;
    matchedItems?: boolean[];
  } | null>(null);

  const currentQ = queue[currentIndex];
  const isEndMode = config.checkingMode === 'end';
  const isGamified = config.checkingMode === 'gamified';

  useEffect(() => {
    if (!currentQ) return;
    setMcSelection('');
    setIdInput('');
    setMtfChoice('');
    setMtfCorrection('');
    setEnumInputs(
      currentQ.effectiveType === 'enumeration'
        ? Array(currentQ.enumerationCount).fill('')
        : []
    );
    setFeedback(null);
    setEliminatedChoices([]);
    setRevealedLetters(0);
  }, [currentIndex, currentQ]);

  const canSubmit = (() => {
    if (!currentQ || feedback || gameOver) return false;
    if (currentQ.effectiveType === 'multiple_choice' || currentQ.effectiveType === 'true_false') {
      return Boolean(mcSelection);
    }
    if (currentQ.effectiveType === 'modified_true_false') {
      if (mtfChoice === 'True') return true;
      if (mtfChoice === 'False') return Boolean(mtfCorrection.trim());
      return false;
    }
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
    const totalPoints = queue.length;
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

    if (currentQ.effectiveType === 'multiple_choice' || currentQ.effectiveType === 'true_false') {
      userAnswer = mcSelection;
      const graded = gradeMultipleChoice(mcSelection, currentQ.original.answer);
      isCorrect = graded.isCorrect;
      score = graded.score;
    } else if (currentQ.effectiveType === 'modified_true_false') {
      userAnswer =
        mtfChoice === 'False' ? `False | ${mtfCorrection.trim()}` : mtfChoice;
      const graded = gradeModifiedTrueFalse(
        mtfChoice,
        mtfCorrection,
        currentQ.original.answer,
        config.strictMode
      );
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
    if (currentIndex + 1 < queue.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      finalizeAttempt(results, maxStreak);
    }
  };

  const canSkip =
    !feedback &&
    !gameOver &&
    config.skipLimit !== 0 &&
    queue.length - currentIndex > 1 &&
    (skipsRemaining === 'unlimited' || skipsRemaining > 0);

  const handleSkip = () => {
    if (!canSkip) return;
    playClick();
    setQueue((prev) => [
      ...prev.slice(0, currentIndex),
      ...prev.slice(currentIndex + 1),
      prev[currentIndex],
    ]);
    if (typeof skipsRemaining === 'number') {
      setSkipsRemaining((s) => (typeof s === 'number' ? Math.max(0, s - 1) : s));
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTextInput = Boolean(
        target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
      );

      if (!e.ctrlKey && !e.metaKey && !e.altKey && !isTextInput) {
        const lowerKey = e.key.toLowerCase();
        if (lowerKey === 'h') {
          if (canUseHint) {
            e.preventDefault();
            handleHintClick();
          }
          return;
        }
        if (lowerKey === 's') {
          if (canSkip) {
            e.preventDefault();
            handleSkip();
          }
          return;
        }
      }

      if (e.key === 'Enter' && !e.shiftKey) {
        const isSelectedChoiceButton =
          target?.tagName === 'BUTTON' && target.dataset.choiceSelected === 'true';
        if ((target?.tagName === 'BUTTON' && !isSelectedChoiceButton) || target?.tagName === 'A') {
          return;
        }
        if (feedback && !gameOver) {
          e.preventDefault();
          handleContinue();
          return;
        }
        if (
          !feedback &&
          !gameOver &&
          canSubmit &&
          !isTextInput &&
          (currentQ?.effectiveType === 'multiple_choice' ||
            currentQ?.effectiveType === 'true_false' ||
            currentQ?.effectiveType === 'modified_true_false')
        ) {
          e.preventDefault();
          handleSubmit();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!currentQ) return null;

  const progressPercent = Math.round(
    ((currentIndex + (feedback ? 1 : 0)) / questions.length) * 100
  );

  const maskWithRevealed = (text: string, revealCount: number): string => {
    let remaining = revealCount;
    return Array.from(text)
      .map((ch) => {
        if (ch === ' ') return '  ';
        if (remaining > 0) {
          remaining -= 1;
          return ch;
        }
        return '_';
      })
      .join(' ');
  };

  const getAnswerItems = (q: TransformedQuestion): string[] =>
    q.original.answer
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);

  const canUseHint = (() => {
    if (!currentQ || feedback || gameOver) return false;
    if (currentQ.effectiveType === 'modified_true_false') {
      const parts = currentQ.original.answer.split('|').map((s) => s.trim());
      const isFalseAnswer = (parts[0] ?? '').toLowerCase() === 'false';
      const wrongChoice = isFalseAnswer ? 'True' : 'False';
      if (!eliminatedChoices.includes(wrongChoice)) {
        return true;
      }
      if (isFalseAnswer) {
        const replacement = parts[1] ?? '';
        const totalRevealable = replacement.replace(/\s+/g, '').length;
        return revealedLetters < totalRevealable;
      }
      return false;
    }
    if (currentQ.effectiveType === 'modified_true_false') {
      const parts = currentQ.original.answer.split('|').map((s) => s.trim());
      const isFalseAnswer = (parts[0] ?? '').toLowerCase() === 'false';
      const wrongChoice = isFalseAnswer ? 'True' : 'False';
      if (!eliminatedChoices.includes(wrongChoice)) {
        setEliminatedChoices((prev) => [...prev, wrongChoice]);
        if (mtfChoice.toLowerCase() === wrongChoice.toLowerCase()) {
          setMtfChoice('');
        }
        return;
      }
      if (isFalseAnswer && (parts[1] ?? '')) {
        setRevealedLetters((prev) => prev + 1);
      }
      return;
    }

    if (currentQ.effectiveType === 'true_false') {
      const rawChoice = (currentQ.original.answer.split('|')[0] ?? '').trim().toLowerCase();
      const wrongChoice = rawChoice === 'false' ? 'True' : 'False';
      return !eliminatedChoices.includes(wrongChoice);
    }
    if (currentQ.effectiveType === 'multiple_choice') {
      const correctAliases = new Set(
        getAnswerItems(currentQ).map((s) => s.toLowerCase())
      );
      return currentQ.choices.some(
        (c) => !correctAliases.has(c.trim().toLowerCase()) && !eliminatedChoices.includes(c)
      );
    }
    const items =
      currentQ.effectiveType === 'enumeration'
        ? getAnswerItems(currentQ)
        : [getAnswerItems(currentQ)[0] ?? ''];
    const totalRevealable = items.reduce(
      (sum, item) => sum + item.replace(/\s+/g, '').length,
      0
    );
    return revealedLetters < totalRevealable;
  })();

  const handleHintClick = () => {
    if (!currentQ || !canUseHint) return;
    playClick();

    if (currentQ.effectiveType === 'modified_true_false') {
      const parts = currentQ.original.answer.split('|').map((s) => s.trim());
      const isFalseAnswer = (parts[0] ?? '').toLowerCase() === 'false';
      const wrongChoice = isFalseAnswer ? 'True' : 'False';
      if (!eliminatedChoices.includes(wrongChoice)) {
        setEliminatedChoices((prev) => [...prev, wrongChoice]);
        if (mtfChoice.toLowerCase() === wrongChoice.toLowerCase()) {
          setMtfChoice('');
        }
        return;
      }
      if (isFalseAnswer && (parts[1] ?? '')) {
        setRevealedLetters((prev) => prev + 1);
      }
      return;
    }

    if (currentQ.effectiveType === 'true_false') {
      const rawChoice = (currentQ.original.answer.split('|')[0] ?? '').trim().toLowerCase();
      const wrongChoice = rawChoice === 'false' ? 'True' : 'False';
      setEliminatedChoices((prev) =>
        prev.includes(wrongChoice) ? prev : [...prev, wrongChoice]
      );
      if (mcSelection.toLowerCase() === wrongChoice.toLowerCase()) {
        setMcSelection('');
      }
      return;
    }

    if (currentQ.effectiveType === 'multiple_choice') {
      const correctAliases = new Set(
        getAnswerItems(currentQ).map((s) => s.toLowerCase())
      );
      const remainingWrong = currentQ.choices.filter(
        (c) => !correctAliases.has(c.trim().toLowerCase()) && !eliminatedChoices.includes(c)
      );
      if (remainingWrong.length === 0) return;
      const toRemove =
        remainingWrong[Math.floor(Math.random() * remainingWrong.length)];
      setEliminatedChoices((prev) => [...prev, toRemove]);
      if (mcSelection === toRemove) {
        setMcSelection('');
      }
      return;
    }

    setRevealedLetters((prev) => prev + 1);
  };

  const renderHintBannerText = (q: TransformedQuestion): string | null => {
    if (
      q.effectiveType === 'multiple_choice' ||
      q.effectiveType === 'true_false' ||
      revealedLetters === 0
    ) {
      return null;
    }

    if (q.effectiveType === 'modified_true_false') {
      const parts = q.original.answer.split('|').map((s) => s.trim());
      if ((parts[0] ?? '').toLowerCase() !== 'false') return null;
      const replacement = parts[1] ?? '';
      return replacement ? maskWithRevealed(replacement, revealedLetters) : null;
    }

    if (q.effectiveType === 'identification') {
      const primary = getAnswerItems(q)[0] ?? '';
      return maskWithRevealed(primary, revealedLetters);
    }

    const items = getAnswerItems(q);
    let budget = revealedLetters;
    return items
      .map((item, idx) => {
        const len = item.replace(/\s+/g, '').length;
        const used = Math.min(budget, len);
        budget = Math.max(0, budget - len);
        return `${idx + 1}. ${maskWithRevealed(item, used)}`;
      })
      .join('   ·   ');
  };

  const hintBannerText = currentQ ? renderHintBannerText(currentQ) : null;

  const typeLabel =
    currentQ.effectiveType === 'multiple_choice'
      ? 'Multiple Choice'
      : currentQ.effectiveType === 'true_false'
      ? 'True / False'
      : currentQ.effectiveType === 'modified_true_false'
      ? 'Modified True / False'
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
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] text-[#777777] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:text-[#9BB0BC] dark:hover:bg-[#1C2C33] sm:h-10 sm:w-10"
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
            Question {currentIndex + 1} of {queue.length}
          </span>
          <span className="shrink-0">{typeLabel}</span>
        </div>
      </div>

      {/* Main Question Canvas */}
      <main
        className={`mx-auto my-auto w-full max-w-[680px] px-4 py-8 ${
          feedback ? 'pb-48 sm:pb-36' : 'pb-36 sm:pb-28'
        }`}
      >
        <div className="mb-6">
          <span className="inline-block rounded-full bg-[#E8EDF5] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.04em] text-[#3F5783] dark:bg-[#1E2E3B] dark:text-[#84D8FF]">
            {typeLabel}
          </span>
          <h2 className="mt-3 break-words font-display text-2xl font-bold leading-snug text-[#4B4B4B] dark:text-[#F1F5F9] sm:text-[28px]">
            {currentQ.effectiveType === 'modified_true_false'
              ? renderUnderlinedPrompt(currentQ.original.question)
              : currentQ.original.type === 'modified_true_false'
              ? currentQ.original.question.replace(/__([^_]+)__/g, '$1')
              : currentQ.original.question}
          </h2>
          {hintBannerText && !feedback && (
            <div className="animate-pop mt-3 flex items-start gap-2 rounded-xl border-2 border-[#FFC800] bg-[#FFF5CC]/70 px-3.5 py-2.5 font-mono text-xs font-extrabold tracking-wider text-[#B88200] dark:border-[#A67C00] dark:bg-[#332A10]/70 dark:text-[#FFC800] sm:text-sm">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span className="break-words">{hintBannerText}</span>
            </div>
          )}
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
            eliminatedChoices={eliminatedChoices}
            disabled={Boolean(feedback) || gameOver}
          />
        )}

        {currentQ.effectiveType === 'true_false' && (
          <TrueFalseCard
            selectedChoice={mcSelection}
            onSelect={(choice) => {
              playClick();
              setMcSelection(choice);
            }}
            revealedCorrectChoice={
              feedback ? currentQ.original.answer.split('|')[0].trim() : null
            }
            eliminatedChoices={eliminatedChoices}
            disabled={Boolean(feedback) || gameOver}
          />
        )}

        {currentQ.effectiveType === 'modified_true_false' && (
          <ModifiedTrueFalseCard
            selectedChoice={mtfChoice}
            correction={mtfCorrection}
            onSelectChoice={(choice) => {
              playClick();
              setMtfChoice(choice);
            }}
            onChangeCorrection={setMtfCorrection}
            onSubmit={handleSubmit}
            strictMode={config.strictMode}
            revealedCorrectChoice={
              feedback
                ? currentQ.original.answer.split('|')[0]?.trim().toLowerCase() === 'false'
                  ? 'False'
                  : 'True'
                : null
            }
            disabledChoices={eliminatedChoices}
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
        <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[#E5E5E5] bg-white/95 px-4 py-4 backdrop-blur-sm dark:border-[#2B3F49] dark:bg-[#131F24]/95">
          <div className="mx-auto flex max-w-[680px] flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!canUseHint}
                onClick={handleHintClick}
                title="Hint (H)"
                className={`tactile-btn flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl border-2 px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] sm:flex-initial ${
                  eliminatedChoices.length > 0 || revealedLetters > 0
                    ? 'border-[#FFC800] bg-[#FFF5CC] text-[#B88200] shadow-[0_4px_0_#E5A400] dark:border-[#A67C00] dark:bg-[#332A10] dark:text-[#FFC800] dark:shadow-[0_4px_0_#6B5000]'
                    : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_4px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_4px_0_#2B3F49] dark:hover:bg-[#243740]'
                }`}
              >
                <Lightbulb className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                <span>Hint</span>
                <kbd className="hidden rounded-md border border-current/25 px-1.5 py-0.5 text-[10px] font-extrabold leading-none opacity-75 sm:inline-block">
                  H
                </kbd>
              </button>

              {config.skipLimit !== 0 && (
                <button
                  type="button"
                  disabled={!canSkip}
                  onClick={handleSkip}
                  title="Skip (S)"
                  className="tactile-btn flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-[#E5E5E5] bg-white px-4 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-[#777777] shadow-[0_4px_0_#E5E5E5] hover:bg-[#F7F7F7] disabled:opacity-45 dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_4px_0_#2B3F49] dark:hover:bg-[#243740] sm:flex-initial"
                >
                  <SkipForward className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  <span>
                    {skipsRemaining === 'unlimited'
                      ? 'Skip'
                      : `Skip (${skipsRemaining})`}
                  </span>
                  <kbd className="hidden rounded-md border border-current/25 px-1.5 py-0.5 text-[10px] font-extrabold leading-none opacity-75 sm:inline-block">
                    S
                  </kbd>
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleSubmit}
              className="tactile-btn flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#58A700] bg-[#58CC02] px-8 py-3.5 text-sm font-extrabold uppercase tracking-[0.06em] text-white shadow-[0_4px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_4px_0_#255C12] sm:w-auto"
            >
              <Check className="h-4 w-4 shrink-0" strokeWidth={2.75} />
              <span>
                {isEndMode
                  ? currentIndex + 1 === queue.length
                    ? 'Finish Quiz'
                    : 'Record & Next'
                  : 'Check'}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`animate-pop fixed inset-x-0 bottom-0 z-40 rounded-t-2xl border-t-2 px-4 py-4 sm:py-5 ${
            feedback.isCorrect || feedback.score > 0
              ? 'border-[#58CC02] bg-[#D7FFB8] dark:border-[#58CC02] dark:bg-[#1E3B16]'
              : 'border-[#FF4B4B] bg-[#FFDFE0] dark:border-[#FF4B4B] dark:bg-[#3F1C1F]'
          }`}
        >
          <div className="mx-auto flex max-w-[680px] flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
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
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#3C7600] dark:text-[#89E219]" strokeWidth={2.5} />
                  ) : (
                    <XCircle className="h-5 w-5 shrink-0 text-[#D92626] dark:text-[#FF7A7A]" strokeWidth={2.5} />
                  )}
                  <h3
                    className={`break-words font-display text-lg font-bold ${
                      feedback.isCorrect || feedback.score > 0
                        ? 'text-[#3C7600] dark:text-[#89E219]'
                        : 'text-[#D92626] dark:text-[#FF7A7A]'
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
                className={`tactile-btn flex shrink-0 items-center justify-center gap-2 rounded-2xl border-2 px-7 py-3.5 text-sm font-extrabold uppercase tracking-[0.06em] text-white ${
                  feedback.isCorrect || feedback.score > 0
                    ? 'border-[#58A700] bg-[#58CC02] shadow-[0_4px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_4px_0_#255C12]'
                    : 'border-[#EA2B2B] bg-[#FF4B4B] shadow-[0_4px_0_#EA2B2B] dark:border-[#8F2424] dark:bg-[#BD3535] dark:shadow-[0_4px_0_#8F2424]'
                }`}
              >
                <span>
                  {currentIndex + 1 === questions.length ? 'See Results' : 'Continue'}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.75} />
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
