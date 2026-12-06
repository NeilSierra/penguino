'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BookmarkPlus,
  Check,
  Folder,
  Layers,
  Loader2,
  Play,
  Share2,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import {
  fetchSharedItem,
  importSharedItem,
  type SharedItemRecord,
} from '@/lib/shareService';
import { playClick, playCorrect } from '@/lib/soundEffects';
import { getAttempts, getUserStats } from '@/lib/storage';
import type { QuizAttempt, UserStats } from '@/types/quiz';

export default function SharedItemPage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const code = params?.code ?? '';

  const [stats, setStats] = useState<UserStats>({ bestStreak: 0, quizzesCompleted: 0 });
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [item, setItem] = useState<SharedItemRecord | null>(null);
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState(false);

  useEffect(() => {
    setStats(getUserStats());
    setAttempts(getAttempts());

    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchSharedItem(code);
        if (!cancelled) {
          if (!res) {
            setError('Shared quiz or folder not found. Check the link or code and try again.');
          } else {
            setItem(res);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load shared item.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [code]);

  const handleImport = (andPlay: boolean) => {
    if (!item || importing) return;
    setImporting(true);
    try {
      const { importedDecks } = importSharedItem(item);
      playCorrect();
      setImported(true);
      if (andPlay && importedDecks.length === 1) {
        router.push(`/quiz/${importedDecks[0].id}`);
      } else if (andPlay && importedDecks.length > 1) {
        const ids = importedDecks.map((d) => d.id).join(',');
        const title = encodeURIComponent(`${item.title} (All)`);
        router.push(`/quiz/combined?decks=${encodeURIComponent(ids)}&title=${title}`);
      } else {
        router.push('/library');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import shared item.');
      setImporting(false);
    }
  };

  const deck = item?.kind === 'deck' ? item.payload.deck : undefined;
  const folderDecks = item?.kind === 'folder' ? item.payload.decks ?? [] : [];
  const totalQuestions =
    item?.kind === 'deck'
      ? deck?.questions.length ?? 0
      : folderDecks.reduce((sum, d) => sum + (d.questions?.length ?? 0), 0);

  return (
    <AppShell stats={stats} recentAttempts={attempts}>
      <div className="mx-auto max-w-[680px] space-y-6">
        <Link
          href="/library"
          onClick={() => playClick()}
          className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.05em] text-[#777777] hover:text-[#3F5783] dark:text-[#9BB0BC] dark:hover:text-[#84D8FF]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
          <span>Back to Library</span>
        </Link>

        {loading ? (
          <div className="tactile-card flex flex-col items-center justify-center gap-3 p-12 text-center">
            <Loader2 className="h-9 w-9 animate-spin text-[#1CB0F6]" strokeWidth={2.5} />
            <p className="text-sm font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
              Loading shared item...
            </p>
          </div>
        ) : error || !item ? (
          <div className="tactile-card flex flex-col items-center justify-center gap-4 p-10 text-center">
            <img
              src="/images/penguin-confused.png"
              alt="Not found"
              className="h-24 w-24 object-contain"
            />
            <h1 className="font-display text-2xl font-bold text-[#3F5783] dark:text-[#84D8FF]">
              Share Link Unavailable
            </h1>
            <p className="max-w-md text-sm font-medium text-[#777777] dark:text-[#9BB0BC]">
              {error ?? 'We could not find a quiz or folder for that code.'}
            </p>
            <Link
              href="/create?tab=import"
              onClick={() => playClick()}
              className="tactile-btn inline-flex items-center gap-2 rounded-xl border-2 border-[#1177A8] bg-[#1899D6] px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] text-white shadow-[0_3px_0_#1177A8]"
            >
              <span>Try Another Code</span>
            </Link>
          </div>
        ) : (
          <div className="tactile-card space-y-5 p-6">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <img
                src="/images/penguin-happy.png"
                alt="Penguino"
                className="h-20 w-20 shrink-0 object-contain"
              />
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DDF4FF] px-3 py-0.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]">
                  {item.kind === 'folder' ? (
                    <Folder className="h-3.5 w-3.5" strokeWidth={2.5} />
                  ) : (
                    <Share2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                  )}
                  Shared {item.kind === 'folder' ? 'Folder' : 'Quiz'}
                </span>
                <h1 className="mt-1.5 break-words font-display text-2xl font-bold text-[#3F5783] dark:text-[#84D8FF] sm:text-3xl">
                  {item.title}
                </h1>
                {deck?.description && (
                  <p className="mt-1 text-sm font-medium text-[#777777] dark:text-[#9BB0BC]">
                    {deck.description}
                  </p>
                )}
                <div className="mt-2.5 flex flex-wrap justify-center gap-2 sm:justify-start">
                  {item.kind === 'folder' && (
                    <span className="rounded-full bg-[#F7F7F7] px-3 py-0.5 text-xs font-extrabold uppercase text-[#4B4B4B] dark:bg-[#1C2C33] dark:text-[#CBD5E1]">
                      {folderDecks.length} {folderDecks.length === 1 ? 'Quiz' : 'Quizzes'}
                    </span>
                  )}
                  <span className="rounded-full bg-[#D7FFB8] px-3 py-0.5 text-xs font-extrabold uppercase text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]">
                    {totalQuestions} {totalQuestions === 1 ? 'Question' : 'Questions'}
                  </span>
                </div>
              </div>
            </div>

            {item.kind === 'folder' && folderDecks.length > 0 && (
              <div className="space-y-2 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7]/60 p-4 dark:border-[#2B3F49] dark:bg-[#1C2C33]/60">
                <p className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
                  Included Quizzes
                </p>
                <div className="space-y-2">
                  {folderDecks.map((d, idx) => (
                    <div
                      key={`${d.title}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 dark:border-[#2B3F49] dark:bg-[#131F24]"
                    >
                      <span className="flex min-w-0 items-center gap-2 text-sm font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                        <Layers className="h-4 w-4 shrink-0 text-[#1CB0F6]" />
                        <span className="truncate">{d.title}</span>
                      </span>
                      <span className="shrink-0 rounded-full bg-[#F7F7F7] px-2.5 py-0.5 text-xs font-extrabold text-[#777777] dark:bg-[#1C2C33] dark:text-[#9BB0BC]">
                        {d.questions?.length ?? 0} Qs
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-[#E5E5E5] pt-4 dark:border-[#2B3F49] sm:flex-row">
              <button
                type="button"
                disabled={importing || imported}
                onClick={() => handleImport(false)}
                className="tactile-btn flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#1177A8] bg-[#1899D6] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#1177A8] disabled:opacity-60 dark:border-[#0E5D85] dark:bg-[#147EB0] dark:shadow-[0_4px_0_#0E5D85]"
              >
                {imported ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={3} />
                    <span>Imported</span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-4 w-4" strokeWidth={2.5} />
                    <span>Import to Library</span>
                  </>
                )}
              </button>

              {(item.kind === 'deck' || folderDecks.length > 0) && (
                <button
                  type="button"
                  disabled={importing}
                  onClick={() => handleImport(true)}
                  className="tactile-btn flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#58A700] bg-[#58CC02] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#58A700] disabled:opacity-60 dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_4px_0_#255C12]"
                >
                  <Play className="h-4 w-4 fill-white" />
                  <span>Import &amp; Play</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
