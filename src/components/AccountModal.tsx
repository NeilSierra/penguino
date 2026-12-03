'use client';

import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Pencil,
  Upload,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from './AuthContext';
import { useDelayedLoading } from '@/lib/useDelayedLoading';
import { playClick, playCorrect } from '@/lib/soundEffects';

interface AccountModalProps {
  onClose: () => void;
}

export function AccountModal({ onClose }: AccountModalProps) {
  const {
    user,
    username,
    configured,
    syncing,
    lastSyncedAt,
    syncError,
    signIn,
    signUp,
    signOut,
    saveNow,
    loadNow,
    updateUsername,
    requestPasswordReset,
    updatePassword,
  } = useAuth();

  const [editingUsername, setEditingUsername] = useState(false);
  const [draftUsername, setDraftUsername] = useState('');
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [usernameSaved, setUsernameSaved] = useState(false);

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [changePwError, setChangePwError] = useState<string | null>(null);
  const [changePwSuccess, setChangePwSuccess] = useState(false);

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const submitLoading = useDelayedLoading<'submit' | 'save' | 'load' | 'signout' | 'username' | 'password'>(150);

  const handleSaveUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftUsername.trim();
    if (!trimmed || submitLoading.isLoading()) return;
    setUsernameError(null);
    setUsernameSaved(false);
    submitLoading.start('username');
    try {
      const res = await updateUsername(trimmed);
      if (res.error) {
        setUsernameError(res.error);
      } else {
        playCorrect();
        setEditingUsername(false);
        setUsernameSaved(true);
        setTimeout(() => setUsernameSaved(false), 2000);
      }
    } finally {
      submitLoading.stop();
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLoading.isLoading()) return;
    setChangePwError(null);
    setChangePwSuccess(false);

    if (newPassword.length < 8) {
      setChangePwError('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setChangePwError('Passwords do not match.');
      return;
    }

    submitLoading.start('password');
    try {
      const res = await updatePassword(newPassword);
      if (res.error) {
        setChangePwError(res.error);
      } else {
        playCorrect();
        setNewPassword('');
        setConfirmNewPassword('');
        setChangePwSuccess(true);
        setTimeout(() => setChangePwSuccess(false), 3000);
      }
    } finally {
      submitLoading.stop();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setError(null);
    setNotice(null);

    if (mode === 'forgot') {
      submitLoading.start('submit');
      try {
        const res = await requestPasswordReset(email);
        if (res.error) {
          setError(res.error);
        } else {
          playCorrect();
          setNotice('Password reset link sent! Check your email inbox.');
        }
      } finally {
        submitLoading.stop();
      }
      return;
    }

    if (!password) return;

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    submitLoading.start('submit');

    try {
      if (mode === 'signin') {
        const res = await signIn(email, password);
        if (res.error) {
          setError(res.error);
        } else {
          playCorrect();
          onClose();
        }
      } else {
        const res = await signUp(email, password);
        if (res.error) {
          setError(res.error);
        } else if (res.needsConfirmation) {
          playCorrect();
          setNotice('Account created! Check your email to confirm your address before signing in.');
        } else {
          playCorrect();
          onClose();
        }
      }
    } finally {
      submitLoading.stop();
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#042C60]/55 p-4 backdrop-blur-[2px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-pop w-full max-w-md rounded-[20px] border-2 border-[#E5E5E5] bg-white p-5 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49] sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]">
              <User className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div>
              <h2
                id="account-modal-title"
                className="font-display text-xl font-bold text-[#3F5783] dark:text-[#84D8FF]"
              >
                {user ? 'Your Account' : 'Penguino Account'}
              </h2>
              <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                {user ? 'Cloud sync enabled via Supabase' : 'Sync your decks, folders, and streaks'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playClick();
              onClose();
            }}
            aria-label="Close account modal"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#777777] hover:bg-[#F7F7F7] dark:text-[#9BB0BC] dark:hover:bg-[#1C2C33]"
          >
            <X className="h-5 w-5" strokeWidth={2.5} />
          </button>
        </div>

        {!configured ? (
          <div className="rounded-xl border-2 border-[#FFC800] bg-[#FFF5CC] p-4 text-xs font-semibold text-[#946800] dark:bg-[#2A2218] dark:text-[#FFC800]">
            Supabase environment variables (`NEXT_PUBLIC_SUPABASE_URL` and
            `NEXT_PUBLIC_SUPABASE_ANON_KEY`) are not configured yet. Penguino is currently saving
            everything locally in your browser.
          </div>
        ) : user ? (
          <div className="space-y-4">
            <div className="space-y-3 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 dark:border-[#2B3F49] dark:bg-[#1C2C33]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
                    Username
                  </p>
                  {!editingUsername && (
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setDraftUsername(username ?? '');
                        setUsernameError(null);
                        setEditingUsername(true);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#1899D6] hover:underline dark:text-[#84D8FF]"
                    >
                      <Pencil className="h-3 w-3" strokeWidth={2.5} />
                      <span>Edit</span>
                    </button>
                  )}
                </div>

                {editingUsername ? (
                  <form
                    onSubmit={(e) => void handleSaveUsername(e)}
                    className="mt-1.5 flex items-center gap-2"
                  >
                    <input
                      type="text"
                      required
                      maxLength={32}
                      value={draftUsername}
                      onChange={(e) => setDraftUsername(e.target.value)}
                      placeholder="Enter username"
                      autoFocus
                      className="min-w-0 flex-1 rounded-xl border-2 border-[#1CB0F6] bg-white px-3 py-1.5 text-sm font-bold text-[#4B4B4B] outline-none dark:bg-[#131F24] dark:text-[#F1F5F9]"
                    />
                    <button
                      type="submit"
                      disabled={!draftUsername.trim() || submitLoading.isLoading()}
                      aria-label="Save username"
                      className="tactile-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#58A700] bg-[#58CC02] text-white shadow-[0_2px_0_#58A700]"
                    >
                      {submitLoading.showSpinner('username') ? (
                        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
                      ) : (
                        <Check className="h-4 w-4" strokeWidth={3} />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setEditingUsername(false);
                        setUsernameError(null);
                      }}
                      aria-label="Cancel editing username"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#9BB0BC]"
                    >
                      <X className="h-4 w-4" strokeWidth={2.5} />
                    </button>
                  </form>
                ) : (
                  <p className="mt-0.5 truncate text-sm font-extrabold text-[#4B4B4B] dark:text-[#F1F5F9]">
                    {username || 'Account'}
                  </p>
                )}

                {usernameError && (
                  <p className="mt-1 text-xs font-semibold text-[#EA2B2B] dark:text-[#FF7A7A]">
                    {usernameError}
                  </p>
                )}
                {usernameSaved && (
                  <p className="mt-1 text-xs font-semibold text-[#58A700] dark:text-[#89E219]">
                    Username updated!
                  </p>
                )}
              </div>

              <div className="border-t border-[#E5E5E5] pt-2.5 dark:border-[#2B3F49]">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
                  Signed in as
                </p>
                <p className="mt-0.5 truncate text-xs font-bold text-[#4B4B4B] dark:text-[#CBD5E1]">
                  {user.email}
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#58A700] dark:text-[#89E219]">
                <Cloud className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                <span>
                  {syncing
                    ? 'Syncing with Supabase...'
                    : lastSyncedAt
                    ? `Synced at ${new Date(lastSyncedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}`
                    : 'Connected to Supabase'}
                </span>
              </div>
              {syncError && (
                <p className="mt-2 text-xs font-semibold text-[#EA2B2B] dark:text-[#FF7A7A]">
                  {syncError}
                </p>
              )}
            </div>

            <div className="rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33]">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowChangePassword((prev) => !prev);
                  setChangePwError(null);
                  setChangePwSuccess(false);
                }}
                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
              >
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-[#1899D6] dark:text-[#84D8FF]" strokeWidth={2.5} />
                  <span className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]">
                    Change Password
                  </span>
                </div>
                {showChangePassword ? (
                  <ChevronUp className="h-4 w-4 text-[#777777] dark:text-[#9BB0BC]" strokeWidth={2.5} />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#777777] dark:text-[#9BB0BC]" strokeWidth={2.5} />
                )}
              </button>

              {showChangePassword && (
                <form
                  onSubmit={(e) => void handleChangePassword(e)}
                  className="space-y-3 border-t border-[#E5E5E5] px-4 pb-4 pt-3 dark:border-[#2B3F49]"
                >
                  <div>
                    <label
                      htmlFor="change-new-password"
                      className="mb-1 block text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]"
                    >
                      New Password
                    </label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777] dark:text-[#9BB0BC]"
                        strokeWidth={2.5}
                      />
                      <input
                        id="change-new-password"
                        type={showNewPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white py-2 pl-9 pr-9 text-sm font-semibold text-[#4B4B4B] outline-none focus:border-[#1CB0F6] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#F1F5F9]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#777777] hover:text-[#4B4B4B] dark:text-[#9BB0BC] dark:hover:text-[#F1F5F9]"
                      >
                        {showNewPassword ? (
                          <EyeOff className="h-4 w-4" strokeWidth={2.5} />
                        ) : (
                          <Eye className="h-4 w-4" strokeWidth={2.5} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="change-confirm-password"
                      className="mb-1 block text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]"
                    >
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777] dark:text-[#9BB0BC]"
                        strokeWidth={2.5}
                      />
                      <input
                        id="change-confirm-password"
                        type={showNewPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white py-2 pl-9 pr-3 text-sm font-semibold text-[#4B4B4B] outline-none focus:border-[#1CB0F6] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#F1F5F9]"
                      />
                    </div>
                  </div>

                  {changePwError && (
                    <p className="rounded-xl border-2 border-[#FF4B4B] bg-[#FFDFE0] px-3 py-2 text-xs font-semibold text-[#EA2B2B] dark:bg-[#3B191B] dark:text-[#FF7A7A]">
                      {changePwError}
                    </p>
                  )}

                  {changePwSuccess && (
                    <p className="flex items-center gap-1.5 rounded-xl border-2 border-[#58CC02] bg-[#D7FFB8] px-3 py-2 text-xs font-semibold text-[#3C7600] dark:bg-[#1F3A14] dark:text-[#89E219]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                      <span>Password updated!</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitLoading.isLoading()}
                    className="tactile-btn flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#1899D6] bg-[#1CB0F6] px-4 py-2 text-xs font-extrabold uppercase tracking-[0.04em] text-white shadow-[0_3px_0_#1899D6]"
                  >
                    {submitLoading.showSpinner('password') ? (
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
                    ) : (
                      <Check className="h-4 w-4" strokeWidth={2.5} />
                    )}
                    <span>Update Password</span>
                  </button>
                </form>
              )}
            </div>

            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={syncing || submitLoading.isLoading()}
                  onClick={async () => {
                    playClick();
                    submitLoading.start('save');
                    try {
                      await saveNow();
                    } finally {
                      submitLoading.stop();
                    }
                  }}
                  className="tactile-btn flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 border-[#84D8FF] bg-[#DDF4FF] px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#1899D6] shadow-[0_3px_0_#84D8FF] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF] dark:shadow-[0_3px_0_#1CB0F6]"
                >
                  {submitLoading.showSpinner('save') ? (
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
                  ) : (
                    <Upload className="h-4 w-4" strokeWidth={2.5} />
                  )}
                  <span>Save</span>
                </button>

                <button
                  type="button"
                  disabled={syncing || submitLoading.isLoading()}
                  onClick={async () => {
                    playClick();
                    submitLoading.start('load');
                    try {
                      await loadNow();
                    } finally {
                      submitLoading.stop();
                    }
                  }}
                  className="tactile-btn flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 border-[#58CC02] bg-[#D7FFB8] px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#58A700] shadow-[0_3px_0_#58CC02] dark:border-[#58A700] dark:bg-[#1A3311] dark:text-[#89E219] dark:shadow-[0_3px_0_#58A700]"
                >
                  {submitLoading.showSpinner('load') ? (
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
                  ) : (
                    <Download className="h-4 w-4" strokeWidth={2.5} />
                  )}
                  <span>Load</span>
                </button>
              </div>

              <button
                type="button"
                disabled={submitLoading.isLoading()}
                onClick={async () => {
                  playClick();
                  submitLoading.start('signout');
                  try {
                    await signOut();
                    onClose();
                  } finally {
                    submitLoading.stop();
                  }
                }}
                className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#EA2B2B] bg-[#FF4B4B] px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] text-white shadow-[0_3px_0_#EA2B2B] dark:border-[#8F2424] dark:bg-[#BD3535] dark:shadow-[0_3px_0_#8F2424]"
              >
                {submitLoading.showSpinner('signout') ? (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
                ) : (
                  <LogOut className="h-4 w-4" strokeWidth={2.5} />
                )}
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="grid grid-cols-2 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-1 dark:border-[#2B3F49] dark:bg-[#1C2C33]">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setMode('signin');
                  setConfirmPassword('');
                  setError(null);
                  setNotice(null);
                }}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-extrabold uppercase tracking-[0.04em] transition-colors ${
                  mode === 'signin'
                    ? 'bg-white text-[#1899D6] shadow-sm dark:bg-[#131F24] dark:text-[#84D8FF]'
                    : 'text-[#777777] dark:text-[#9BB0BC]'
                }`}
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setMode('signup');
                  setError(null);
                  setNotice(null);
                }}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-extrabold uppercase tracking-[0.04em] transition-colors ${
                  mode === 'signup'
                    ? 'bg-white text-[#1899D6] shadow-sm dark:bg-[#131F24] dark:text-[#84D8FF]'
                    : 'text-[#777777] dark:text-[#9BB0BC]'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                <span>Create Account</span>
              </button>
            </div>

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
              >
                Email
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777] dark:text-[#9BB0BC]"
                  strokeWidth={2.5}
                />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] py-2.5 pl-10 pr-3.5 text-sm font-semibold text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777] dark:text-[#9BB0BC]"
                    strokeWidth={2.5}
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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
                {mode === 'signin' && (
                  <div className="mt-1.5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setMode('forgot');
                        setError(null);
                        setNotice(null);
                      }}
                      className="text-xs font-bold text-[#1899D6] hover:underline dark:text-[#84D8FF]"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="mb-1 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777] dark:text-[#9BB0BC]"
                    strokeWidth={2.5}
                  />
                  <input
                    id="auth-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] py-2.5 pl-10 pr-10 text-sm font-semibold text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#777777] hover:text-[#4B4B4B] dark:text-[#9BB0BC] dark:hover:text-[#F1F5F9]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={2.5} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={2.5} />
                    )}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p className="rounded-xl border-2 border-[#FF4B4B] bg-[#FFDFE0] px-3 py-2 text-xs font-semibold text-[#EA2B2B] dark:bg-[#3B191B] dark:text-[#FF7A7A]">
                {error}
              </p>
            )}

            {notice && (
              <p className="flex items-start gap-2 rounded-xl border-2 border-[#58CC02] bg-[#D7FFB8] px-3 py-2 text-xs font-semibold text-[#3C7600] dark:bg-[#1F3A14] dark:text-[#89E219]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.5} />
                <span>{notice}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={submitLoading.isLoading()}
              className="tactile-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_4px_0_#8F460A]"
            >
              {submitLoading.showSpinner('submit') ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
              ) : mode === 'forgot' ? (
                <Mail className="h-4 w-4" strokeWidth={2.5} />
              ) : mode === 'signin' ? (
                <LogIn className="h-4 w-4" strokeWidth={2.5} />
              ) : (
                <UserPlus className="h-4 w-4" strokeWidth={2.5} />
              )}
              <span>
                {mode === 'forgot'
                  ? 'Send Reset Link'
                  : mode === 'signin'
                  ? 'Sign In'
                  : 'Create Account'}
              </span>
            </button>

            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setMode('signin');
                  setError(null);
                  setNotice(null);
                }}
                className="w-full text-center text-xs font-extrabold uppercase tracking-[0.04em] text-[#777777] hover:text-[#4B4B4B] dark:text-[#9BB0BC] dark:hover:text-[#F1F5F9]"
              >
                Back to Sign In
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
