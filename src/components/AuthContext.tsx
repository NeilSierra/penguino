'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import { loadFromCloud, saveToCloud } from '@/lib/storage';

interface AuthContextValue {
  user: User | null;
  username: string | null;
  loading: boolean;
  configured: boolean;
  syncing: boolean;
  lastSyncedAt: string | null;
  syncError: string | null;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (
    email: string,
    password: string
  ) => Promise<{ error: string | null; needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
  saveNow: () => Promise<void>;
  loadNow: () => Promise<void>;
  updateUsername: (username: string) => Promise<{ error: string | null }>;
  requestPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(configured);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const runLoad = useCallback(async (userId: string) => {
    setSyncing(true);
    setSyncError(null);
    try {
      await loadFromCloud(userId);
      setLastSyncedAt(new Date().toISOString());
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to load from cloud.');
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      setLoading(false);
      return;
    }

    let active = true;

    client.auth.getSession().then(({ data }) => {
      if (!active) return;
      const nextUser = data.session?.user ?? null;
      setUser(nextUser);
      setLoading(false);
      if (nextUser) {
        void runLoad(nextUser.id);
      }
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser && event === 'SIGNED_IN') {
        void runLoad(nextUser.id);
      }
      if (!nextUser) {
        setLastSyncedAt(null);
        setSyncError(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [runLoad]);

  const signIn = async (email: string, password: string) => {
    const client = getSupabaseClient();
    if (!client) return { error: 'Supabase is not configured.' };
    const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    return { error: error ? error.message : null };
  };

  const signUp = async (email: string, password: string) => {
    const client = getSupabaseClient();
    if (!client) {
      return { error: 'Supabase is not configured.', needsConfirmation: false };
    }
    const { data, error } = await client.auth.signUp({ email: email.trim(), password });
    if (error) {
      return { error: error.message, needsConfirmation: false };
    }
    return {
      error: null,
      needsConfirmation: !data.session,
    };
  };

  const signOut = async () => {
    const client = getSupabaseClient();
    if (!client) return;
    await client.auth.signOut();
  };

  const saveNow = async () => {
    if (!user) return;
    setSyncing(true);
    setSyncError(null);
    try {
      await saveToCloud(user.id);
      setLastSyncedAt(new Date().toISOString());
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to save to cloud.');
    } finally {
      setSyncing(false);
    }
  };

  const loadNow = async () => {
    if (!user) return;
    setSyncing(true);
    setSyncError(null);
    try {
      await loadFromCloud(user.id);
      setLastSyncedAt(new Date().toISOString());
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to load from cloud.');
    } finally {
      setSyncing(false);
    }
  };

  const updateUsername = async (nextUsername: string) => {
    const client = getSupabaseClient();
    if (!client) return { error: 'Supabase is not configured.' };
    const trimmed = nextUsername.trim();
    if (!trimmed) return { error: 'Username cannot be empty.' };
    const { data, error } = await client.auth.updateUser({
      data: { username: trimmed },
    });
    if (error) return { error: error.message };
    if (data.user) setUser(data.user);
    return { error: null };
  };

  const requestPasswordReset = async (email: string) => {
    const client = getSupabaseClient();
    if (!client) return { error: 'Supabase is not configured.' };
    const trimmed = email.trim();
    if (!trimmed) return { error: 'Please enter your email address.' };
    const redirectTo =
      typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined;
    const { error } = await client.auth.resetPasswordForEmail(trimmed, { redirectTo });
    return { error: error ? error.message : null };
  };

  const updatePassword = async (newPassword: string) => {
    const client = getSupabaseClient();
    if (!client) return { error: 'Supabase is not configured.' };
    if (newPassword.length < 8) {
      return { error: 'Password must be at least 8 characters long.' };
    }
    const { data, error } = await client.auth.updateUser({ password: newPassword });
    if (error) return { error: error.message };
    if (data.user) setUser(data.user);
    return { error: null };
  };

  const rawMetaName = user?.user_metadata?.username;
  const username =
    (typeof rawMetaName === 'string' && rawMetaName.trim()) ||
    user?.email?.split('@')[0] ||
    null;

  return (
    <AuthContext.Provider
      value={{
        user,
        username,
        loading,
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
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
