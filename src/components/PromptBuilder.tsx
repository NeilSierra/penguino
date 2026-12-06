'use client';

import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, Copy, ExternalLink, FileUp, Loader2, Lock, Minus, Plus, X } from 'lucide-react';
import {
  DEFAULT_MASTER_PROMPT,
  PROMPT_QUESTION_MODE_LABELS,
  PROMPT_TERM_LABELS,
  QUESTION_TYPE_LABELS,
  buildPrompt,
  type PromptQuestionMode,
  type PromptTerm,
} from '@/lib/defaultPrompt';
import { useDelayedLoading } from '@/lib/useDelayedLoading';
import { playClick, playCorrect } from '@/lib/soundEffects';
import type { QuestionType } from '@/types/quiz';

const ALL_TYPES: QuestionType[] = [
  'multiple_choice',
  'identification',
  'enumeration',
  'true_false',
  'modified_true_false',
];

const ALL_TERMS: PromptTerm[] = ['none', 'prelim', 'midterm', 'finals'];
const ALL_MODES: PromptQuestionMode[] = ['terms_definitions', 'situational'];

const CHATBOT_LINKS = [
  {
    name: 'Gemini',
    url: 'https://gemini.google.com/app',
    accent:
      'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] shadow-[0_3px_0_#84D8FF] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF] dark:shadow-[0_3px_0_#1CB0F6]',
  },
  {
    name: 'Claude',
    url: 'https://claude.ai/new',
    accent:
      'border-[#FF9428] bg-[#FFF0DF] text-[#D9730D] shadow-[0_3px_0_#FF9428] dark:border-[#FF9428] dark:bg-[#2A2014] dark:text-[#FF9428] dark:shadow-[0_3px_0_#D9730D]',
  },
  {
    name: 'ChatGPT',
    url: 'https://chatgpt.com/',
    accent:
      'border-[#58CC02] bg-[#D7FFB8] text-[#58A700] shadow-[0_3px_0_#58CC02] dark:border-[#58CC02] dark:bg-[#1F3A14] dark:text-[#89E219] dark:shadow-[0_3px_0_#58A700]',
  },
  {
    name: 'DeepSeek',
    url: 'https://chat.deepseek.com/',
    accent:
      'border-[#CE82FF] bg-[#F3E5FF] text-[#A559D9] shadow-[0_3px_0_#CE82FF] dark:border-[#A559D9] dark:bg-[#281A36] dark:text-[#CE82FF] dark:shadow-[0_3px_0_#A559D9]',
  },
];

export function PromptBuilder() {
  const [topicOrNotes, setTopicOrNotes] = useState('');
  const [questionCount, setQuestionCount] = useState<number | 'max'>('max');
  const [term, setTerm] = useState<PromptTerm>('none');
  const [customCount, setCustomCount] = useState<string>('25');
  const [draftCustomCount, setDraftCustomCount] = useState<string>('25');
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [isCustomCount, setIsCustomCount] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>(ALL_TYPES);
  const [selectedModes, setSelectedModes] = useState<PromptQuestionMode[]>(ALL_MODES);
  const [copied, setCopied] = useState(false);
  const copyLoading = useDelayedLoading<'copy'>(150);

  const promptText = useMemo(
    () =>
      buildPrompt({
        template: DEFAULT_MASTER_PROMPT,
        count: questionCount,
        term,
        selectedTypes,
        questionModes: selectedModes,
        topicOrNotes,
      }),
    [questionCount, term, selectedTypes, selectedModes, topicOrNotes]
  );

  const handleToggleMode = (mode: PromptQuestionMode) => {
    playClick();
    const exists = selectedModes.includes(mode);
    if (exists && selectedModes.length === 1) return;
    const nextModes = exists
      ? selectedModes.filter((m) => m !== mode)
      : [...selectedModes, mode];
    setSelectedModes(nextModes);
  };

  const handleToggleType = (type: QuestionType) => {
    playClick();
    const exists = selectedTypes.includes(type);
    // Keep at least 1 type selected
    if (exists && selectedTypes.length === 1) return;

    const nextTypes = exists
      ? selectedTypes.filter((t) => t !== type)
      : [...selectedTypes, type];
    setSelectedTypes(nextTypes);
  };

  const handleSelectPresetCount = (count: number | 'max') => {
    playClick();
    setIsCustomCount(false);
    setQuestionCount(count);
  };

  const handleApplyCustomCount = () => {
    const parsed = parseInt(draftCustomCount, 10);
    if (Number.isNaN(parsed) || parsed < 1) return;
    const clamped = Math.min(200, parsed);
    playClick();
    setCustomCount(String(clamped));
    setIsCustomCount(true);
    setQuestionCount(clamped);
    setShowCustomModal(false);
  };

  const handleTopicChange = (nextTopic: string) => {
    setTopicOrNotes(nextTopic);
  };

  const handleCopy = async () => {
    if (copyLoading.isLoading()) return;
    copyLoading.start('copy');
    try {
      await navigator.clipboard.writeText(promptText);
      playCorrect();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      playClick();
    } finally {
      copyLoading.stop();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-bold text-[#3F5783] dark:text-[#84D8FF]">
          AI Prompt Builder
        </h1>
        <p className="mt-1 text-base font-medium text-[#777777] dark:text-[#9BB0BC]">
          Copy this prompt and upload your lecture notes, PPT, or topic to any AI chatbot.
        </p>
      </div>

      {/* Upload Reminder Callout */}
      <div className="flex flex-col items-start gap-1.5 rounded-2xl border-2 border-[#84D8FF] bg-[#DDF4FF]/70 px-4 py-3.5 text-xs font-semibold leading-relaxed text-[#1899D6] dark:border-[#1CB0F6]/50 dark:bg-[#163447] dark:text-[#84D8FF] sm:text-sm">
        <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.04em]">
          <FileUp className="h-4 w-4 shrink-0" strokeWidth={2.5} />
          <span>Tip</span>
        </div>
        <p className="min-w-0">
          Lecture notes, PowerPoint slides (PPT/PDF), or topic files can be uploaded directly to your AI chatbot alongside this prompt!
        </p>
      </div>

      {/* Controls Card */}
      <div className="tactile-card space-y-5 p-5 sm:p-6">
        {/* Number of Questions (Max Possible + Presets + Custom) */}
        <div>
          <label className="mb-2 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]">
            Number of Questions
          </label>
          <div className="grid grid-cols-2 gap-2.5 sm:inline-flex">
            <button
              type="button"
              onClick={() => handleSelectPresetCount('max')}
              className={`tactile-btn min-h-[44px] whitespace-nowrap rounded-xl border-2 px-3 py-2 text-[11px] font-extrabold uppercase tracking-[0.04em] transition-colors sm:px-4 sm:text-xs ${!isCustomCount && questionCount === 'max'
                ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] shadow-[0_2px_0_#84D8FF] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF] dark:shadow-[0_2px_0_#1CB0F6]'
                : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_2px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:hover:bg-[#243740] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_2px_0_#2B3F49]'
                }`}
            >
              Max Possible
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                setDraftCustomCount(customCount);
                setShowCustomModal(true);
              }}
              className={`tactile-btn min-h-[44px] whitespace-nowrap rounded-xl border-2 px-3 py-2 text-[11px] font-extrabold uppercase tracking-[0.04em] transition-colors sm:px-4 sm:text-xs ${isCustomCount
                ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] shadow-[0_2px_0_#84D8FF] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF] dark:shadow-[0_2px_0_#1CB0F6]'
                : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_2px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:hover:bg-[#243740] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_2px_0_#2B3F49]'
                }`}
            >
              {isCustomCount ? `Custom (${questionCount})` : 'Custom'}
            </button>
          </div>
        </div>

        {/* Term Dropdown */}
        <div>
          <label
            htmlFor="prompt-term-select"
            className="mb-2 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
          >
            Term
          </label>
          <div className="relative max-w-xs">
            <select
              id="prompt-term-select"
              value={term}
              onChange={(e) => {
                playClick();
                setTerm(e.target.value as PromptTerm);
              }}
              className="min-h-[44px] w-full appearance-none rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3.5 pr-10 text-sm font-bold text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
            >
              {ALL_TERMS.map((t) => (
                <option key={t} value={t}>
                  {PROMPT_TERM_LABELS[t]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777] dark:text-[#9BB0BC]"
              strokeWidth={2.5}
            />
          </div>
        </div>

        {/* Question Type Mix (Multi-select toggle buttons) */}
        <div>
          <label className="mb-2 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]">
            Question Type Mix (Select one or more)
          </label>
          <div className="grid grid-cols-1 gap-2 lg:flex lg:flex-wrap lg:gap-2.5">
            {ALL_TYPES.map((type) => {
              const active = selectedTypes.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleToggleType(type)}
                  className={`tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-xl border-2 px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] transition-colors lg:w-auto ${active
                    ? 'border-[#58CC02] bg-[#D7FFB8] text-[#58A700] shadow-[0_2px_0_#58CC02] dark:border-[#58CC02] dark:bg-[#1F3A14] dark:text-[#89E219] dark:shadow-[0_2px_0_#58A700]'
                    : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_2px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:hover:bg-[#243740] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_2px_0_#2B3F49]'
                    }`}
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded border-2 ${active
                      ? 'border-[#58A700] bg-[#58CC02] text-white dark:border-[#255C12] dark:bg-[#36821B]'
                      : 'border-[#AFAFAF] bg-transparent'
                      }`}
                  >
                    {active && <Check className="h-3 w-3" strokeWidth={3.5} />}
                  </span>
                  <span>{QUESTION_TYPE_LABELS[type]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Mode (Terms & Definitions / Situational) */}
        <div>
          <label className="mb-2 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]">
            Question Mode (Select one or both)
          </label>
          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
            {ALL_MODES.map((mode) => {
              const active = selectedModes.includes(mode);
              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleToggleMode(mode)}
                  className={`tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-xl border-2 px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] transition-colors sm:w-auto ${
                    active
                      ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] shadow-[0_2px_0_#84D8FF] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF] dark:shadow-[0_2px_0_#1CB0F6]'
                      : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_2px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_2px_0_#2B3F49] dark:hover:bg-[#243740]'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded border-2 ${
                      active
                        ? 'border-[#1899D6] bg-[#1CB0F6] text-white dark:border-[#1CB0F6] dark:bg-[#1CB0F6]'
                        : 'border-[#AFAFAF] bg-transparent'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" strokeWidth={3.5} />}
                  </span>
                  <span>{PROMPT_QUESTION_MODE_LABELS[mode]}</span>
                </button>
              );
            })}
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
            onChange={(e) => handleTopicChange(e.target.value)}
            placeholder="Optional: Add extra instructions, paste notes, or leave blank if you are uploading your lecture notes / PPT directly to the AI..."
            className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3.5 text-sm font-medium text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:placeholder-[#637985] dark:focus:bg-[#131F24]"
          />
        </div>
      </div>

      {/* Live Read-Only Prompt */}
      <div className="tactile-card space-y-4 p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                Master Prompt
              </h2>
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#F7F7F7] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:bg-[#1C2C33] dark:text-[#9BB0BC]">
                <Lock className="h-3 w-3" strokeWidth={2.5} />
                Read-only
              </span>
            </div>
            <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Automatically updates whenever you change the controls above.
            </p>
          </div>

          <button
            type="button"
            disabled={copyLoading.isLoading()}
            onClick={() => void handleCopy()}
            className={`tactile-btn flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] text-white sm:px-5 ${copied
              ? 'border-[#58A700] bg-[#58CC02] shadow-[0_3px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_3px_0_#255C12]'
              : 'border-[#D9730D] bg-[#FF9428] shadow-[0_3px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_3px_0_#8F460A]'
              }`}
          >
            {copyLoading.showSpinner('copy') ? (
              <>
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" strokeWidth={2.5} />
                <span>Copying...</span>
              </>
            ) : copied ? (
              <>
                <Check className="h-4 w-4 shrink-0" strokeWidth={3} />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                <span>Copy Prompt</span>
              </>
            )}
          </button>
        </div>

        <textarea
          aria-label="Read-only AI master prompt"
          readOnly
          aria-readonly="true"
          rows={15}
          value={promptText}
          className="w-full cursor-default rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 font-mono text-xs leading-relaxed text-[#4B4B4B] outline-none dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]"
        />
      </div>

      {/* Chatbot Quick-Launch Links */}
      <div className="tactile-card p-5 sm:p-6">
        <h3 className="mb-1 font-display text-lg font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
          Open in AI Chatbot
        </h3>
        <p className="mb-4 text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
          Copy the prompt above, open your favorite chatbot below, and attach your lecture notes or PPT.
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          {CHATBOT_LINKS.map((bot) => (
            <a
              key={bot.name}
              href={bot.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playClick()}
              className={`tactile-btn flex min-w-0 items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-3 text-xs font-extrabold uppercase tracking-[0.04em] sm:px-4 sm:text-sm ${bot.accent}`}
            >
              <span className="truncate">{bot.name}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" strokeWidth={2.5} />
            </a>
          ))}
        </div>
      </div>

      {/* Custom Question Count Modal */}
      {showCustomModal && (
        <div
          onClick={() => setShowCustomModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#042C60]/55 p-4 backdrop-blur-[2px]"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="custom-count-title"
            onClick={(e) => e.stopPropagation()}
            className="animate-pop w-full max-w-xs rounded-[20px] border-2 border-[#E5E5E5] bg-white p-5 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49]"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h3
                id="custom-count-title"
                className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]"
              >
                Custom Questions
              </h3>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowCustomModal(false);
                }}
                aria-label="Close"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#777777] hover:bg-[#F7F7F7] dark:text-[#9BB0BC] dark:hover:bg-[#1C2C33]"
              >
                <X className="h-5 w-5" strokeWidth={2.5} />
              </button>
            </div>

            <label
              htmlFor="custom-count-input"
              className="mb-2 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]"
            >
              Number of questions (1–200)
            </label>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Decrease question count"
                onClick={() => {
                  playClick();
                  const cur = parseInt(draftCustomCount, 10) || 1;
                  setDraftCustomCount(String(Math.max(1, cur - 1)));
                }}
                className="tactile-btn flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]"
              >
                <Minus className="h-5 w-5" strokeWidth={2.5} />
              </button>
              <input
                id="custom-count-input"
                type="number"
                min={1}
                max={200}
                autoFocus
                value={draftCustomCount}
                onChange={(e) => setDraftCustomCount(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleApplyCustomCount();
                  } else if (e.key === 'Escape') {
                    setShowCustomModal(false);
                  }
                }}
                className="h-12 min-w-0 flex-1 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 text-center text-lg font-extrabold text-[#4B4B4B] outline-none [appearance:textfield] focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <button
                type="button"
                aria-label="Increase question count"
                onClick={() => {
                  playClick();
                  const cur = parseInt(draftCustomCount, 10) || 0;
                  setDraftCustomCount(String(Math.min(200, cur + 1)));
                }}
                className="tactile-btn flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]"
              >
                <Plus className="h-5 w-5" strokeWidth={2.5} />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowCustomModal(false);
                }}
                className="tactile-btn min-h-[44px] whitespace-nowrap rounded-xl border-2 border-[#E5E5E5] bg-white px-3 text-xs font-extrabold uppercase text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  Number.isNaN(parseInt(draftCustomCount, 10)) ||
                  parseInt(draftCustomCount, 10) < 1
                }
                onClick={handleApplyCustomCount}
                className="tactile-btn min-h-[44px] whitespace-nowrap rounded-xl border-2 border-[#58A700] bg-[#58CC02] px-3 text-xs font-extrabold uppercase text-white shadow-[0_3px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_3px_0_#255C12]"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
