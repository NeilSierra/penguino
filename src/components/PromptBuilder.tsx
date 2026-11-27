'use client';

import React, { useEffect, useState } from 'react';
import { Check, Copy, RotateCcw, Sparkles } from 'lucide-react';
import {
  DEFAULT_MASTER_PROMPT,
  TYPE_MIX_LABELS,
  buildPrompt,
  type TypeMixOption,
} from '@/lib/defaultPrompt';
import { getSavedPrompt, resetPrompt, savePrompt } from '@/lib/storage';
import { playClick, playCorrect } from '@/lib/soundEffects';

export function PromptBuilder() {
  const [topicOrNotes, setTopicOrNotes] = useState('');
  const [questionCount, setQuestionCount] = useState<number>(15);
  const [typeMix, setTypeMix] = useState<TypeMixOption>('balanced');
  const [promptText, setPromptText] = useState(DEFAULT_MASTER_PROMPT);
  const [customEdited, setCustomEdited] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load persisted prompt on mount
  useEffect(() => {
    const saved = getSavedPrompt();
    if (saved !== DEFAULT_MASTER_PROMPT) {
      setPromptText(saved);
      setCustomEdited(true);
    } else {
      setPromptText(
        buildPrompt({
          template: DEFAULT_MASTER_PROMPT,
          count: 15,
          typeMix: 'balanced',
          topicOrNotes: '',
        })
      );
    }
  }, []);

  const handleControlChange = (
    nextTopic: string,
    nextCount: number,
    nextMix: TypeMixOption
  ) => {
    setTopicOrNotes(nextTopic);
    setQuestionCount(nextCount);
    setTypeMix(nextMix);

    if (!customEdited) {
      const updated = buildPrompt({
        template: DEFAULT_MASTER_PROMPT,
        count: nextCount,
        typeMix: nextMix,
        topicOrNotes: nextTopic,
      });
      setPromptText(updated);
      savePrompt(updated);
    }
  };

  const handlePromptManualEdit = (value: string) => {
    setCustomEdited(true);
    setPromptText(value);
    savePrompt(value);
  };

  const handleReset = () => {
    playClick();
    resetPrompt();
    setCustomEdited(false);
    const rebuilt = buildPrompt({
      template: DEFAULT_MASTER_PROMPT,
      count: questionCount,
      typeMix,
      topicOrNotes,
    });
    setPromptText(rebuilt);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      playCorrect();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy
      playClick();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#3F5783]">
            AI Prompt Builder
          </h1>
          <p className="mt-1 text-base font-medium text-[#777777]">
            Customize this prompt, paste it into any AI chatbot, then import the CSV output.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start rounded-2xl border-2 border-[#E5E5E5] bg-[#FFF0DF] px-4 py-2 text-xs font-extrabold uppercase tracking-[0.04em] text-[#D9730D]">
          <Sparkles className="h-4 w-4" strokeWidth={2.5} />
          <span>7-Column CSV Ready</span>
        </div>
      </div>

      {/* Controls Card */}
      <div className="tactile-card space-y-5 p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="question-count"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B]"
            >
              Number of Questions
            </label>
            <div className="flex gap-2">
              {[10, 15, 20, 30].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    playClick();
                    handleControlChange(topicOrNotes, preset, typeMix);
                  }}
                  className={`flex-1 rounded-xl border-2 py-2 text-sm font-extrabold transition-colors ${
                    questionCount === preset
                      ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6]'
                      : 'border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="type-mix"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B]"
            >
              Question Type Mix
            </label>
            <select
              id="type-mix"
              value={typeMix}
              onChange={(e) => {
                playClick();
                handleControlChange(
                  topicOrNotes,
                  questionCount,
                  e.target.value as TypeMixOption
                );
              }}
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3.5 py-2.5 text-sm font-bold text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white"
            >
              {Object.entries(TYPE_MIX_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="topic-notes"
            className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B]"
          >
            Topic or Study Notes
          </label>
          <textarea
            id="topic-notes"
            rows={4}
            value={topicOrNotes}
            onChange={(e) =>
              handleControlChange(e.target.value, questionCount, typeMix)
            }
            placeholder="Paste lecture notes, a chapter summary, or a topic like 'Cellular Respiration & ATP Synthesis'..."
            className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3.5 text-sm font-medium text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white"
          />
        </div>
      </div>

      {/* Live Editable Prompt */}
      <div className="tactile-card space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#4B4B4B]">
              Master Prompt
            </h2>
            <p className="text-xs font-semibold text-[#777777]">
              {customEdited
                ? 'Custom edits active (saved locally). Click Reset to re-sync with controls.'
                : 'Auto-synced with your parameters above. You can also edit directly.'}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="tactile-btn flex items-center gap-1.5 rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.05em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7]"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={2.5} />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopy()}
              className={`tactile-btn flex items-center gap-1.5 rounded-xl border-2 px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.05em] text-white ${
                copied
                  ? 'border-[#58A700] bg-[#58CC02] shadow-[0_3px_0_#58A700]'
                  : 'border-[#D9730D] bg-[#FF9428] shadow-[0_3px_0_#D9730D]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" strokeWidth={3} />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" strokeWidth={2.5} />
                  <span>Copy Prompt</span>
                </>
              )}
            </button>
          </div>
        </div>

        <textarea
          aria-label="Editable AI master prompt"
          rows={15}
          value={promptText}
          onChange={(e) => handlePromptManualEdit(e.target.value)}
          className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 font-mono text-xs leading-relaxed text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white"
        />
      </div>
    </div>
  );
}
