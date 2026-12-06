'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookmarkPlus, Loader2, PenLine, Play, RotateCcw } from 'lucide-react';
import { playClick, playCorrect } from '@/lib/soundEffects';
import { saveDeck } from '@/lib/storage';
import { useDelayedLoading } from '@/lib/useDelayedLoading';
import type { Question, QuizDeck } from '@/types/quiz';
import {
  createBlankQuestion,
  isQuestionValid,
  QuestionListEditor,
} from './QuestionListEditor';

interface QuizMakerProps {
  onSaved?: (deck: QuizDeck) => void;
}

export function QuizMaker({ onSaved }: QuizMakerProps) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState<Question[]>(() => [createBlankQuestion()]);
  const saveLoading = useDelayedLoading<'library' | 'play'>(150);

  const validQuestions = questions.filter(isQuestionValid);
  const canSave = Boolean(title.trim() && validQuestions.length > 0);
  const hasDraft = Boolean(
    title.trim() ||
      description.trim() ||
      questions.length > 1 ||
      questions[0]?.question.trim() ||
      questions[0]?.answer.trim()
  );

  const handleReset = () => {
    playClick();
    setTitle('');
    setDescription('');
    setQuestions([createBlankQuestion()]);
  };

  const handleSave = (andPlay: boolean) => {
    if (!canSave || saveLoading.isLoading()) return;
    saveLoading.start(andPlay ? 'play' : 'library');

    const deck: QuizDeck = {
      id: `deck-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: title.trim(),
      description: description.trim() || undefined,
      questions: validQuestions,
      createdAt: new Date().toISOString(),
    };

    saveDeck(deck);
    window.dispatchEvent(new CustomEvent('penguino:decks-updated'));
    playCorrect();
    onSaved?.(deck);

    if (andPlay) {
      router.push(`/quiz/${deck.id}`);
    } else {
      router.push('/library');
    }
  };

  return (
    <div className="tactile-card w-full space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D7FFB8] text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]">
            <PenLine className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#3F5783] dark:text-[#84D8FF]">
              Quiz Maker
            </h2>
            <p className="text-sm font-medium text-[#777777] dark:text-[#9BB0BC]">
              Build a custom deck question by question across all 5 formats.
            </p>
          </div>
        </div>

        {hasDraft && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#777777] transition-colors hover:bg-[#F7F7F7] hover:text-[#4B4B4B] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:hover:text-[#F1F5F9]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Deck Metadata */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="maker-deck-title"
            className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
          >
            Quiz Title
          </label>
          <input
            id="maker-deck-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Biology 101 - Cell Structure"
            className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3.5 py-2.5 text-sm font-bold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
          />
        </div>
        <div>
          <label
            htmlFor="maker-deck-description"
            className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
          >
            Description (Optional)
          </label>
          <input
            id="maker-deck-description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short summary of topics covered"
            className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3.5 py-2.5 text-sm font-semibold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
          />
        </div>
      </div>

      {/* Question Editor */}
      <QuestionListEditor questions={questions} onChange={setQuestions} />

      {/* Footer CTAs */}
      <div className="flex flex-col gap-3 border-t border-[#E5E5E5] pt-4 dark:border-[#2B3F49] sm:flex-row sm:items-center sm:justify-between">
        {!canSave ? (
          <p className="text-xs font-bold text-[#946800] dark:text-[#FFC800]">
            {!title.trim()
              ? 'Enter a quiz title to save.'
              : 'Complete at least 1 question (prompt & answer) to save.'}
          </p>
        ) : (
          <p className="text-xs font-bold text-[#58A700] dark:text-[#89E219]">
            {validQuestions.length} {validQuestions.length === 1 ? 'question' : 'questions'} ready
          </p>
        )}
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <button
          type="button"
          disabled={!canSave || saveLoading.isLoading()}
          data-btn-loading={saveLoading.showSpinner('library') ? 'true' : undefined}
          onClick={() => handleSave(false)}
          className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-[#3F5783] shadow-[0_4px_0_#E5E5E5] hover:bg-[#F7F7F7] disabled:opacity-50 dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#84D8FF] dark:shadow-[0_4px_0_#2B3F49] dark:hover:bg-[#243740] sm:w-auto"
        >
          {saveLoading.showSpinner('library') ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
          ) : (
            <BookmarkPlus className="h-4 w-4 shrink-0" strokeWidth={2.5} />
          )}
          <span>Save to Library</span>
        </button>

        <button
          type="button"
          disabled={!canSave || saveLoading.isLoading()}
          data-btn-loading={saveLoading.showSpinner('play') ? 'true' : undefined}
          onClick={() => handleSave(true)}
          className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#58A700] bg-[#58CC02] px-6 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#58A700] disabled:opacity-50 dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_4px_0_#255C12] sm:w-auto"
        >
          {saveLoading.showSpinner('play') ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
          ) : (
            <Play className="h-4 w-4 shrink-0 fill-white" strokeWidth={2.5} />
          )}
          <span>Save &amp; Play</span>
        </button>
        </div>
      </div>
    </div>
  );
}
