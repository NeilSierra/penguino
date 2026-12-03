'use client';

import React, { useEffect, useState } from 'react';
import { Bug, CheckCircle2, FileText, Heart, Lightbulb, Loader2, Mail, MessageSquare, Send, X } from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { playClick, playCorrect } from '@/lib/soundEffects';
import { getOrCreateVoterKey, setEngagementPromptPrefs } from '@/lib/storage';
import { fetchAppLikes, submitFeedback, toggleAppLike } from '@/lib/supabaseSync';
import { useDelayedLoading } from '@/lib/useDelayedLoading';

export function LoveAndFeedbackSection() {
  const { user, configured } = useAuth();

  const [likesCount, setLikesCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);

  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackCategory, setFeedbackCategory] = useState<'general' | 'bug' | 'feature'>('general');
  const [feedbackEmail, setFeedbackEmail] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const feedbackLoading = useDelayedLoading<'send'>(150);

  useEffect(() => {
    if (user?.email && !feedbackEmail) {
      setFeedbackEmail(user.email);
    }
  }, [user, feedbackEmail]);

  useEffect(() => {
    if (!configured) return;
    const voterKey = getOrCreateVoterKey(user?.id);
    fetchAppLikes(voterKey)
      .then((res) => {
        setLikesCount(res.count);
        setLiked(Boolean(user && res.liked));
      })
      .catch(() => {});
  }, [configured, user]);

  const handleToggleLike = async () => {
    if (!user || likeBusy) return;
    const nextLiked = !liked;
    const prevCount = likesCount;
    setLiked(nextLiked);
    setLikesCount((c) => Math.max(0, c + (nextLiked ? 1 : -1)));
    if (nextLiked) playCorrect();
    else playClick();

    if (!configured) return;
    setLikeBusy(true);
    try {
      const voterKey = getOrCreateVoterKey(user?.id);
      const res = await toggleAppLike(voterKey, liked);
      setLikesCount(res.count);
      setLiked(res.liked);
    } catch {
      setLiked(liked);
      setLikesCount(prevCount);
    } finally {
      setLikeBusy(false);
    }
  };

  const handleSendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackMessage.trim() || feedbackLoading.isLoading()) return;
    setFeedbackError(null);
    feedbackLoading.start('send');
    try {
      await submitFeedback({
        category: feedbackCategory,
        message: feedbackMessage,
        email: feedbackEmail,
      });
      setEngagementPromptPrefs({ feedbackSubmitted: true });
      playCorrect();
      setFeedbackSent(true);
      setFeedbackMessage('');
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Failed to send feedback.');
    } finally {
      feedbackLoading.stop();
    }
  };

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="tactile-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
          <div>
            <h2 className="font-display text-base font-bold text-[#3F5783] dark:text-[#84D8FF]">
              Show Some Love
            </h2>
            <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
              {!user
                ? 'Sign in to show some love'
                : liked
                ? 'Thanks for the love!'
                : 'Tap if you enjoy Penguino'}
            </p>
          </div>
          <button
            type="button"
            disabled={!user || likeBusy}
            title={!user ? 'Sign in to show some love' : undefined}
            aria-pressed={liked}
            onClick={() => void handleToggleLike()}
            className={`tactile-btn inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border-2 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.05em] sm:w-auto ${
              liked
                ? 'border-[#FF4B4B] bg-[#FFDFE0] text-[#EA2B2B] shadow-[0_3px_0_#FF4B4B] dark:border-[#BD3535] dark:bg-[#3B191B] dark:text-[#FF7A7A] dark:shadow-[0_3px_0_#8F2424]'
                : 'border-[#E5E5E5] bg-white text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]'
            }`}
          >
            <Heart
              className={`h-4 w-4 text-[#FF4B4B] ${liked ? 'fill-[#FF4B4B]' : ''}`}
              strokeWidth={2.5}
            />
            <span>{liked ? 'Loved' : 'Love'}</span>
            <span className="rounded-full bg-[#FFDFE0] px-2 py-0.5 text-[11px] font-extrabold text-[#EA2B2B] dark:bg-[#3B191B] dark:text-[#FF7A7A]">
              {likesCount}
            </span>
          </button>
        </section>

        <section className="tactile-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
          <div>
            <h2 className="font-display text-base font-bold text-[#3F5783] dark:text-[#84D8FF]">
              Feedback
            </h2>
            <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Share ideas or report issues
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              setFeedbackSent(false);
              setFeedbackError(null);
              setShowFeedbackModal(true);
            }}
            className="tactile-btn inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-[0.05em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740] sm:w-auto"
          >
            <MessageSquare className="h-4 w-4 text-[#E07B00] dark:text-[#FF9428]" strokeWidth={2.5} />
            <span>Feedback</span>
          </button>
        </section>
      </div>

      {showFeedbackModal && (
        <div
          onClick={() => setShowFeedbackModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#042C60]/55 p-4 backdrop-blur-[2px]"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="animate-pop w-full max-w-md rounded-[20px] border-2 border-[#E5E5E5] bg-white p-5 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49] sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFE8CC] text-[#E07B00] dark:bg-[#2A2218] dark:text-[#FF9428]">
                  <MessageSquare className="h-5 w-5" strokeWidth={2.5} />
                </div>
                <div>
                  <h2
                    id="feedback-modal-title"
                    className="font-display text-xl font-bold text-[#3F5783] dark:text-[#84D8FF]"
                  >
                    Send Feedback
                  </h2>
                  <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                    Help make Penguino better
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowFeedbackModal(false);
                }}
                aria-label="Close feedback modal"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#777777] hover:bg-[#F7F7F7] dark:text-[#9BB0BC] dark:hover:bg-[#1C2C33]"
              >
                <X className="h-5 w-5" strokeWidth={2.5} />
              </button>
            </div>

            {feedbackSent ? (
              <div className="space-y-4">
                <div className="flex items-start gap-2.5 rounded-xl border-2 border-[#58CC02] bg-[#D7FFB8] p-4 text-sm font-bold text-[#3C7600] dark:bg-[#1F3A14] dark:text-[#89E219]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2.5} />
                  <span>Thank you! Your feedback has been saved.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFeedbackModal(false)}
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
                          setFeedbackCategory(cat.value);
                        }}
                        className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-2 text-xs font-extrabold uppercase tracking-[0.04em] transition-colors ${
                          feedbackCategory === cat.value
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
                    htmlFor="feedback-email"
                    className="mb-1 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#777777] dark:text-[#9BB0BC]" strokeWidth={2.4} />
                    <span>Email (Optional)</span>
                  </label>
                  <input
                    id="feedback-email"
                    type="email"
                    value={feedbackEmail}
                    onChange={(e) => setFeedbackEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3.5 py-2.5 text-sm font-semibold text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="feedback-message"
                    className="mb-1 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#777777] dark:text-[#9BB0BC]" strokeWidth={2.4} />
                    <span>Message</span>
                  </label>
                  <textarea
                    id="feedback-message"
                    rows={4}
                    required
                    value={feedbackMessage}
                    onChange={(e) => setFeedbackMessage(e.target.value)}
                    placeholder="Tell us what you think or what we should improve..."
                    className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3 text-sm font-medium text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
                  />
                </div>

                {feedbackError && (
                  <p className="rounded-xl border-2 border-[#FF4B4B] bg-[#FFDFE0] px-3 py-2 text-xs font-semibold text-[#EA2B2B] dark:bg-[#3B191B] dark:text-[#FF7A7A]">
                    {feedbackError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!feedbackMessage.trim() || feedbackLoading.isLoading()}
                  className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_4px_0_#8F460A]"
                >
                  {feedbackLoading.showSpinner('send') ? (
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
      )}
    </>
  );
}
