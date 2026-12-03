'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Bug,
  CheckCircle2,
  FileText,
  Heart,
  Lightbulb,
  Loader2,
  Mail,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { playClick, playCorrect } from '@/lib/soundEffects';
import {
  getEngagementPromptPrefs,
  getOrCreateVoterKey,
  setEngagementPromptPrefs,
} from '@/lib/storage';
import { fetchAppLikes, submitFeedback, toggleAppLike } from '@/lib/supabaseSync';

type PromptKind = 'love' | 'feedback' | 'feedback_form' | 'feedback_sent' | null;

interface EngagementPromptModalProps {
  quizzesCompleted: number;
}

export function EngagementPromptModal({ quizzesCompleted }: EngagementPromptModalProps) {
  const { user, configured } = useAuth();
  const [promptKind, setPromptKind] = useState<PromptKind>(null);
  const [busy, setBusy] = useState(false);

  const [category, setCategory] = useState<'general' | 'feature' | 'bug'>('general');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const hasCheckedRef = useRef(false);

  useEffect(() => {
    if (user?.email && !email) {
      setEmail(user.email);
    }
  }, [user, email]);

  useEffect(() => {
    if (!user || !configured || hasCheckedRef.current) return;
    const prefs = getEngagementPromptPrefs();
    const lastCount = prefs.lastPromptQuizzesCount ?? 0;
    if (quizzesCompleted < 2 || quizzesCompleted - lastCount < 3) return;

    hasCheckedRef.current = true;
    let active = true;
    const voterKey = getOrCreateVoterKey(user.id);

    fetchAppLikes(voterKey)
      .then((res) => {
        if (!active) return;
        if (!res.liked && !prefs.loveDismissedForever) {
          setEngagementPromptPrefs({ lastPromptQuizzesCount: quizzesCompleted });
          setPromptKind('love');
        } else if (!prefs.feedbackSubmitted && !prefs.feedbackDismissedForever) {
          setEngagementPromptPrefs({ lastPromptQuizzesCount: quizzesCompleted });
          setPromptKind('feedback');
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [user, configured, quizzesCompleted]);

  if (!promptKind) return null;

  const handleLoveApp = async () => {
    if (!user || busy) return;
    setBusy(true);
    try {
      const voterKey = getOrCreateVoterKey(user.id);
      await toggleAppLike(voterKey, false);
      playCorrect();
      setPromptKind(null);
    } catch {
      setPromptKind(null);
    } finally {
      setBusy(false);
    }
  };

  const handleDontAskAgain = () => {
    playClick();
    if (promptKind === 'love') {
      setEngagementPromptPrefs({ loveDismissedForever: true });
    } else {
      setEngagementPromptPrefs({ feedbackDismissedForever: true });
    }
    setPromptKind(null);
  };

  const handleSendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || busy) return;
    setError(null);
    setBusy(true);
    try {
      await submitFeedback({
        category,
        message,
        email,
      });
      setEngagementPromptPrefs({ feedbackSubmitted: true });
      playCorrect();
      setMessage('');
      setPromptKind('feedback_sent');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send feedback.');
    } finally {
      setBusy(false);
    }
  };

  const close = () => {
    playClick();
    setPromptKind(null);
  };

  return (
    <div
      onClick={close}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#042C60]/55 p-4 backdrop-blur-[2px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="engagement-prompt-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-pop w-full max-w-md rounded-[20px] border-2 border-[#E5E5E5] bg-white p-5 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49] sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                promptKind === 'love'
                  ? 'bg-[#FFDFE0] text-[#EA2B2B] dark:bg-[#3B191B] dark:text-[#FF7A7A]'
                  : 'bg-[#FFE8CC] text-[#E07B00] dark:bg-[#2A2218] dark:text-[#FF9428]'
              }`}
            >
              {promptKind === 'love' ? (
                <Heart className="h-5 w-5 fill-current" strokeWidth={2.5} />
              ) : (
                <MessageSquare className="h-5 w-5" strokeWidth={2.5} />
              )}
            </div>
            <div>
              <h2
                id="engagement-prompt-title"
                className="font-display text-xl font-bold text-[#3F5783] dark:text-[#84D8FF]"
              >
                {promptKind === 'love'
                  ? 'Enjoying Penguino?'
                  : promptKind === 'feedback_form'
                  ? 'Send Feedback'
                  : promptKind === 'feedback_sent'
                  ? 'Thank You!'
                  : 'Help us improve Penguino!'}
              </h2>
              <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                {promptKind === 'love'
                  ? 'Your support keeps us building'
                  : promptKind === 'feedback_sent'
                  ? 'We appreciate your input'
                  : 'Share ideas or report any issues'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close prompt"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#777777] hover:bg-[#F7F7F7] dark:text-[#9BB0BC] dark:hover:bg-[#1C2C33]"
          >
            <X className="h-5 w-5" strokeWidth={2.5} />
          </button>
        </div>

        {promptKind === 'love' ? (
          <div className="space-y-3">
            <p className="text-sm font-medium text-[#4B4B4B] dark:text-[#CBD5E1]">
              You&apos;ve been crushing your quizzes! If you&apos;re enjoying Penguino, tap below to show some love.
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleLoveApp()}
              className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#EA2B2B] bg-[#FF4B4B] px-5 py-2.5 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#EA2B2B] dark:border-[#8F2424] dark:bg-[#BD3535] dark:shadow-[0_4px_0_#8F2424]"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
              ) : (
                <Heart className="h-4 w-4 fill-white" strokeWidth={2.5} />
              )}
              <span>Love App</span>
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={close}
                className="tactile-btn flex min-h-[40px] items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49]"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={handleDontAskAgain}
                className="tactile-btn flex min-h-[40px] items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-xs font-extrabold uppercase tracking-[0.04em] text-[#777777] shadow-[0_3px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#9BB0BC] dark:shadow-[0_3px_0_#2B3F49]"
              >
                Don&apos;t Ask Again
              </button>
            </div>
          </div>
        ) : promptKind === 'feedback' ? (
          <div className="space-y-3">
            <p className="text-sm font-medium text-[#4B4B4B] dark:text-[#CBD5E1]">
              Got a feature idea, suggestion, or bug to report? We&apos;d love to hear from you!
            </p>
            <button
              type="button"
              onClick={() => {
                playClick();
                setError(null);
                setPromptKind('feedback_form');
              }}
              className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-5 py-2.5 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_4px_0_#8F460A]"
            >
              <MessageSquare className="h-4 w-4" strokeWidth={2.5} />
              <span>Send Feedback</span>
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={close}
                className="tactile-btn flex min-h-[40px] items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49]"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={handleDontAskAgain}
                className="tactile-btn flex min-h-[40px] items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-xs font-extrabold uppercase tracking-[0.04em] text-[#777777] shadow-[0_3px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#9BB0BC] dark:shadow-[0_3px_0_#2B3F49]"
              >
                Don&apos;t Ask Again
              </button>
            </div>
          </div>
        ) : promptKind === 'feedback_sent' ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border-2 border-[#58CC02] bg-[#D7FFB8] p-4 text-sm font-bold text-[#3C7600] dark:bg-[#1F3A14] dark:text-[#89E219]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2.5} />
              <span>Thank you! Your feedback has been saved.</span>
            </div>
            <button
              type="button"
              onClick={close}
              className="tactile-btn min-h-[44px] w-full rounded-xl border-2 border-[#58A700] bg-[#58CC02] px-5 py-2.5 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#58A700]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSendFeedback(e)} className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: 'general', label: 'General', icon: MessageSquare },
                  { value: 'feature', label: 'Idea', icon: Lightbulb },
                  { value: 'bug', label: 'Bug', icon: Bug },
                ] as const
              ).map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => {
                      playClick();
                      setCategory(cat.value);
                    }}
                    className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-2 text-xs font-extrabold uppercase tracking-[0.04em] transition-colors ${
                      category === cat.value
                        ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                        : 'border-[#E5E5E5] bg-white text-[#777777] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="prompt-feedback-email"
                className="mb-1 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
              >
                <Mail className="h-3.5 w-3.5 text-[#777777] dark:text-[#9BB0BC]" strokeWidth={2.4} />
                <span>Email (Optional)</span>
              </label>
              <input
                id="prompt-feedback-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3.5 py-2.5 text-sm font-semibold text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
              />
            </div>

            <div>
              <label
                htmlFor="prompt-feedback-message"
                className="mb-1 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
              >
                <FileText className="h-3.5 w-3.5 text-[#777777] dark:text-[#9BB0BC]" strokeWidth={2.4} />
                <span>Message</span>
              </label>
              <textarea
                id="prompt-feedback-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what you think or what we should improve..."
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3 text-sm font-medium text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
              />
            </div>

            {error && (
              <p className="rounded-xl border-2 border-[#FF4B4B] bg-[#FFDFE0] px-3 py-2 text-xs font-semibold text-[#EA2B2B] dark:bg-[#3B191B] dark:text-[#FF7A7A]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!message.trim() || busy}
              className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_4px_0_#8F460A]"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
              ) : (
                <Send className="h-4 w-4" strokeWidth={2.5} />
              )}
              <span>Send Feedback</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
