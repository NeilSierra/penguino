'use client';

import React, { useEffect, useState } from 'react';
import { Check, Copy, FileUp, RotateCcw, Sparkles } from 'lucide-react';
import {
  DEFAULT_MASTER_PROMPT,
  TYPE_MIX_SHORT_LABELS,
  buildPrompt,
  type TypeMixOption,
} from '@/lib/defaultPrompt';
import { getSavedPrompt, resetPrompt, savePrompt } from '@/lib/storage';
import { playClick, playCorrect } from '@/lib/soundEffects';

const TYPE_MIX_OPTIONS: TypeMixOption[] = [
  'balanced',
  'mostly_mc',
  'mostly_id',
  'include_enum',
  'mc_only',
];

export function PromptBuilder() {
  const [topicOrNotes, setTopicOrNotes] = useState('');
  const [questionCount, setQuestionCount] = useState<number>(15);
  const [typeMix, setTypeMix] = useState<TypeMixOption>('balanced');
  const [promptText, setPromptText] = useState(DEFAULT_MASTER_PROMPT);
  const [customEdited, setCustomEdited] = useState(false);
  const [copied, setCopied] = useState(false);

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
      playClick();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#3F5783] dark:text-[#84D8FF]">
            AI Prompt Builder
          </h1>
          <p className="mt-1 text-base font-medium text-[#777777] dark:text-[#9BB0BC]">
            Copy this prompt and upload your lecture notes, PPT, or topic to any AI chatbot.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start rounded-2xl border-2 border-[#E5E5E5] bg-[#FFF0DF] px-4 py-2 text-xs font-extrabold uppercase tracking-[0.04em] text-[#D9730D] dark:border-[#2B3F49] dark:bg-[#2A2014] dark:text-[#FF9428]">
          <Sparkles className="h-4 w-4" strokeWidth={2.5} />
          <span>7-Column CSV Ready</span>
        </div>
      </div>

      {/* Upload Reminder Callout */}
      <div className="flex items-center gap-3 rounded-2xl border-2 border-[#84D8FF] bg-[#DDF4FF]/70 px-4 py-3 text-sm font-semibold text-[#1899D6] dark:border-[#1CB0F6]/50 dark:bg-[#163447] dark:text-[#84D8FF]">
        <FileUp className="h-5 w-5 shrink-0" strokeWidth={2.5} />
        <span>
          <strong>Tip:</strong> Lecture notes, PowerPoint slides (PPT/PDF), or topic files can be uploaded directly to your AI chatbot alongside this prompt!
        </span>
      </div>

      {/* Controls Card */}
      <div className="tactile-card space-y-5 p-5 sm:p-6">
        <div className="space-y-4">
          {/* Question Count Buttons */}
          <div>
            <label className="mb-2 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]">
              Number of Questions
            </label>
            <div className="grid grid-cols-4 gap-2 sm:max-w-md">
              {[10, 15, 20, 30].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    playClick();
                    handleControlChange(topicOrNotes, preset, typeMix);
                  }}
                  className={`tactile-btn rounded-xl border-2 py-2 text-sm font-extrabold transition-colors ${
                    questionCount === preset
                      ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] shadow-[0_2px_0_#84D8FF] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF] dark:shadow-[0_2px_0_#1CB0F6]'
                      : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_2px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_2px_0_#2B3F49]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Question Type Mix Buttons */}
          <div>
            <label className="mb-2 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]">
              Question Type Mix
            </label>
            <div className="flex flex-wrap gap-2">
              {TYPE_MIX_OPTIONS.map((option) => {
                const active = typeMix === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      playClick();
                      handleControlChange(topicOrNotes, questionCount, option);
                    }}
                    className={`tactile-btn rounded-xl border-2 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.04em] transition-colors ${
                      active
                        ? 'border-[#58CC02] bg-[#D7FFB8] text-[#58A700] shadow-[0_2px_0_#58CC02] dark:border-[#58CC02] dark:bg-[#1F3A14] dark:text-[#89E219] dark:shadow-[0_2px_0_#58A700]'
                        : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_2px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_2px_0_#2B3F49]'
                    }`}
                  >
                    {TYPE_MIX_SHORT_LABELS[option]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="topic-notes"
            className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
          >
            Additional Topic or Notes (Optional if uploading PPT / Lecture Notes)
          </label>
          <textarea
            id="topic-notes"
            rows={4}
            value={topicOrNotes}
            onChange={(e) =>
              handleControlChange(e.target.value, questionCount, typeMix)
            }
            placeholder="Optional: Add extra instructions, paste notes, or leave blank if you are uploading your lecture notes / PPT directly to the AI..."
            className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3.5 text-sm font-medium text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:placeholder-[#637985] dark:focus:bg-[#131F24]"
          />
        </div>
      </div>

      {/* Live Editable Prompt */}
      <div className="tactile-card space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
              Master Prompt
            </h2>
            <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
              {customEdited
                ? 'Custom edits active (saved locally). Click Reset to re-sync with controls.'
                : 'Auto-synced with your parameters above. You can also edit directly.'}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="tactile-btn flex items-center gap-1.5 rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.05em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49]"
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
          className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 font-mono text-xs leading-relaxed text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
        />
      </div>
    </div>
  );
}
