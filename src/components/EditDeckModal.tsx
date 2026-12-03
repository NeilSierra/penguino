'use client';

import React, { useEffect, useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import { playClick, playCorrect } from '@/lib/soundEffects';
import { saveDeck } from '@/lib/storage';
import type { Question, QuizDeck } from '@/types/quiz';
import { createBlankQuestion, isQuestionValid, QuestionListEditor } from './QuestionListEditor';

interface EditDeckModalProps {
  deck: QuizDeck;
  onCancel: () => void;
  onSaved: (updatedDeck: QuizDeck) => void;
}

export function EditDeckModal({ deck, onCancel, onSaved }: EditDeckModalProps) {
  const [title, setTitle] = useState(deck.title);
  const [description, setDescription] = useState(deck.description ?? '');
  const [questions, setQuestions] = useState<Question[]>(() =>
    deck.questions.length > 0 ? deck.questions.map((q) => ({ ...q })) : [createBlankQuestion()]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  const validQuestions = questions.filter(isQuestionValid);
  const canSave = Boolean(title.trim() && validQuestions.length > 0);

  const handleSave = () => {
    const trimmed = title.trim();
    if (!trimmed || validQuestions.length === 0) return;

    const updatedDeck: QuizDeck = {
      ...deck,
      title: trimmed,
      description: description.trim() || undefined,
      questions: validQuestions,
      updatedAt: new Date().toISOString(),
    };

    saveDeck(updatedDeck);
    window.dispatchEvent(new CustomEvent('penguino:decks-updated'));
    playCorrect();
    onSaved(updatedDeck);
  };

  return (
    <div
      onClick={onCancel}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#042C60]/55 p-4 backdrop-blur-[2px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-deck-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-pop flex max-h-[90vh] w-full max-w-2xl flex-col rounded-[20px] border-2 border-[#E5E5E5] bg-white p-4 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49] sm:p-6"
      >
        <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]">
              <Pencil className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <h2
              id="edit-deck-modal-title"
              className="font-display text-xl font-bold text-[#3F5783] dark:text-[#84D8FF]"
            >
              Edit Quiz Deck
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              playClick();
              onCancel();
            }}
            aria-label="Close edit modal"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#777777] hover:bg-[#F7F7F7] dark:text-[#9BB0BC] dark:hover:bg-[#1C2C33]"
          >
            <X className="h-5 w-5" strokeWidth={2.5} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-deck-title"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
              >
                Quiz Title
              </label>
              <input
                id="edit-deck-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
                placeholder="Quiz title..."
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3.5 py-2.5 text-sm font-bold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
              />
            </div>

            <div>
              <label
                htmlFor="edit-deck-description"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
              >
                Description (Optional)
              </label>
              <input
                id="edit-deck-description"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a short description..."
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3.5 py-2.5 text-sm font-semibold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
              />
            </div>
          </div>

          <QuestionListEditor questions={questions} onChange={setQuestions} />
        </div>

        <div className="mt-5 grid shrink-0 grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              playClick();
              onCancel();
            }}
            className="tactile-btn inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]"
          >
            <X className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Cancel</span>
          </button>
          <button
            type="button"
            disabled={!canSave}
            onClick={handleSave}
            className="tactile-btn inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#58A700] bg-[#58CC02] px-3 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] text-white shadow-[0_3px_0_#58A700] disabled:opacity-50 dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_3px_0_#255C12]"
          >
            <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Save</span>
          </button>
        </div>
      </div>
    </div>
  );
}
