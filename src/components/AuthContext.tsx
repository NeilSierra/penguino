'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import { mergeAndSyncWithCloud } from '@/lib/storage';

interface AuthContextValue {
  user: User | null;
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
  syncNow: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(configured);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const runSync = useCallback(async (userId: string) => {
    setSyncing(true);
    setSyncError(null);
    try {
      await mergeAndSyncWithCloud(userId);
      setLastSyncedAt(new Date().toISOString());
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Cloud sync failed.');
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
        void runSync(nextUser.id);
      }
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser && (event === 'SIGNED_IN' || event === 'USER_UPDATED')) {
        void runSync(nextUser.id);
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
  }, [runSync]);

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

  const syncNow = async () => {
    if (!user) return;
    await runSync(user.id);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        configured,
        syncing,
        lastSyncedAt,
        syncError,
        signIn,
        signUp,
        signOut,
        syncNow,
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
