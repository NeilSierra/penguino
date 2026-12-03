import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import type { User } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import { getAutoSaveMode, getOutbox, subscribeStorage } from '@/lib/storage';
import { flushOutbox, loadFromCloud, saveToCloud } from '@/lib/syncEngine';

interface AuthContextValue {
  user: User | null;
  username: string | null;
  loading: boolean;
  configured: boolean;
  isOnline: boolean;
  syncing: boolean;
  pendingCount: number;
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
  const [isOnline, setIsOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const syncingRef = useRef(false);
  const userRef = useRef<User | null>(null);
  const onlineRef = useRef(true);

  const refreshPending = useCallback(async () => {
    const ops = await getOutbox();
    setPendingCount(ops.length);
  }, []);

  const runLoad = useCallback(
    async (userId: string) => {
      if (syncingRef.current || !onlineRef.current) return;
      syncingRef.current = true;
      setSyncing(true);
      setSyncError(null);
      try {
        await loadFromCloud(userId);
        setLastSyncedAt(new Date().toISOString());
        await refreshPending();
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Failed to load from cloud.');
      } finally {
        syncingRef.current = false;
        setSyncing(false);
      }
    },
    [refreshPending]
  );

  useEffect(() => {
    void refreshPending();
    return subscribeStorage(() => {
      void (async () => {
        const ops = await getOutbox();
        setPendingCount(ops.length);
        const mode = await getAutoSaveMode();
        if (
          mode !== 'off' &&
          ops.length > 0 &&
          onlineRef.current &&
          userRef.current &&
          !syncingRef.current
        ) {
          try {
            await flushOutbox(userRef.current.id);
            setLastSyncedAt(new Date().toISOString());
            await refreshPending();
          } catch {
            // Keep ops in outbox if flush fails
          }
        }
      })();
    });
  }, [refreshPending]);

  useEffect(() => {
    const unsubscribeNet = NetInfo.addEventListener((state) => {
      const nextOnline = Boolean(state.isConnected && state.isInternetReachable !== false);
      onlineRef.current = nextOnline;
      setIsOnline(nextOnline);
    });

    return () => {
      unsubscribeNet();
    };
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
      userRef.current = nextUser;
      setUser(nextUser);
      setLoading(false);
      if (nextUser && onlineRef.current) {
        void runLoad(nextUser.id);
      }
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      const nextUser = session?.user ?? null;
      userRef.current = nextUser;
      setUser(nextUser);
      if (nextUser && event === 'SIGNED_IN' && onlineRef.current) {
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
    if (!onlineRef.current) return { error: 'Internet connection is required to sign in.' };
    const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    return { error: error ? error.message : null };
  };

  const signUp = async (email: string, password: string) => {
    const client = getSupabaseClient();
    if (!client) return { error: 'Supabase is not configured.', needsConfirmation: false };
    if (!onlineRef.current) {
      return { error: 'Internet connection is required to create an account.', needsConfirmation: false };
    }
    const { data, error } = await client.auth.signUp({ email: email.trim(), password });
    if (error) return { error: error.message, needsConfirmation: false };
    return { error: null, needsConfirmation: !data.session };
  };

  const signOut = async () => {
    const client = getSupabaseClient();
    if (!client) return;
    await client.auth.signOut();
  };

  const saveNow = async () => {
    if (!user || syncingRef.current || !onlineRef.current) return;
    syncingRef.current = true;
    setSyncing(true);
    setSyncError(null);
    try {
      await saveToCloud(user.id);
      setLastSyncedAt(new Date().toISOString());
      await refreshPending();
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to save to cloud.');
    } finally {
      syncingRef.current = false;
      setSyncing(false);
    }
  };

  const loadNow = async () => {
    if (!user || syncingRef.current || !onlineRef.current) return;
    syncingRef.current = true;
    setSyncing(true);
    setSyncError(null);
    try {
      await loadFromCloud(user.id);
      setLastSyncedAt(new Date().toISOString());
      await refreshPending();
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to load from cloud.');
    } finally {
      syncingRef.current = false;
      setSyncing(false);
    }
  };

  const updateUsername = async (nextUsername: string) => {
    const client = getSupabaseClient();
    if (!client) return { error: 'Supabase is not configured.' };
    if (!onlineRef.current) return { error: 'Internet connection is required to update username.' };
    const trimmed = nextUsername.trim();
    if (!trimmed) return { error: 'Username cannot be empty.' };
    const { data, error } = await client.auth.updateUser({
      data: { username: trimmed },
    });
    if (error) return { error: error.message };
    if (data.user) {
      userRef.current = data.user;
      setUser(data.user);
    }
    return { error: null };
  };

  const requestPasswordReset = async (email: string) => {
    const client = getSupabaseClient();
    if (!client) return { error: 'Supabase is not configured.' };
    if (!onlineRef.current) {
      return { error: 'Internet connection is required to reset your password.' };
    }
    const trimmed = email.trim();
    if (!trimmed) return { error: 'Please enter your email address.' };
    const { error } = await client.auth.resetPasswordForEmail(trimmed, {
      redirectTo: 'penguino://reset-password',
    });
    return { error: error ? error.message : null };
  };

  const updatePassword = async (newPassword: string) => {
    const client = getSupabaseClient();
    if (!client) return { error: 'Supabase is not configured.' };
    if (!onlineRef.current) {
      return { error: 'Internet connection is required to update password.' };
    }
    if (newPassword.length < 8) {
      return { error: 'Password must be at least 8 characters long.' };
    }
    const { data, error } = await client.auth.updateUser({ password: newPassword });
    if (error) return { error: error.message };
    if (data.user) {
      userRef.current = data.user;
      setUser(data.user);
    }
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
        isOnline,
        syncing,
        pendingCount,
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
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
