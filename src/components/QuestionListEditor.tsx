'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2, X } from 'lucide-react';
import { playClick } from '@/lib/soundEffects';
import type { Question, QuestionType } from '@/types/quiz';

export function createBlankQuestion(): Question {
  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'multiple_choice',
    question: '',
    answer: '',
    distractor_1: '',
    distractor_2: '',
    distractor_3: '',
    explanation: '',
    canConvertToMc: false,
  };
}

export function isQuestionValid(q: Question): boolean {
  if (!q.question.trim()) return false;
  if (q.type === 'enumeration') {
    return q.answer.split('|').some((s) => s.trim().length > 0);
  }
  if (q.type === 'modified_true_false') {
    const [verdict, replacement] = q.answer.split('|').map((s) => s.trim());
    if (verdict?.toLowerCase() === 'false') {
      return Boolean(replacement);
    }
    return Boolean(verdict);
  }
  return Boolean(q.answer.trim());
}

const QUESTION_TYPE_OPTIONS: {
  value: QuestionType;
  short: string;
  label: string;
  hint: string;
}[] = [
  {
    value: 'multiple_choice',
    short: 'MC',
    label: 'Multiple Choice',
    hint: '1 correct answer + 3 wrong choices',
  },
  {
    value: 'identification',
    short: 'ID',
    label: 'Identification',
    hint: 'Short recall answer (optional wrong choices enable MC mode)',
  },
  {
    value: 'enumeration',
    short: 'ENUM',
    label: 'Enumeration',
    hint: 'List multiple required items below',
  },
  {
    value: 'true_false',
    short: 'TF',
    label: 'True / False',
    hint: 'Declarative statement answered True or False',
  },
  {
    value: 'modified_true_false',
    short: 'MTF',
    label: 'Modified True / False',
    hint: 'Wrap the underlined phrase in __double underscores__',
  },
];

interface QuestionListEditorProps {
  questions: Question[];
  onChange: (questions: Question[]) => void;
}

export function QuestionListEditor({ questions, onChange }: QuestionListEditorProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const safeIndex = Math.min(activeIndex, Math.max(0, questions.length - 1));
  const activeQuestion = questions[safeIndex];
  const validCount = questions.filter(isQuestionValid).length;

  const updateQuestion = (index: number, patch: Partial<Question>) => {
    onChange(
      questions.map((q, i) => {
        if (i !== index) return q;
        const next = { ...q, ...patch };
        next.canConvertToMc = Boolean(
          next.distractor_1.trim() && next.distractor_2.trim() && next.distractor_3.trim()
        );
        return next;
      })
    );
  };

  const handleAddQuestion = () => {
    playClick();
    const next = [...questions, createBlankQuestion()];
    onChange(next);
    setActiveIndex(next.length - 1);
  };

  const handleDeleteQuestion = (index: number) => {
    if (questions.length <= 1) return;
    playClick();
    const next = questions.filter((_, i) => i !== index);
    onChange(next);
    setActiveIndex((prev) => Math.max(0, Math.min(prev, next.length - 1)));
  };

  const handleTypeChange = (type: QuestionType) => {
    if (!activeQuestion) return;
    playClick();
    if (type === 'true_false') {
      updateQuestion(safeIndex, {
        type,
        answer: activeQuestion.answer === 'False' ? 'False' : 'True',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
      });
    } else if (type === 'modified_true_false') {
      const currentVerdict = activeQuestion.answer.split('|')[0]?.trim();
      updateQuestion(safeIndex, {
        type,
        answer: currentVerdict?.toLowerCase() === 'false' ? activeQuestion.answer : 'True',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
      });
    } else if (type === 'enumeration') {
      const existing = activeQuestion.answer
        ? activeQuestion.answer.split('|').map((s) => s.trim()).filter(Boolean)
        : [];
      const seeded = existing.length >= 2 ? existing : existing.length === 1 ? [existing[0], ''] : ['', ''];
      updateQuestion(safeIndex, {
        type,
        answer: seeded.join(' | '),
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
      });
    } else {
      updateQuestion(safeIndex, { type });
    }
  };

  if (!activeQuestion) return null;

  const activeTypeMeta = QUESTION_TYPE_OPTIONS.find((o) => o.value === activeQuestion.type);
  const enumItems =
    activeQuestion.type === 'enumeration'
      ? activeQuestion.answer
        ? activeQuestion.answer.split('|').map((s) => s.trimStart())
        : ['', '']
      : [];
  const mtfParts = activeQuestion.answer.split('|');
  const mtfVerdict = mtfParts[0]?.trim().toLowerCase() === 'false' ? 'False' : 'True';
  const mtfReplacement = (mtfParts[1] ?? '').trimStart();

  const answerPlaceholder =
    activeQuestion.type === 'identification'
      ? 'Correct answer (use | for accepted aliases, e.g. DNA | Deoxyribonucleic Acid)'
      : 'Correct answer';

  return (
    <div className="space-y-3">
      {/* Header + Add */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]">
            Questions ({questions.length})
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
              validCount === questions.length
                ? 'bg-[#D7FFB8] text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]'
                : 'bg-[#FFF5CC] text-[#946800] dark:bg-[#2A2218] dark:text-[#FFC800]'
            }`}
          >
            {validCount}/{questions.length} Ready
          </span>
        </div>

        <button
          type="button"
          onClick={handleAddQuestion}
          className="inline-flex items-center gap-1 rounded-xl border-2 border-[#1CB0F6] bg-[#DDF4FF] px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#1899D6] transition-colors hover:bg-[#CDEEFF] dark:bg-[#163447] dark:text-[#84D8FF] dark:hover:bg-[#1D435B]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
          <span>Add Question</span>
        </button>
      </div>

      {/* Numbered Jump Pills + Plus */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {questions.map((q, idx) => {
          const isActive = idx === safeIndex;
          const valid = isQuestionValid(q);
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                playClick();
                setActiveIndex(idx);
              }}
              aria-label={`Jump to question ${idx + 1}`}
              aria-current={isActive ? 'step' : undefined}
              className={`flex h-8 min-w-[32px] shrink-0 items-center justify-center rounded-lg border-2 px-2 text-xs font-extrabold transition-colors ${
                isActive
                  ? 'border-[#1CB0F6] bg-[#1CB0F6] text-white shadow-[0_2px_0_#1899D6]'
                  : valid
                  ? 'border-[#58CC02]/40 bg-[#D7FFB8]/60 text-[#58A700] hover:border-[#58CC02] dark:border-[#58A700]/50 dark:bg-[#1F3A14] dark:text-[#89E219]'
                  : 'border-[#FFC800] bg-[#FFF5CC]/70 text-[#946800] hover:border-[#E5A400] dark:border-[#FFC800]/50 dark:bg-[#2A2218] dark:text-[#FFC800]'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
        <button
          type="button"
          onClick={handleAddQuestion}
          aria-label="Add new question"
          title="Add question"
          className="flex h-8 min-w-[32px] shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-[#1CB0F6] bg-[#DDF4FF]/50 px-2 text-[#1899D6] transition-colors hover:bg-[#DDF4FF] dark:bg-[#163447]/60 dark:text-[#84D8FF]"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>

      {/* Active Question Card */}
      <div className="space-y-3 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3.5 dark:border-[#2B3F49] dark:bg-[#1C2C33] sm:p-4">
        {/* Type Pills + Delete */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {QUESTION_TYPE_OPTIONS.map((opt) => {
                const selected = activeQuestion.type === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    title={opt.label}
                    onClick={() => handleTypeChange(opt.value)}
                    className={`rounded-lg border-2 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.04em] transition-colors ${
                      selected
                        ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]'
                        : 'border-[#E5E5E5] bg-white text-[#777777] hover:text-[#4B4B4B] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#9BB0BC] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {questions.length > 1 && (
              <button
                type="button"
                onClick={() => handleDeleteQuestion(safeIndex)}
                aria-label={`Delete question ${safeIndex + 1}`}
                title="Delete question"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-extrabold text-[#EA2B2B] transition-colors hover:bg-[#FFDFE0] dark:text-[#FF7A7A] dark:hover:bg-[#3B191B]"
              >
                <Trash2 className="h-4 w-4" strokeWidth={2.5} />
                <span className="hidden sm:inline">Delete</span>
              </button>
            )}
          </div>
          {activeTypeMeta && (
            <p className="text-[11px] font-semibold text-[#777777] dark:text-[#9BB0BC]">
              {activeTypeMeta.hint}
            </p>
          )}
        </div>

        {/* Question Prompt */}
        <div>
          <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
            Question {safeIndex + 1}
          </label>
          <textarea
            rows={2}
            value={activeQuestion.question}
            onChange={(e) => updateQuestion(safeIndex, { question: e.target.value })}
            placeholder={`Enter question ${safeIndex + 1}...`}
            className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-semibold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#F1F5F9]"
          />
          {activeQuestion.type === 'modified_true_false' && (
            <p className="mt-1 text-[11px] font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Tip: Wrap the underlined phrase in <code className="font-mono">__double underscores__</code>.
            </p>
          )}
        </div>

        {/* Answer */}
        <div>
          <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
            {activeQuestion.type === 'enumeration' ? `Answer Items (${enumItems.length})` : 'Answer'}
          </label>
          {activeQuestion.type === 'true_false' ? (
            <div className="grid grid-cols-2 gap-2">
              {(['True', 'False'] as const).map((tf) => {
                const selected = activeQuestion.answer === tf;
                return (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => {
                      playClick();
                      updateQuestion(safeIndex, { answer: tf });
                    }}
                    className={`rounded-xl border-2 py-2 text-xs font-extrabold uppercase tracking-[0.04em] transition-colors ${
                      selected
                        ? 'border-[#58CC02] bg-[#D7FFB8] text-[#58A700] dark:border-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]'
                        : 'border-[#E5E5E5] bg-white text-[#777777] hover:text-[#4B4B4B] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#9BB0BC]'
                    }`}
                  >
                    {tf}
                  </button>
                );
              })}
            </div>
          ) : activeQuestion.type === 'modified_true_false' ? (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                {(['True', 'False'] as const).map((tf) => {
                  const selected = mtfVerdict === tf;
                  return (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => {
                        playClick();
                        updateQuestion(safeIndex, {
                          answer: tf === 'True' ? 'True' : `False | ${mtfReplacement}`,
                        });
                      }}
                      className={`rounded-xl border-2 py-2 text-xs font-extrabold uppercase tracking-[0.04em] transition-colors ${
                        selected
                          ? 'border-[#58CC02] bg-[#D7FFB8] text-[#58A700] dark:border-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]'
                          : 'border-[#E5E5E5] bg-white text-[#777777] hover:text-[#4B4B4B] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#9BB0BC]'
                      }`}
                    >
                      {tf}
                    </button>
                  );
                })}
              </div>
              {mtfVerdict === 'False' && (
                <div>
                  <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
                    Correct Replacement Term
                  </label>
                  <input
                    type="text"
                    value={mtfReplacement}
                    onChange={(e) =>
                      updateQuestion(safeIndex, {
                        answer: `False | ${e.target.value}`,
                      })
                    }
                    placeholder="e.g., Mitochondria"
                    className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-semibold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#F1F5F9]"
                  />
                </div>
              )}
            </div>
          ) : activeQuestion.type === 'enumeration' ? (
            <div className="space-y-2">
              {enumItems.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#DDF4FF] text-xs font-extrabold text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => {
                      const next = [...enumItems];
                      next[idx] = e.target.value;
                      updateQuestion(safeIndex, { answer: next.join(' | ') });
                    }}
                    placeholder={`Item ${idx + 1}`}
                    className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-semibold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#F1F5F9]"
                  />
                  {enumItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        const next = enumItems.filter((_, i) => i !== idx);
                        updateQuestion(safeIndex, { answer: next.join(' | ') });
                      }}
                      aria-label={`Remove item ${idx + 1}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white text-[#EA2B2B] transition-colors hover:bg-[#FFDFE0] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#FF7A7A] dark:hover:bg-[#3B191B]"
                    >
                      <X className="h-4 w-4" strokeWidth={2.5} />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  playClick();
                  updateQuestion(safeIndex, { answer: [...enumItems, ''].join(' | ') });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-dashed border-[#1CB0F6] bg-[#DDF4FF]/50 px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#1899D6] transition-colors hover:bg-[#DDF4FF] dark:bg-[#163447]/60 dark:text-[#84D8FF]"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                <span>Add Item</span>
              </button>
            </div>
          ) : (
            <input
              type="text"
              value={activeQuestion.answer}
              onChange={(e) => updateQuestion(safeIndex, { answer: e.target.value })}
              placeholder={answerPlaceholder}
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-semibold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#F1F5F9]"
            />
          )}
        </div>

        {/* Distractors for MC & Identification */}
        {(activeQuestion.type === 'multiple_choice' ||
          activeQuestion.type === 'identification') && (
          <div className="space-y-1.5">
            <label className="block text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
              Wrong Choices{' '}
              {activeQuestion.type === 'identification' ? '(Optional, enables MC conversion)' : ''}
            </label>
            <div className="grid gap-1.5 sm:grid-cols-3">
              {(['distractor_1', 'distractor_2', 'distractor_3'] as const).map((key, idx) => (
                <input
                  key={key}
                  type="text"
                  value={activeQuestion[key]}
                  onChange={(e) => updateQuestion(safeIndex, { [key]: e.target.value })}
                  placeholder={`Wrong choice ${idx + 1}`}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-xs font-semibold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#F1F5F9]"
                />
              ))}
            </div>
          </div>
        )}

        {/* Explanation */}
        <div>
          <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
            Explanation (Optional)
          </label>
          <input
            type="text"
            value={activeQuestion.explanation}
            onChange={(e) => updateQuestion(safeIndex, { explanation: e.target.value })}
            placeholder="Why is this the answer?"
            className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-xs font-semibold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#F1F5F9]"
          />
        </div>
      </div>

      {/* Prev / Next Navigation */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={safeIndex === 0}
          onClick={() => {
            playClick();
            setActiveIndex((i) => Math.max(0, i - 1));
          }}
          className="inline-flex items-center gap-1 rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] transition-colors hover:bg-[#F7F7F7] disabled:opacity-40 dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
          <span>Prev</span>
        </button>

        <span className="text-xs font-bold text-[#777777] dark:text-[#9BB0BC]">
          Question {safeIndex + 1} of {questions.length}
        </span>

        <button
          type="button"
          disabled={safeIndex >= questions.length - 1}
          onClick={() => {
            playClick();
            setActiveIndex((i) => Math.min(questions.length - 1, i + 1));
          }}
          className="inline-flex items-center gap-1 rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] transition-colors hover:bg-[#F7F7F7] disabled:opacity-40 dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
