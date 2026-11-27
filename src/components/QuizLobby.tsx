'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckSquare, Flame, Heart, Play, Shuffle, ShieldCheck, Zap } from 'lucide-react';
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
    color: 'text-[#1899D6]',
  },
  {
    id: 'end',
    title: 'Check at the End',
    desc: 'Exam mode — no hints until you finish all questions.',
    icon: CheckSquare,
    color: 'text-[#3F5783]',
  },
  {
    id: 'gamified',
    title: 'Gamified (Lives)',
    desc: '3 or 5 hearts + combo XP multipliers. 0 hearts = Game Over!',
    icon: Heart,
    color: 'text-[#FF4B4B]',
  },
];

const CONVERSION_OPTIONS: { id: FormatConversion; label: string }[] = [
  { id: 'original', label: 'Keep Original' },
  { id: 'all_mc', label: 'All Multiple Choice' },
  { id: 'all_id', label: 'All Identification' },
  { id: 'random_mix', label: 'Random Mix (MC / ID)' },
];

export function QuizLobby({
  deck,
  config,
  onChangeConfig,
  onStart,
}: QuizLobbyProps) {
  const typeCounts = useMemo(() => {
    return deck.questions.reduce(
      (acc, q) => {
        acc[q.type]++;
        return acc;
      },
      { multiple_choice: 0, identification: 0, enumeration: 0 } as Record<QuestionType, number>
    );
  }, [deck.questions]);

  const activeQuestionCount = useMemo(() => {
    return deck.questions.filter((q) => config.includedTypes.includes(q.type)).length;
  }, [deck.questions, config.includedTypes]);

  const toggleType = (t: QuestionType) => {
    playClick();
    const exists = config.includedTypes.includes(t);
    const nextTypes = exists
      ? config.includedTypes.filter((item) => item !== t)
      : [...config.includedTypes, t];
    onChangeConfig({ ...config, includedTypes: nextTypes });
  };

  return (
    <div className="mx-auto max-w-[680px] px-4 py-6 sm:py-10">
      {/* Back link */}
      <Link
        href="/"
        onClick={() => playClick()}
        className="mb-5 inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.05em] text-[#777777] hover:text-[#3F5783]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
        <span>Back to Decks</span>
      </Link>

      {/* Deck Hero */}
      <div className="tactile-card mb-6 flex items-center gap-5 p-5 sm:p-6">
        <img
          src="/images/penguin-standing.png"
          alt="Penguino ready"
          className="h-20 w-20 shrink-0 object-contain sm:h-24 sm:w-24"
        />
        <div className="min-w-0">
          <span className="inline-block rounded-full bg-[#E8EDF5] px-3 py-0.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#3F5783]">
            Pre-Quiz Lobby
          </span>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-[#3F5783] sm:text-3xl">
            {deck.title}
          </h1>
          <p className="mt-1 text-sm font-semibold text-[#777777]">
            {deck.questions.length} total questions · {activeQuestionCount} selected
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {/* 1. Checking Mode */}
        <section className="tactile-card p-5">
          <h2 className="mb-3 font-display text-lg font-bold text-[#4B4B4B]">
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
                  className={`tactile-btn flex flex-col items-start rounded-2xl border-2 p-4 text-left transition-colors ${
                    selected
                      ? 'border-[#84D8FF] bg-[#DDF4FF] shadow-[0_3px_0_#84D8FF]'
                      : 'border-[#E5E5E5] bg-white shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7]'
                  }`}
                >
                  <Icon className={`mb-2 h-6 w-6 ${mode.color}`} strokeWidth={2.5} />
                  <span className="font-display text-base font-bold text-[#4B4B4B]">
                    {mode.title}
                  </span>
                  <span className="mt-1 text-xs font-medium leading-snug text-[#777777]">
                    {mode.desc}
                  </span>
                </button>
              );
            })}
          </div>

          {config.checkingMode === 'gamified' && (
            <div className="mt-4 flex items-center justify-between rounded-xl border-2 border-[#FFDFE0] bg-[#FFDFE0]/50 px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#EA2B2B]">
                <Heart className="h-4 w-4 fill-[#FF4B4B] text-[#FF4B4B]" />
                <span>Starting Lives</span>
              </div>
              <div className="flex gap-2">
                {([3, 5] as const).map((lives) => (
                  <button
                    key={lives}
                    type="button"
                    onClick={() => {
                      playClick();
                      onChangeConfig({ ...config, livesCount: lives });
                    }}
                    className={`rounded-lg border-2 px-3 py-1 text-xs font-extrabold uppercase ${
                      config.livesCount === lives
                        ? 'border-[#FF4B4B] bg-[#FF4B4B] text-white'
                        : 'border-[#E5E5E5] bg-white text-[#4B4B4B]'
                    }`}
                  >
                    {lives} Hearts
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 2. Question Types & Format Conversion */}
        <section className="tactile-card space-y-5 p-5">
          <div>
            <h2 className="mb-3 font-display text-lg font-bold text-[#4B4B4B]">
              2. Question Types
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {(
                [
                  { id: 'multiple_choice', label: 'Multiple Choice' },
                  { id: 'identification', label: 'Identification' },
                  { id: 'enumeration', label: 'Enumeration' },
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
                    className={`flex items-center justify-between rounded-xl border-2 px-3.5 py-2.5 text-sm font-bold transition-colors ${
                      count === 0
                        ? 'cursor-not-allowed border-[#E5E5E5] bg-[#F7F7F7] text-[#AFAFAF]'
                        : checked
                        ? 'border-[#58CC02] bg-[#D7FFB8] text-[#58A700]'
                        : 'border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="rounded-full bg-white/80 px-2 py-0.5 text-xs font-extrabold">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-extrabold uppercase tracking-[0.04em] text-[#777777]">
              Format Conversion (MC ↔ Identification)
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {CONVERSION_OPTIONS.map((opt) => {
                const active = config.formatConversion === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      playClick();
                      onChangeConfig({ ...config, formatConversion: opt.id });
                    }}
                    className={`rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-bold transition-colors ${
                      active
                        ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6]'
                        : 'border-[#E5E5E5] bg-white text-[#4B4B4B] hover:bg-[#F7F7F7]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Additional Toggles */}
        <section className="tactile-card p-5">
          <h2 className="mb-3 font-display text-lg font-bold text-[#4B4B4B]">
            3. Quiz Options
          </h2>
          <div className="space-y-2.5">
            {[
              {
                key: 'strictMode' as const,
                label: 'Strict Checking (exact case & spelling for ID / Enum)',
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
              const enabled = config[toggle.key];
              return (
                <button
                  key={toggle.key}
                  type="button"
                  onClick={() => {
                    playClick();
                    onChangeConfig({ ...config, [toggle.key]: !enabled });
                  }}
                  className="flex w-full items-center justify-between rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-3 text-left transition-colors hover:bg-[#F7F7F7]"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5 text-[#3F5783]" strokeWidth={2.3} />
                    <span className="text-sm font-bold text-[#4B4B4B]">
                      {toggle.label}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-extrabold uppercase ${
                      enabled
                        ? 'bg-[#58CC02] text-white'
                        : 'bg-[#E5E5E5] text-[#777777]'
                    }`}
                  >
                    {enabled ? 'On' : 'Off'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Start CTA */}
        <button
          type="button"
          disabled={activeQuestionCount === 0}
          onClick={() => {
            playClick();
            onStart();
          }}
          className="tactile-btn flex w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-[#D9730D] bg-[#FF9428] py-4 text-base font-extrabold uppercase tracking-[0.06em] text-white shadow-[0_4px_0_#D9730D]"
        >
          <Play className="h-5 w-5 fill-white" />
          <span>Start Quiz ({activeQuestionCount} Questions)</span>
        </button>
      </div>
    </div>
  );
}
