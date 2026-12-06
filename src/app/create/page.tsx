'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Link2, PenLine, Sparkles, Upload } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { CsvImporter } from '@/components/CsvImporter';
import { PromptBuilder } from '@/components/PromptBuilder';
import { QuizMaker } from '@/components/QuizMaker';
import { extractShareCode } from '@/lib/shareService';
import { playClick } from '@/lib/soundEffects';
import { getAttempts, getUserStats } from '@/lib/storage';
import type { QuizAttempt, UserStats } from '@/types/quiz';

type CreateTab = 'maker' | 'import' | 'prompt';

export default function CreatePage() {
  const router = useRouter();
  const [tab, setTab] = useState<CreateTab>('maker');
  const [shareInput, setShareInput] = useState('');
  const [shareError, setShareError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [stats, setStats] = useState<UserStats>({
    bestStreak: 0,
    quizzesCompleted: 0,
  });

  const refreshStats = () => {
    setAttempts(getAttempts());
    setStats(getUserStats());
  };

  useEffect(() => {
    refreshStats();
    const params = new URLSearchParams(window.location.search);
    const t = params.get('tab');
    if (t === 'import' || t === 'prompt' || t === 'maker') {
      setTab(t);
    }
  }, []);

  return (
    <AppShell stats={stats} recentAttempts={attempts}>
      <div className="space-y-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#3F5783] dark:text-[#84D8FF] sm:text-3xl">
              Create Quiz
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Build a quiz from scratch, import JSON/CSV, or generate one with AI.
            </p>
          </div>

          <div className="grid w-full grid-cols-3 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-1 dark:border-[#2B3F49] dark:bg-[#1C2C33] sm:inline-flex sm:w-auto">
            <button
              type="button"
              onClick={() => {
                playClick();
                setTab('maker');
              }}
              className={`flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-[11px] font-extrabold uppercase tracking-[0.04em] transition-colors sm:px-3.5 sm:text-xs ${
                tab === 'maker'
                  ? 'bg-white text-[#58A700] shadow-sm dark:bg-[#131F24] dark:text-[#89E219]'
                  : 'text-[#777777] hover:text-[#4B4B4B] dark:text-[#9BB0BC] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <PenLine className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>Quiz Maker</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                setTab('import');
              }}
              className={`flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-[11px] font-extrabold uppercase tracking-[0.04em] transition-colors sm:px-3.5 sm:text-xs ${
                tab === 'import'
                  ? 'bg-white text-[#D9730D] shadow-sm dark:bg-[#131F24] dark:text-[#FF9428]'
                  : 'text-[#777777] hover:text-[#4B4B4B] dark:text-[#9BB0BC] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <Upload className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>Import</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                setTab('prompt');
              }}
              className={`flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-[11px] font-extrabold uppercase tracking-[0.04em] transition-colors sm:px-3.5 sm:text-xs ${
                tab === 'prompt'
                  ? 'bg-white text-[#1899D6] shadow-sm dark:bg-[#131F24] dark:text-[#84D8FF]'
                  : 'text-[#777777] hover:text-[#4B4B4B] dark:text-[#9BB0BC] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <Sparkles className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>AI Prompt</span>
            </button>
          </div>
        </div>

        {tab === 'maker' ? (
          <QuizMaker onSaved={() => refreshStats()} />
        ) : tab === 'import' ? (
          <div className="space-y-5">
            <div className="tactile-card space-y-3 p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <Link2 className="h-4 w-4 text-[#1899D6] dark:text-[#84D8FF]" strokeWidth={2.5} />
                <h2 className="font-display text-base font-bold text-[#3F5783] dark:text-[#84D8FF]">
                  Have a Share Link or Code?
                </h2>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const code = extractShareCode(shareInput);
                  if (!code) {
                    setShareError('Enter a valid share link or code (e.g. k7m2p9x4).');
                    return;
                  }
                  setShareError(null);
                  playClick();
                  router.push(`/share/${code}`);
                }}
                className="flex flex-col gap-2 sm:flex-row"
              >
                <input
                  type="text"
                  value={shareInput}
                  onChange={(e) => {
                    setShareInput(e.target.value);
                    if (shareError) setShareError(null);
                  }}
                  placeholder="Paste share URL or code (e.g. k7m2p9x4)"
                  className="min-w-0 flex-1 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3.5 py-2.5 text-sm font-semibold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
                />
                <button
                  type="submit"
                  className="tactile-btn min-h-[42px] shrink-0 rounded-xl border-2 border-[#1177A8] bg-[#1899D6] px-5 py-2 text-xs font-extrabold uppercase tracking-[0.04em] text-white shadow-[0_3px_0_#1177A8] dark:border-[#0E5D85] dark:bg-[#147EB0] dark:shadow-[0_3px_0_#0E5D85]"
                >
                  Open Share
                </button>
              </form>
              {shareError && (
                <p className="text-xs font-bold text-[#EA2B2B] dark:text-[#FF7A7A]">
                  {shareError}
                </p>
              )}
            </div>
            <CsvImporter inline onSaved={() => refreshStats()} />
          </div>
        ) : (
          <PromptBuilder />
        )}
      </div>
    </AppShell>
  );
}
