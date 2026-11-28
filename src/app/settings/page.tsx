'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  ExternalLink,
  Heart,
  Loader2,
  MessageSquare,
  Monitor,
  Moon,
  RotateCcw,
  Sun,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { AccountModal } from '@/components/AccountModal';
import { useAuth } from '@/components/AuthContext';
import { ConfirmDeleteModal } from '@/components/ConfirmDeleteModal';
import { useSound } from '@/components/SoundContext';
import { useTheme } from '@/components/ThemeContext';
import { useUiSize, type UiSize } from '@/components/UiSizeContext';
import { playClick, playCorrect } from '@/lib/soundEffects';
import {
  getAttempts,
  getOrCreateVoterKey,
  getUserStats,
  resetAccountData,
} from '@/lib/storage';
import { fetchAppLikes, submitFeedback, toggleAppLike } from '@/lib/supabaseSync';
import { useDelayedLoading } from '@/lib/useDelayedLoading';
import { APP_VERSION } from '@/lib/version';
import type { QuizAttempt, UserStats } from '@/types/quiz';

const UI_SIZE_OPTIONS: { value: UiSize; label: string; desc: string }[] = [
  { value: 'small', label: 'Compact', desc: '14px base' },
  { value: 'default', label: 'Default', desc: '16px base' },
  { value: 'large', label: 'Large', desc: '18px base' },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { uiSize, setUiSize } = useUiSize();
  const { muted, toggleMute } = useSound();
  const { user, syncing, configured } = useAuth();

  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [stats, setStats] = useState<UserStats>({
    bestStreak: 0,
    quizzesCompleted: 0,
  });
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);

  // Likes state
  const [likesCount, setLikesCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);

  // Feedback modal state
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackCategory, setFeedbackCategory] = useState<'general' | 'bug' | 'feature'>('general');
  const [feedbackEmail, setFeedbackEmail] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const feedbackLoading = useDelayedLoading<'send'>(150);

  useEffect(() => {
    const refresh = () => {
      setAttempts(getAttempts());
      setStats(getUserStats());
    };
    refresh();
    window.addEventListener('penguino:decks-updated', refresh);
    return () => window.removeEventListener('penguino:decks-updated', refresh);
  }, []);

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
        setLiked(res.liked);
      })
      .catch(() => {});
  }, [configured, user?.id]);

  const handleToggleLike = async () => {
    if (likeBusy) return;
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
    <AppShell stats={stats} recentAttempts={attempts}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#E07B00] dark:text-[#FF9428] sm:text-3xl">
            Settings
          </h1>
          <p className="mt-1 text-sm font-semibold text-[#777777] dark:text-[#9BB0BC]">
            Personalize your theme, interface size, sound effects, and view creator info.
          </p>
        </div>

        {/* Account & Cloud Sync */}
        <section className="tactile-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8EDF5] text-[#3F5783] dark:bg-[#1E2E3B] dark:text-[#84D8FF]">
              {user ? (
                <Cloud className="h-5 w-5 text-[#58A700] dark:text-[#89E219]" strokeWidth={2.5} />
              ) : (
                <User className="h-5 w-5" strokeWidth={2.5} />
              )}
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
                Account
              </h2>
              <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                {user
                  ? syncing
                    ? `Signed in as ${user.email?.split('@')[0] || 'Account'} · Syncing...`
                    : `Signed in as ${user.email?.split('@')[0] || 'Account'} · Cloud sync active`
                  : 'Sign in to sync your decks, folders, and streaks'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              setShowAccountModal(true);
            }}
            className="tactile-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-[0.05em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740] sm:w-auto"
          >
            <User className="h-4 w-4 text-[#3F5783] dark:text-[#84D8FF]" strokeWidth={2.5} />
            <span>{user ? 'Manage' : 'Sign In'}</span>
          </button>
        </section>

        {/* Theme */}
        <section className="tactile-card space-y-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
              Theme
            </h2>
            <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Switch between bright daylight mode and comfortable dark mode.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setTheme('light')}
              aria-pressed={theme === 'light'}
              className={`tactile-btn flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 px-2 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] sm:gap-2 sm:px-4 sm:py-3 sm:text-sm ${
                theme === 'light'
                  ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] shadow-[0_3px_0_#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                  : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]'
              }`}
            >
              <Sun className="h-4 w-4 shrink-0 text-[#FFC800] sm:h-5 sm:w-5" strokeWidth={2.5} />
              <span>Light</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`tactile-btn flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 px-2 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] sm:gap-2 sm:px-4 sm:py-3 sm:text-sm ${
                theme === 'dark'
                  ? 'border-[#1CB0F6] bg-[#163447] text-[#84D8FF] shadow-[0_3px_0_#1CB0F6]'
                  : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]'
              }`}
            >
              <Moon className="h-4 w-4 shrink-0 text-[#3F5783] dark:text-[#84D8FF] sm:h-5 sm:w-5" strokeWidth={2.5} />
              <span>Dark</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme('system')}
              aria-pressed={theme === 'system'}
              className={`tactile-btn flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 px-2 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] sm:gap-2 sm:px-4 sm:py-3 sm:text-sm ${
                theme === 'system'
                  ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] shadow-[0_3px_0_#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                  : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]'
              }`}
            >
              <Monitor className="h-4 w-4 shrink-0 text-[#3F5783] dark:text-[#84D8FF] sm:h-5 sm:w-5" strokeWidth={2.5} />
              <span>System</span>
            </button>
          </div>
        </section>

        {/* UI Size */}
        <section className="tactile-card space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Monitor className="h-5 w-5 text-[#3F5783] dark:text-[#84D8FF]" strokeWidth={2.5} />
            <div>
              <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
                UI Size
              </h2>
              <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                Adjust overall text and spacing scale across the app.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {UI_SIZE_OPTIONS.map((opt) => {
              const active = uiSize === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setUiSize(opt.value)}
                  aria-pressed={active}
                  className={`tactile-btn flex flex-col items-center justify-center whitespace-nowrap rounded-xl border-2 px-1.5 py-2.5 text-center sm:px-3 sm:py-3 ${
                    active
                      ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] shadow-[0_3px_0_#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                      : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]'
                  }`}
                >
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.03em] sm:text-sm">
                    {opt.label}
                  </span>
                  <span className="mt-0.5 text-[11px] font-semibold opacity-80">
                    {opt.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* SFX */}
        <section className="tactile-card space-y-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
              Sound Effects (SFX)
            </h2>
            <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Toggle synthesized chimes for clicks, correct answers, and streaks.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:flex sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={!muted}
              className={`tactile-btn flex min-h-[44px] flex-1 items-center justify-center gap-2.5 rounded-xl border-2 px-4 py-3 text-sm font-extrabold uppercase tracking-[0.04em] ${
                !muted
                  ? 'border-[#58A700] bg-[#58CC02] text-white shadow-[0_3px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_3px_0_#255C12]'
                  : 'border-[#E5E5E5] bg-white text-[#777777] shadow-[0_3px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:shadow-[0_3px_0_#2B3F49]'
              }`}
            >
              {muted ? (
                <>
                  <VolumeX className="h-5 w-5" strokeWidth={2.5} />
                  <span>SFX Off</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-5 w-5" strokeWidth={2.5} />
                  <span>SFX On</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={muted}
              onClick={() => playCorrect()}
              className="tactile-btn rounded-xl border-2 border-[#E5E5E5] bg-white px-5 py-3 text-sm font-extrabold uppercase tracking-[0.04em] text-[#3F5783] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#84D8FF] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]"
            >
              Test Sound
            </button>
          </div>
        </section>

        {/* About the Creator */}
        <section className="tactile-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-4">
            <img
              src="/images/penguin-happy.png"
              alt="Penguino mascot"
              className="h-14 w-14 shrink-0 object-contain"
            />
            <div>
              <h2 className="font-display text-lg font-bold text-[#3F5783] dark:text-[#84D8FF]">
                About the Creator
              </h2>
              <p className="text-sm font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                Built with <Heart className="inline h-3.5 w-3.5 fill-[#FF4B4B] text-[#FF4B4B]" /> by{' '}
                <span className="text-[#1899D6] dark:text-[#84D8FF]">Neil Sierra</span>
              </p>
              <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                Penguino {APP_VERSION} · Local-first gamified study companion
              </p>
            </div>
          </div>

          <a
            href="https://github.com/NeilSierra/penguino"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playClick()}
            className="tactile-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#2C3E60] bg-[#3F5783] px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_3px_0_#2C3E60] dark:border-[#22314D] dark:bg-[#31456B] dark:shadow-[0_3px_0_#22314D] sm:w-auto"
          >
            <span>GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={2.5} />
          </a>
        </section>

        {/* Love & Feedback */}
        <div className="grid gap-4 sm:grid-cols-2">
          <section className="tactile-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
            <div>
              <h2 className="font-display text-base font-bold text-[#3F5783] dark:text-[#84D8FF]">
                Show Some Love
              </h2>
              <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                {liked ? 'Thanks for the love!' : 'Tap if you enjoy Penguino'}
              </p>
            </div>
            <button
              type="button"
              disabled={likeBusy}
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

        {/* Reset Account Data */}
        <section className="tactile-card flex flex-col justify-between gap-4 border-[#FFDFE0] p-5 dark:border-[#5C2426] sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFDFE0] text-[#EA2B2B] dark:bg-[#3B191B] dark:text-[#FF7A7A]">
              <RotateCcw className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#EA2B2B] dark:text-[#FF7A7A]">
                Reset Account Data
              </h2>
              <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                {resetDone
                  ? 'All local decks, folders, streaks, and activity have been cleared.'
                  : 'Clear all saved quizzes, folders, streaks, and activity history.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              setConfirmReset(true);
            }}
            className="tactile-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#EA2B2B] bg-[#FF4B4B] px-4 py-2 text-xs font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_3px_0_#EA2B2B] dark:border-[#8F2424] dark:bg-[#BD3535] dark:shadow-[0_3px_0_#8F2424] sm:w-auto"
          >
            <RotateCcw className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Reset Data</span>
          </button>
        </section>
      </div>

      {confirmReset && (
        <ConfirmDeleteModal
          title="account data"
          heading="Reset all account data?"
          description="This will permanently delete all saved quizzes, folders, streaks, and activity history from your browser and synced account."
          onCancel={() => setConfirmReset(false)}
          onConfirm={() => {
            resetAccountData();
            setAttempts([]);
            setStats({ bestStreak: 0, quizzesCompleted: 0 });
            setConfirmReset(false);
            setResetDone(true);
          }}
        />
      )}

      {showAccountModal && <AccountModal onClose={() => setShowAccountModal(false)} />}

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
                      { value: 'general', label: 'General' },
                      { value: 'feature', label: 'Idea' },
                      { value: 'bug', label: 'Bug' },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => {
                        playClick();
                        setFeedbackCategory(cat.value);
                      }}
                      className={`min-h-[40px] rounded-xl border-2 px-2 py-2 text-xs font-extrabold uppercase tracking-[0.04em] transition-colors ${
                        feedbackCategory === cat.value
                          ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                          : 'border-[#E5E5E5] bg-white text-[#777777] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div>
                  <label
                    htmlFor="feedback-email"
                    className="mb-1 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
                  >
                    Email (Optional)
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
                    className="mb-1 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
                  >
                    Message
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
                  {feedbackLoading.showSpinner('send') && (
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
                  )}
                  <span>Send Feedback</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
