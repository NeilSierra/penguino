'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, CheckCircle2, Eye, EyeOff, KeyRound, Loader2, Lock } from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { playClick, playCorrect } from '@/lib/soundEffects';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { user, loading, configured, updatePassword } = useAuth();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const res = await updatePassword(newPassword);
      if (res.error) {
        setError(res.error);
      } else {
        playCorrect();
        setSuccess(true);
        setTimeout(() => {
          router.push('/');
        }, 1500);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--duo-polar,#F7F7F7)] p-4 dark:bg-[#0D171C]">
      <div className="w-full max-w-md rounded-[20px] border-2 border-[#E5E5E5] bg-white p-6 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49]">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]">
            <KeyRound className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-[#3F5783] dark:text-[#84D8FF]">
              Reset Password
            </h1>
            <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Choose a new password for your Penguino account
            </p>
          </div>
        </div>

        {!configured ? (
          <div className="space-y-4">
            <div className="rounded-xl border-2 border-[#FFC800] bg-[#FFF5CC] p-4 text-xs font-semibold text-[#946800] dark:bg-[#2A2218] dark:text-[#FFC800]">
              Supabase is not configured in this environment.
            </div>
            <button
              type="button"
              onClick={() => {
                playClick();
                router.push('/');
              }}
              className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
              <span>Back to Home</span>
            </button>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center py-8 text-[#777777] dark:text-[#9BB0BC]">
            <Loader2 className="h-6 w-6 animate-spin" strokeWidth={2.5} />
          </div>
        ) : !user && !success ? (
          <div className="space-y-4">
            <div className="rounded-xl border-2 border-[#FFC800] bg-[#FFF5CC] p-4 text-xs font-semibold text-[#946800] dark:bg-[#2A2218] dark:text-[#FFC800]">
              This password reset link is invalid or has expired. Please request a new reset link from the Account modal.
            </div>
            <button
              type="button"
              onClick={() => {
                playClick();
                router.push('/');
              }}
              className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#1899D6] bg-[#1CB0F6] px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] text-white shadow-[0_3px_0_#1899D6]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
              <span>Back to Home</span>
            </button>
          </div>
        ) : success ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border-2 border-[#58CC02] bg-[#D7FFB8] p-4 text-sm font-bold text-[#3C7600] dark:bg-[#1F3A14] dark:text-[#89E219]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2.5} />
              <span>Password updated! Redirecting you to Penguino...</span>
            </div>
            <button
              type="button"
              onClick={() => {
                playClick();
                router.push('/');
              }}
              className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#58A700] bg-[#58CC02] px-5 py-2.5 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#58A700]"
            >
              <span>Go to Home</span>
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <label
                htmlFor="reset-new-password"
                className="mb-1 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
              >
                New Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777] dark:text-[#9BB0BC]"
                  strokeWidth={2.5}
                />
                <input
                  id="reset-new-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] py-2.5 pl-10 pr-10 text-sm font-semibold text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#777777] hover:text-[#4B4B4B] dark:text-[#9BB0BC] dark:hover:text-[#F1F5F9]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={2.5} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={2.5} />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="reset-confirm-password"
                className="mb-1 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
              >
                Confirm New Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777] dark:text-[#9BB0BC]"
                  strokeWidth={2.5}
                />
                <input
                  id="reset-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] py-2.5 pl-10 pr-3.5 text-sm font-semibold text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-xl border-2 border-[#FF4B4B] bg-[#FFDFE0] px-3 py-2 text-xs font-semibold text-[#EA2B2B] dark:bg-[#3B191B] dark:text-[#FF7A7A]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_4px_0_#8F460A]"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
              ) : (
                <Check className="h-4 w-4" strokeWidth={2.5} />
              )}
              <span>Update Password</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                router.push('/');
              }}
              className="w-full text-center text-xs font-extrabold uppercase tracking-[0.04em] text-[#777777] hover:text-[#4B4B4B] dark:text-[#9BB0BC] dark:hover:text-[#F1F5F9]"
            >
              Back to Home
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
