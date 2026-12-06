'use client';

import React, { useEffect, useState } from 'react';
import { Check, Copy, Folder, Layers, Loader2, RotateCcw, Share2, X } from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { QrCodeView } from '@/components/QrCodeView';
import { createShareLink } from '@/lib/shareService';
import { playClick, playCorrect } from '@/lib/soundEffects';
import type { QuizDeck, QuizFolder } from '@/types/quiz';

export type ShareTarget =
  | { kind: 'deck'; deck: QuizDeck }
  | { kind: 'folder'; folder: QuizFolder; decks: QuizDeck[] };

interface ShareModalProps {
  target: ShareTarget | null;
  onClose: () => void;
}

export function ShareModal({ target, onClose }: ShareModalProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shareData, setShareData] = useState<{ code: string; url: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const generate = async (currentTarget: ShareTarget) => {
    setLoading(true);
    setError(null);
    setShareData(null);
    setCopied(false);
    try {
      const res = await createShareLink({
        kind: currentTarget.kind,
        deck: currentTarget.kind === 'deck' ? currentTarget.deck : undefined,
        folder: currentTarget.kind === 'folder' ? currentTarget.folder : undefined,
        decks: currentTarget.kind === 'folder' ? currentTarget.decks : undefined,
        userId: user?.id ?? null,
      });
      setShareData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate share link.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!target) {
      setShareData(null);
      setError(null);
      setCopied(false);
      return;
    }
    void generate(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  if (!target) return null;

  const title = target.kind === 'deck' ? target.deck.title : target.folder.name;
  const subtitle =
    target.kind === 'deck'
      ? `Quiz · ${target.deck.questions.length} ${
          target.deck.questions.length === 1 ? 'question' : 'questions'
        }`
      : `Folder · ${target.decks.length} ${
          target.decks.length === 1 ? 'quiz' : 'quizzes'
        }`;

  const handleCopy = async () => {
    if (!shareData) return;
    try {
      await navigator.clipboard.writeText(shareData.url);
      playCorrect();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      playClick();
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#042C60]/55 p-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-pop w-full max-w-md rounded-[20px] border-2 border-[#E5E5E5] bg-white p-5 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49]"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]">
              {target.kind === 'folder' ? (
                <Folder className="h-5 w-5" strokeWidth={2.5} />
              ) : (
                <Share2 className="h-5 w-5" strokeWidth={2.5} />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
                Share {target.kind === 'folder' ? 'Folder' : 'Quiz'}
              </h3>
              <p className="truncate text-xs font-bold text-[#777777] dark:text-[#9BB0BC]">
                {title} · {subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playClick();
              onClose();
            }}
            aria-label="Close share modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#777777] hover:bg-[#F7F7F7] dark:text-[#9BB0BC] dark:hover:bg-[#1C2C33]"
          >
            <X className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-10">
            <Loader2 className="h-8 w-8 animate-spin text-[#1CB0F6]" strokeWidth={2.5} />
            <p className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
              Creating share link &amp; QR code...
            </p>
          </div>
        ) : error ? (
          <div className="space-y-3 rounded-2xl border-2 border-[#FF4B4B]/40 bg-[#FFDFE0]/50 p-4 text-center dark:border-[#9E2A2B] dark:bg-[#331618]/60">
            <p className="text-sm font-bold text-[#EA2B2B] dark:text-[#FF7A7A]">{error}</p>
            <button
              type="button"
              onClick={() => {
                playClick();
                void generate(target);
              }}
              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-2 text-xs font-extrabold uppercase text-[#4B4B4B] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span>Try Again</span>
            </button>
          </div>
        ) : shareData ? (
          <div className="space-y-4">
            <div className="flex flex-col items-center gap-2">
              <QrCodeView value={shareData.url} size={188} />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DDF4FF] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.06em] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]">
                <Layers className="h-3.5 w-3.5" strokeWidth={2.5} />
                Code: {shareData.code.toUpperCase()}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareData.url}
                aria-label="Shareable link"
                onClick={(e) => (e.target as HTMLInputElement).select()}
                className="min-w-0 flex-1 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2.5 font-mono text-xs font-semibold text-[#4B4B4B] outline-none dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]"
              />
              <button
                type="button"
                onClick={() => void handleCopy()}
                className={`tactile-btn inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border-2 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.04em] text-white ${
                  copied
                    ? 'border-[#58A700] bg-[#58CC02] shadow-[0_3px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_3px_0_#255C12]'
                    : 'border-[#1177A8] bg-[#1899D6] shadow-[0_3px_0_#1177A8] dark:border-[#0E5D85] dark:bg-[#147EB0] dark:shadow-[0_3px_0_#0E5D85]'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={3} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" strokeWidth={2.5} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
