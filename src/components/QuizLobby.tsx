'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Check,
  CheckSquare,
  Flame,
  Heart,
  ListChecks,
  Minus,
  Play,
  Plus,
  ShieldCheck,
  Shuffle,
  SkipForward,
  X,
  Zap,
} from 'lucide-react';
import type {
  CheckingMode,
  FormatConversion,
  QuestionType,
  QuizConfig,
  QuizDeck,
} from '@/types/quiz';
import { playClick } from '@/lib/soundEffects';

interface QuizLobbyProps {
  deck: QuizDeck;
  config: QuizConfig;
  onChangeConfig: (next: QuizConfig) => void;
  onStart: () => void;
}

const MODE_OPTIONS: {
  id: CheckingMode;
  title: string;
  desc: string;
  icon: typeof Zap;
  color: string;
}[] = [
  {
    id: 'immediate',
    title: 'Check Immediately',
    desc: 'Instant feedback, sound, and explanation after each question.',
    icon: Zap,
    color: 'text-[#1899D6] dark:text-[#84D8FF]',
  },
  {
    id: 'end',
    title: 'Check at the End',
    desc: 'Exam mode — no hints until you finish all questions.',
    icon: CheckSquare,
    color: 'text-[#3F5783] dark:text-[#84D8FF]',
  },
  {
    id: 'gamified',
    title: 'Gamified (Lives)',
    desc: '3 or 5 hearts + combo streaks. 0 hearts = Game Over!',
    icon: Heart,
    color: 'text-[#FF4B4B]',
  },
];

const CONVERSION_OPTIONS: { id: 'original' | 'random_mix' | 'custom_mix'; label: string }[] = [
  { id: 'original', label: 'Original' },
  { id: 'random_mix', label: 'Random' },
  { id: 'custom_mix', label: 'Mix' },
];

export function QuizLobby({
  deck,
  config,
  onChangeConfig,
  onStart,
}: QuizLobbyProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [showLivesModal, setShowLivesModal] = useState(false);
  const [draftLives, setDraftLives] = useState(String(config.livesCount));
  const [showSkipModal, setShowSkipModal] = useState(false);
  const [draftSkips, setDraftSkips] = useState(
    typeof config.skipLimit === 'number' && config.skipLimit > 0 ? String(config.skipLimit) : '5'
  );
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [draftLimit, setDraftLimit] = useState(
    typeof config.questionLimit === 'number' && config.questionLimit > 0
      ? String(config.questionLimit)
      : '10'
  );

  const typeCounts = useMemo(() => {
    return deck.questions.reduce(
      (acc, q) => {
        acc[q.type]++;
        return acc;
      },
      {
        multiple_choice: 0,
        identification: 0,
        enumeration: 0,
        true_false: 0,
        modified_true_false: 0,
      } as Record<QuestionType, number>
    );
  }, [deck.questions]);

  const activeQuestionCount = useMemo(() => {
    return deck.questions.filter((q) => config.includedTypes.includes(q.type)).length;
  }, [deck.questions, config.includedTypes]);

  const effectiveQuestionCount = useMemo(() => {
    if (typeof config.questionLimit === 'number' && config.questionLimit > 0) {
      return Math.min(activeQuestionCount, config.questionLimit);
    }
    return activeQuestionCount;
  }, [activeQuestionCount, config.questionLimit]);

  const toggleType = (t: QuestionType) => {
    playClick();
    const exists = config.includedTypes.includes(t);
    const nextTypes = exists
      ? config.includedTypes.filter((item) => item !== t)
      : [...config.includedTypes, t];
    onChangeConfig({ ...config, includedTypes: nextTypes });
  };

  const rawFormat = config.formatConversion as string;
  const effectiveFormat =
    rawFormat === 'all_mc' || rawFormat === 'all_id' ? 'custom_mix' : rawFormat;
  const mixPercent =
    rawFormat === 'all_mc'
      ? 100
      : rawFormat === 'all_id'
      ? 0
      : ((config as QuizConfig & { mcMixPercent?: number }).mcMixPercent ?? 50);

  return (
    <div className="mx-auto max-w-[680px] px-4 py-6 pb-28 sm:py-10 sm:pb-32">
      {/* Back link */}
      <Link
        href="/"
        onClick={() => playClick()}
        className="mb-5 inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.05em] text-[#777777] hover:text-[#3F5783] dark:text-[#9BB0BC] dark:hover:text-[#84D8FF]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
        <span>Back to Decks</span>
      </Link>

      {/* Deck Hero */}
      <div className="tactile-card mb-6 flex flex-col items-center gap-4 p-5 text-center sm:flex-row sm:gap-5 sm:p-6 sm:text-left">
        <img
          src="/images/penguin-standing.png"
          alt="Penguino ready"
          className="h-20 w-20 shrink-0 object-contain sm:h-24 sm:w-24"
        />
        <div className="min-w-0 w-full">
          <span className="inline-block rounded-full bg-[#E8EDF5] px-3 py-0.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#3F5783] dark:bg-[#1E2E3B] dark:text-[#84D8FF]">
            Pre-Quiz Lobby
          </span>
          <h1 className="mt-1.5 break-words font-display text-2xl font-bold text-[#3F5783] dark:text-[#84D8FF] sm:text-3xl">
            {deck.title}
          </h1>
          <p className="mt-1 text-sm font-semibold text-[#777777] dark:text-[#9BB0BC]">
            {deck.questions.length} total questions · {activeQuestionCount} selected
          </p>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="mb-5 flex items-center gap-2">
        {[
          { num: 1 as const, label: '1. Mode' },
          { num: 2 as const, label: '2. Types' },
          { num: 3 as const, label: '3. Options' },
        ].map((s) => {
          const active = step === s.num;
          const completed = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                playClick();
                setStep(s.num);
              }}
              className={`flex-1 rounded-xl border-2 px-3 py-2 text-center text-xs font-extrabold uppercase tracking-[0.04em] transition-colors ${
                active
                  ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]'
                  : completed
                  ? 'border-[#58CC02] bg-[#D7FFB8] text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]'
                  : 'border-[#E5E5E5] bg-white text-[#777777] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC]'
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-6">
        {/* Step 1. Checking Mode & Lives */}
        {step === 1 && (
        <section className="tactile-card p-4 sm:p-5">
          <h2 className="mb-3 font-display text-lg font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
            1. Checking Mode
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {MODE_OPTIONS.map((mode) => {
              const Icon = mode.icon;
              const selected = config.checkingMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    playClick();
                    onChangeConfig({ ...config, checkingMode: mode.id });
                  }}
                  className={`tactile-btn flex min-w-0 flex-col items-start rounded-2xl border-2 p-4 text-left transition-colors ${
                    selected
                      ? 'border-[#84D8FF] bg-[#DDF4FF] shadow-[0_3px_0_#84D8FF] dark:border-[#1CB0F6] dark:bg-[#163447] dark:shadow-[0_3px_0_#1CB0F6]'
                      : 'border-[#E5E5E5] bg-white shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]'
                  }`}
                >
                  <Icon className={`mb-2 h-6 w-6 shrink-0 ${mode.color}`} strokeWidth={2.5} />
                  <span className="break-words font-display text-base font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                    {mode.title}
                  </span>
                  <span className="mt-1 break-words text-xs font-medium leading-snug text-[#777777] dark:text-[#9BB0BC]">
                    {mode.desc}
                  </span>
                </button>
              );
            })}
          </div>

          {config.checkingMode === 'gamified' && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#FFDFE0] bg-[#FFDFE0]/50 px-4 py-3 dark:border-[#5C2426] dark:bg-[#3B191B]/70">
              <div className="flex items-center gap-2 text-sm font-bold text-[#EA2B2B] dark:text-[#FF7A7A]">
                <Heart className="h-4 w-4 shrink-0 fill-[#FF4B4B] text-[#FF4B4B]" />
                <span>Starting Lives</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onChangeConfig({ ...config, livesCount: 3 });
                  }}
                  className={`rounded-lg border-2 px-3 py-1 text-xs font-extrabold uppercase ${
                    config.livesCount === 3
                      ? 'border-[#FF4B4B] bg-[#FF4B4B] text-white dark:border-[#BD3535] dark:bg-[#BD3535]'
                      : 'border-[#E5E5E5] bg-white text-[#4B4B4B] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]'
                  }`}
                >
                  3 Hearts
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setDraftLives(String(config.livesCount));
                    setShowLivesModal(true);
                  }}
                  className={`rounded-lg border-2 px-3 py-1 text-xs font-extrabold uppercase ${
                    config.livesCount !== 3
                      ? 'border-[#FF4B4B] bg-[#FF4B4B] text-white dark:border-[#BD3535] dark:bg-[#BD3535]'
                      : 'border-[#E5E5E5] bg-white text-[#4B4B4B] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]'
                  }`}
                >
                  {config.livesCount !== 3 ? `Custom (${config.livesCount})` : 'Custom'}
                </button>
              </div>
            </div>
          )}
        </section>
        )}

        {/* Step 2. Question Types & Format */}
        {step === 2 && (
        <section className="tactile-card space-y-5 p-4 sm:p-5">
          <div>
            <h2 className="mb-3 font-display text-lg font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
              2. Question Types & Format
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {(
                [
                  { id: 'multiple_choice', label: 'Multiple Choice' },
                  { id: 'identification', label: 'Identification' },
                  { id: 'enumeration', label: 'Enumeration' },
                  { id: 'true_false', label: 'True / False' },
                  { id: 'modified_true_false', label: 'Modified True / False' },
                ] as const
              ).map((item) => {
                const count = typeCounts[item.id];
                const checked = config.includedTypes.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={count === 0}
                    onClick={() => toggleType(item.id)}
                    className={`flex min-w-0 items-center justify-between gap-2 rounded-xl border-2 px-3.5 py-2.5 text-sm font-bold transition-colors ${
                      count === 0
                        ? 'cursor-not-allowed border-[#E5E5E5] bg-[#F7F7F7] text-[#AFAFAF] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#637985]'
                        : checked
                        ? 'border-[#58CC02] bg-[#D7FFB8] text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]'
                        : 'border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:hover:bg-[#243740]'
                    }`}
                  >
                    <span className="min-w-0 truncate">{item.label}</span>
                    <span className="shrink-0 rounded-full bg-white/80 px-2 py-0.5 text-xs font-extrabold dark:bg-[#131F24]/80">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
              Format Conversion (MC ↔ Identification)
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {CONVERSION_OPTIONS.map((opt) => {
                const active = effectiveFormat === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      playClick();
                      onChangeConfig({
                        ...config,
                        formatConversion: opt.id as FormatConversion,
                        ...(opt.id === 'custom_mix'
                          ? { mcMixPercent: mixPercent }
                          : {}),
                      } as QuizConfig);
                    }}
                    className={`min-w-0 rounded-xl border-2 px-3 py-2.5 text-center text-sm font-bold transition-colors ${
                      active
                        ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                        : 'border-[#E5E5E5] bg-white text-[#4B4B4B] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:hover:bg-[#243740]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {effectiveFormat === 'custom_mix' && (
              <div className="mt-3 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7]/60 p-3.5 dark:border-[#2B3F49] dark:bg-[#1C2C33]/60">
                <div className="mb-2 flex items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="text-[#1899D6] dark:text-[#84D8FF]">
                    MC: {mixPercent}%
                  </span>
                  <span className="text-[#777777] dark:text-[#9BB0BC]">
                    ID: {100 - mixPercent}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  aria-label="Multiple Choice vs Identification mix percentage"
                  value={mixPercent}
                  onChange={(e) => {
                    onChangeConfig({
                      ...config,
                      formatConversion: 'custom_mix' as FormatConversion,
                      mcMixPercent: Number(e.target.value),
                    } as QuizConfig);
                  }}
                  className="h-2 w-full cursor-pointer accent-[#1CB0F6]"
                />
              </div>
            )}
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={Boolean(config.convertMtfToTf)}
            onClick={() => {
              playClick();
              onChangeConfig({ ...config, convertMtfToTf: !config.convertMtfToTf });
            }}
            className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-3 text-left transition-colors hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:hover:bg-[#243740]"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <ArrowLeftRight
                className="h-5 w-5 shrink-0 text-[#3F5783] dark:text-[#84D8FF]"
                strokeWidth={2.3}
              />
              <span className="break-words text-sm font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                Use Modified True/False as True/False
              </span>
            </div>
            <span
              aria-hidden="true"
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border-2 transition-colors ${
                config.convertMtfToTf
                  ? 'border-[#58A700] bg-[#58CC02] dark:border-[#255C12] dark:bg-[#36821B]'
                  : 'border-[#D4D4D4] bg-[#E5E5E5] dark:border-[#3A515E] dark:bg-[#2B3F49]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-150 ${
                  config.convertMtfToTf ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </span>
          </button>

        </section>
        )}

        {/* Step 3. Quiz Options */}
        {step === 3 && (
        <section className="tactile-card space-y-5 p-4 sm:p-5">
          <h2 className="font-display text-lg font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
            3. Quiz Options
          </h2>

          <div className="space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
              Quiz Options
            </p>
            {[
              {
                key: 'strictMode' as const,
                label: 'Strict Checking (exact case & spelling for ID / Enum / Modified T/F)',
                icon: ShieldCheck,
              },
              {
                key: 'shuffleQuestions' as const,
                label: 'Shuffle Question Order',
                icon: Shuffle,
              },
              {
                key: 'shuffleChoices' as const,
                label: 'Shuffle Multiple Choice Options',
                icon: Flame,
              },
            ].map((toggle) => {
              const Icon = toggle.icon;
              const enabled = Boolean(config[toggle.key]);
              return (
                <button
                  key={toggle.key}
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => {
                    playClick();
                    onChangeConfig({ ...config, [toggle.key]: !enabled });
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-3 text-left transition-colors hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:hover:bg-[#243740]"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Icon
                      className="h-5 w-5 shrink-0 text-[#3F5783] dark:text-[#84D8FF]"
                      strokeWidth={2.3}
                    />
                    <span className="break-words text-sm font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                      {toggle.label}
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border-2 transition-colors ${
                      enabled
                        ? 'border-[#58A700] bg-[#58CC02] dark:border-[#255C12] dark:bg-[#36821B]'
                        : 'border-[#D4D4D4] bg-[#E5E5E5] dark:border-[#3A515E] dark:bg-[#2B3F49]'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-150 ${
                        enabled ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
              Skips & Question Limit
            </p>
            {/* Skip Allowance */}
            <div className="rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7]/60 p-3.5 dark:border-[#2B3F49] dark:bg-[#1C2C33]/60">
              <div className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]">
                <SkipForward className="h-4 w-4 text-[#1899D6] dark:text-[#84D8FF]" />
                <span>Question Skips (Moves question to end)</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 0, label: 'No' },
                    { id: 3, label: '3 Skips' },
                    { id: 'unlimited', label: 'Unlimited' },
                  ] as const
                ).map((opt) => {
                  const active = config.skipLimit === opt.id;
                  return (
                    <button
                      key={String(opt.id)}
                      type="button"
                      onClick={() => {
                        playClick();
                        onChangeConfig({ ...config, skipLimit: opt.id });
                      }}
                      className={`rounded-lg border-2 px-3 py-1.5 text-xs font-extrabold uppercase ${
                        active
                          ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]'
                          : 'border-[#E5E5E5] bg-white text-[#4B4B4B] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setDraftSkips(
                      typeof config.skipLimit === 'number' && config.skipLimit > 0
                        ? String(config.skipLimit)
                        : '5'
                    );
                    setShowSkipModal(true);
                  }}
                  className={`rounded-lg border-2 px-3 py-1.5 text-xs font-extrabold uppercase ${
                    typeof config.skipLimit === 'number' &&
                    config.skipLimit !== 0 &&
                    config.skipLimit !== 3
                      ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]'
                      : 'border-[#E5E5E5] bg-white text-[#4B4B4B] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]'
                  }`}
                >
                  {typeof config.skipLimit === 'number' &&
                  config.skipLimit !== 0 &&
                  config.skipLimit !== 3
                    ? `Custom (${config.skipLimit})`
                    : 'Custom'}
                </button>
              </div>
            </div>

            {/* Question Amount (All vs Custom) */}
            <div className="rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7]/60 p-3.5 dark:border-[#2B3F49] dark:bg-[#1C2C33]/60">
              <div className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]">
                <ListChecks className="h-4 w-4 text-[#1899D6] dark:text-[#84D8FF]" />
                <span>Questions to Quiz</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onChangeConfig({ ...config, questionLimit: 'all' });
                  }}
                  className={`rounded-lg border-2 px-3 py-1.5 text-xs font-extrabold uppercase ${
                    !config.questionLimit || config.questionLimit === 'all'
                      ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]'
                      : 'border-[#E5E5E5] bg-white text-[#4B4B4B] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]'
                  }`}
                >
                  All ({activeQuestionCount})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setDraftLimit(
                      typeof config.questionLimit === 'number' && config.questionLimit > 0
                        ? String(config.questionLimit)
                        : String(Math.min(10, Math.max(1, activeQuestionCount)))
                    );
                    setShowLimitModal(true);
                  }}
                  className={`rounded-lg border-2 px-3 py-1.5 text-xs font-extrabold uppercase ${
                    typeof config.questionLimit === 'number'
                      ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]'
                      : 'border-[#E5E5E5] bg-white text-[#4B4B4B] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]'
                  }`}
                >
                  {typeof config.questionLimit === 'number'
                    ? `Custom (${Math.min(activeQuestionCount, config.questionLimit)})`
                    : 'Custom'}
                </button>
              </div>
            </div>
          </div>
        </section>
        )}

      </div>

      {/* Fixed Bottom Wizard Navigation / Start CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[#E5E5E5] bg-white/95 px-4 py-3.5 backdrop-blur-sm dark:border-[#2B3F49] dark:bg-[#131F24]/95">
        <div className="mx-auto flex max-w-[680px] items-center gap-3">
          {step > 1 && (
            <button
              type="button"
              onClick={() => {
                playClick();
                setStep((s) => (s === 3 ? 2 : 1));
              }}
              className="tactile-btn flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-[#E5E5E5] bg-white px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-[#4B4B4B] shadow-[0_4px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_4px_0_#2B3F49]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
              <span>Back</span>
            </button>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => {
                playClick();
                setStep((s) => (s === 1 ? 2 : 3));
              }}
              className="tactile-btn flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-[#1177A8] bg-[#1899D6] py-3.5 text-base font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#1177A8] hover:bg-[#1589C0] dark:border-[#0E5D85] dark:bg-[#147EB0] dark:shadow-[0_4px_0_#0E5D85]"
            >
              <span>Next</span>
              <ArrowRight className="h-5 w-5" strokeWidth={2.5} />
            </button>
          ) : (
            <button
              type="button"
              disabled={activeQuestionCount === 0}
              onClick={() => {
                playClick();
                onStart();
              }}
              className="tactile-btn flex min-h-[52px] flex-1 items-center justify-center gap-2.5 rounded-2xl border-2 border-[#D9730D] bg-[#FF9428] py-3.5 text-base font-extrabold uppercase tracking-[0.06em] text-white shadow-[0_4px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_4px_0_#8F460A]"
            >
              <Play className="h-5 w-5 fill-white" />
              <span>Start Quiz ({effectiveQuestionCount} Qs)</span>
            </button>
          )}
        </div>
      </div>

      {/* Custom Lives Modal */}
      {showLivesModal && (
        <div
          onClick={() => setShowLivesModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#042C60]/55 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-pop w-full max-w-sm rounded-[20px] border-2 border-[#E5E5E5] bg-white p-5 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49]"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
                Custom Starting Lives
              </h3>
              <button
                type="button"
                onClick={() => setShowLivesModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#777777] hover:bg-[#F7F7F7] dark:text-[#9BB0BC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mb-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const n = Math.max(1, (parseInt(draftLives, 10) || 3) - 1);
                  setDraftLives(String(n));
                }}
                className="tactile-btn flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                min={1}
                max={99}
                value={draftLives}
                onChange={(e) => setDraftLives(e.target.value)}
                className="h-11 flex-1 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] text-center font-display text-lg font-bold outline-none focus:border-[#1CB0F6] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]"
              />
              <button
                type="button"
                onClick={() => {
                  const n = Math.min(99, (parseInt(draftLives, 10) || 3) + 1);
                  setDraftLives(String(n));
                }}
                className="tactile-btn flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowLivesModal(false)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-[#E5E5E5] py-2.5 text-xs font-extrabold uppercase text-[#777777] dark:border-[#2B3F49] dark:text-[#9BB0BC]"
              >
                <X className="h-4 w-4" strokeWidth={2.5} />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const parsed = parseInt(draftLives, 10);
                  if (!Number.isNaN(parsed) && parsed >= 1) {
                    onChangeConfig({ ...config, livesCount: Math.min(99, parsed) });
                    setShowLivesModal(false);
                  }
                }}
                className="tactile-btn flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-[#58A700] bg-[#58CC02] py-2.5 text-xs font-extrabold uppercase text-white shadow-[0_3px_0_#58A700]"
              >
                <Check className="h-4 w-4" strokeWidth={2.5} />
                <span>Apply</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Skips Modal */}
      {showSkipModal && (
        <div
          onClick={() => setShowSkipModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#042C60]/55 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-pop w-full max-w-sm rounded-[20px] border-2 border-[#E5E5E5] bg-white p-5 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49]"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
                Custom Skip Limit
              </h3>
              <button
                type="button"
                onClick={() => setShowSkipModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#777777] hover:bg-[#F7F7F7] dark:text-[#9BB0BC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mb-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const n = Math.max(1, (parseInt(draftSkips, 10) || 3) - 1);
                  setDraftSkips(String(n));
                }}
                className="tactile-btn flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                min={1}
                max={99}
                value={draftSkips}
                onChange={(e) => setDraftSkips(e.target.value)}
                className="h-11 flex-1 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] text-center font-display text-lg font-bold outline-none focus:border-[#1CB0F6] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]"
              />
              <button
                type="button"
                onClick={() => {
                  const n = Math.min(99, (parseInt(draftSkips, 10) || 3) + 1);
                  setDraftSkips(String(n));
                }}
                className="tactile-btn flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowSkipModal(false)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-[#E5E5E5] py-2.5 text-xs font-extrabold uppercase text-[#777777] dark:border-[#2B3F49] dark:text-[#9BB0BC]"
              >
                <X className="h-4 w-4" strokeWidth={2.5} />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const parsed = parseInt(draftSkips, 10);
                  if (!Number.isNaN(parsed) && parsed >= 1) {
                    onChangeConfig({ ...config, skipLimit: Math.min(99, parsed) });
                    setShowSkipModal(false);
                  }
                }}
                className="tactile-btn flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-[#58A700] bg-[#58CC02] py-2.5 text-xs font-extrabold uppercase text-white shadow-[0_3px_0_#58A700]"
              >
                <Check className="h-4 w-4" strokeWidth={2.5} />
                <span>Apply</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Question Amount Modal */}
      {showLimitModal && (
        <div
          onClick={() => setShowLimitModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#042C60]/55 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-pop w-full max-w-sm rounded-[20px] border-2 border-[#E5E5E5] bg-white p-5 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49]"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
                Custom Question Amount
              </h3>
              <button
                type="button"
                onClick={() => setShowLimitModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#777777] hover:bg-[#F7F7F7] dark:text-[#9BB0BC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mb-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const n = Math.max(1, (parseInt(draftLimit, 10) || 10) - 1);
                  setDraftLimit(String(n));
                }}
                className="tactile-btn flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                min={1}
                max={Math.max(1, activeQuestionCount)}
                value={draftLimit}
                onChange={(e) => setDraftLimit(e.target.value)}
                className="h-11 flex-1 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] text-center font-display text-lg font-bold outline-none focus:border-[#1CB0F6] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]"
              />
              <button
                type="button"
                onClick={() => {
                  const n = Math.min(
                    Math.max(1, activeQuestionCount),
                    (parseInt(draftLimit, 10) || 10) + 1
                  );
                  setDraftLimit(String(n));
                }}
                className="tactile-btn flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowLimitModal(false)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-[#E5E5E5] py-2.5 text-xs font-extrabold uppercase text-[#777777] dark:border-[#2B3F49] dark:text-[#9BB0BC]"
              >
                <X className="h-4 w-4" strokeWidth={2.5} />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const parsed = parseInt(draftLimit, 10);
                  if (!Number.isNaN(parsed) && parsed >= 1) {
                    onChangeConfig({
                      ...config,
                      questionLimit: Math.min(Math.max(1, activeQuestionCount), parsed),
                    });
                    setShowLimitModal(false);
                  }
                }}
                className="tactile-btn flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-[#58A700] bg-[#58CC02] py-2.5 text-xs font-extrabold uppercase text-white shadow-[0_3px_0_#58A700]"
              >
                <Check className="h-4 w-4" strokeWidth={2.5} />
                <span>Apply</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
