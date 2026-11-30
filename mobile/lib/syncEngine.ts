import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSupabaseClient } from './supabase';
import {
  getAttempts,
  getDecks,
  getFolders,
  getOutbox,
  getUserStats,
  notifyStorageListeners,
  setOutbox,
  STORAGE_KEYS,
} from './storage';
import type {
  Question,
  QuestionResult,
  QuizAttempt,
  QuizDeck,
  QuizFolder,
  UserStats,
} from './shared/quiz';

interface DeckRow {
  user_id: string;
  id: string;
  title: string;
  description: string | null;
  folder_id: string | null;
  questions: Question[];
  created_at: string;
  last_played_at: string | null;
  best_score: number | null;
  is_starter: boolean;
}

interface FolderRow {
  user_id: string;
  id: string;
  name: string;
  created_at: string;
}

interface AttemptRow {
  user_id: string;
  id: string;
  deck_id: string;
  deck_title: string;
  completed_at: string;
  score_percent: number;
  earned_points: number;
  total_points: number;
  max_streak: number;
  passed: boolean;
  mode: QuizAttempt['mode'];
  results: QuestionResult[];
}

interface StatsRow {
  user_id: string;
  best_streak: number;
  quizzes_completed: number;
  custom_prompt: string | null;
}

function toDeckRow(userId: string, deck: QuizDeck): DeckRow {
  return {
    user_id: userId,
    id: deck.id,
    title: deck.title,
    description: deck.description ?? null,
    folder_id: deck.folderId ?? null,
    questions: deck.questions,
    created_at: deck.createdAt,
    last_played_at: deck.lastPlayedAt ?? null,
    best_score: deck.bestScore ?? null,
    is_starter: Boolean(deck.isStarter),
  };
}

function fromDeckRow(row: DeckRow): QuizDeck {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    folderId: row.folder_id ?? undefined,
    questions: Array.isArray(row.questions) ? row.questions : [],
    createdAt: row.created_at,
    lastPlayedAt: row.last_played_at ?? undefined,
    bestScore: row.best_score ?? undefined,
    isStarter: row.is_starter || undefined,
  };
}

function toFolderRow(userId: string, folder: QuizFolder): FolderRow {
  return {
    user_id: userId,
    id: folder.id,
    name: folder.name,
    created_at: folder.createdAt,
  };
}

function fromFolderRow(row: FolderRow): QuizFolder {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
  };
}

function toAttemptRow(userId: string, attempt: QuizAttempt): AttemptRow {
  return {
    user_id: userId,
    id: attempt.id,
    deck_id: attempt.deckId,
    deck_title: attempt.deckTitle,
    completed_at: attempt.completedAt,
    score_percent: attempt.scorePercent,
    earned_points: attempt.earnedPoints,
    total_points: attempt.totalPoints,
    max_streak: attempt.maxStreak,
    passed: attempt.passed,
    mode: attempt.mode,
    results: attempt.results,
  };
}

function fromAttemptRow(row: AttemptRow): QuizAttempt {
  return {
    id: row.id,
    deckId: row.deck_id,
    deckTitle: row.deck_title,
    completedAt: row.completed_at,
    scorePercent: row.score_percent,
    earnedPoints: Number(row.earned_points),
    totalPoints: Number(row.total_points),
    maxStreak: row.max_streak,
    passed: row.passed,
    mode: row.mode,
    results: Array.isArray(row.results) ? row.results : [],
  };
}

export async function flushOutbox(userId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  const ops = await getOutbox();
  if (ops.length === 0) return;

  const [decks, folders, attempts, stats, prompt] = await Promise.all([
    getDecks(),
    getFolders(),
    getAttempts(),
    getUserStats(),
    AsyncStorage.getItem(STORAGE_KEYS.PROMPT),
  ]);

  const deckMap = new Map(decks.map((d) => [d.id, d]));
  const folderMap = new Map(folders.map((f) => [f.id, f]));
  const attemptMap = new Map(attempts.map((a) => [a.id, a]));

  for (const op of ops) {
    if (op.type === 'reset_all') {
      await Promise.all([
        client.from('decks').delete().eq('user_id', userId),
        client.from('folders').delete().eq('user_id', userId),
        client.from('quiz_attempts').delete().eq('user_id', userId),
        client.from('user_stats').delete().eq('user_id', userId),
      ]);
    } else if (op.type === 'upsert_deck') {
      const deck = deckMap.get(op.id);
      if (deck) {
        const { error } = await client
          .from('decks')
          .upsert(toDeckRow(userId, deck), { onConflict: 'user_id,id' });
        if (error) throw error;
      }
    } else if (op.type === 'delete_deck') {
      const { error } = await client
        .from('decks')
        .delete()
        .eq('user_id', userId)
        .eq('id', op.id);
      if (error) throw error;
    } else if (op.type === 'upsert_folder') {
      const folder = folderMap.get(op.id);
      if (folder) {
        const { error } = await client
          .from('folders')
          .upsert(toFolderRow(userId, folder), { onConflict: 'user_id,id' });
        if (error) throw error;
      }
    } else if (op.type === 'delete_folder') {
      await client.from('folders').delete().eq('user_id', userId).eq('id', op.id);
      await client
        .from('decks')
        .update({ folder_id: null })
        .eq('user_id', userId)
        .eq('folder_id', op.id);
    } else if (op.type === 'upsert_attempt') {
      const attempt = attemptMap.get(op.id);
      if (attempt) {
        const { error } = await client
          .from('quiz_attempts')
          .upsert(toAttemptRow(userId, attempt), { onConflict: 'user_id,id' });
        if (error) throw error;
      }
    } else if (op.type === 'clear_attempts') {
      const { error } = await client.from('quiz_attempts').delete().eq('user_id', userId);
      if (error) throw error;
    } else if (op.type === 'upsert_stats') {
      const { error } = await client.from('user_stats').upsert(
        {
          user_id: userId,
          best_streak: stats.bestStreak,
          quizzes_completed: stats.quizzesCompleted,
          custom_prompt: prompt ?? null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
      if (error) throw error;
    }
  }

  await setOutbox([]);
}

export async function syncWithCloud(userId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  await flushOutbox(userId);

  const [decksRes, foldersRes, attemptsRes, statsRes] = await Promise.all([
    client.from('decks').select('*').eq('user_id', userId),
    client.from('folders').select('*').eq('user_id', userId),
    client
      .from('quiz_attempts')
      .select('*')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })
      .limit(50),
    client.from('user_stats').select('*').eq('user_id', userId).maybeSingle(),
  ]);

  if (decksRes.error) throw decksRes.error;
  if (foldersRes.error) throw foldersRes.error;
  if (attemptsRes.error) throw attemptsRes.error;
  if (statsRes.error) throw statsRes.error;

  const remoteDecks = ((decksRes.data as DeckRow[]) ?? []).map(fromDeckRow);
  const remoteFolders = ((foldersRes.data as FolderRow[]) ?? []).map(fromFolderRow);
  const remoteAttempts = ((attemptsRes.data as AttemptRow[]) ?? []).map(fromAttemptRow);
  const statsRow = statsRes.data as StatsRow | null;
  const remoteStats: UserStats = {
    bestStreak: statsRow?.best_streak ?? 0,
    quizzesCompleted: statsRow?.quizzes_completed ?? 0,
  };
  const remotePrompt = statsRow?.custom_prompt ?? null;

  const [localDecks, localFolders, localAttempts, localStats, localPrompt] = await Promise.all([
    getDecks(),
    getFolders(),
    getAttempts(),
    getUserStats(),
    AsyncStorage.getItem(STORAGE_KEYS.PROMPT),
  ]);

  const deckMap = new Map<string, QuizDeck>();
  for (const d of remoteDecks) deckMap.set(d.id, d);
  const decksToPush: QuizDeck[] = [];

  for (const local of localDecks) {
    const remote = deckMap.get(local.id);
    if (!remote) {
      if (local.isStarter) {
        continue;
      }
      deckMap.set(local.id, local);
      decksToPush.push(local);
    } else {
      const mergedBest =
        local.bestScore !== undefined && remote.bestScore !== undefined
          ? Math.max(local.bestScore, remote.bestScore)
          : local.bestScore ?? remote.bestScore;
      const mergedLastPlayed =
        local.lastPlayedAt && remote.lastPlayedAt
          ? local.lastPlayedAt > remote.lastPlayedAt
            ? local.lastPlayedAt
            : remote.lastPlayedAt
          : local.lastPlayedAt ?? remote.lastPlayedAt;

      const mergedDeck: QuizDeck = {
        ...remote,
        bestScore: mergedBest,
        lastPlayedAt: mergedLastPlayed,
      };
      deckMap.set(local.id, mergedDeck);
      if (mergedBest !== remote.bestScore || mergedLastPlayed !== remote.lastPlayedAt) {
        decksToPush.push(mergedDeck);
      }
    }
  }

  const folderMap = new Map<string, QuizFolder>();
  for (const f of remoteFolders) folderMap.set(f.id, f);
  const foldersToPush: QuizFolder[] = [];
  for (const local of localFolders) {
    if (!folderMap.has(local.id)) {
      folderMap.set(local.id, local);
      foldersToPush.push(local);
    }
  }

  const attemptMap = new Map<string, QuizAttempt>();
  for (const a of remoteAttempts) attemptMap.set(a.id, a);
  const attemptsToPush: QuizAttempt[] = [];
  for (const local of localAttempts) {
    if (!attemptMap.has(local.id)) {
      attemptMap.set(local.id, local);
      attemptsToPush.push(local);
    }
  }

  const mergedDecks = Array.from(deckMap.values());
  const mergedFolders = Array.from(folderMap.values());
  const mergedAttempts = Array.from(attemptMap.values())
    .sort((a, b) => (b.completedAt > a.completedAt ? 1 : -1))
    .slice(0, 50);

  const mergedStats: UserStats = {
    bestStreak: Math.max(localStats.bestStreak, remoteStats.bestStreak),
    quizzesCompleted: Math.max(localStats.quizzesCompleted, remoteStats.quizzesCompleted),
  };
  const mergedPrompt = remotePrompt ?? localPrompt;

  await AsyncStorage.setItem(STORAGE_KEYS.DECKS, JSON.stringify(mergedDecks));
  await AsyncStorage.setItem(STORAGE_KEYS.FOLDERS, JSON.stringify(mergedFolders));
  await AsyncStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(mergedAttempts));
  await AsyncStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(mergedStats));
  if (mergedPrompt) {
    await AsyncStorage.setItem(STORAGE_KEYS.PROMPT, mergedPrompt);
  }
  await AsyncStorage.setItem(STORAGE_KEYS.SEEDED, 'true');

  if (decksToPush.length > 0) {
    await client
      .from('decks')
      .upsert(decksToPush.map((d) => toDeckRow(userId, d)), { onConflict: 'user_id,id' });
  }
  if (foldersToPush.length > 0) {
    await client
      .from('folders')
      .upsert(foldersToPush.map((f) => toFolderRow(userId, f)), { onConflict: 'user_id,id' });
  }
  if (attemptsToPush.length > 0) {
    await client
      .from('quiz_attempts')
      .upsert(attemptsToPush.map((a) => toAttemptRow(userId, a)), { onConflict: 'user_id,id' });
  }
  await client.from('user_stats').upsert(
    {
      user_id: userId,
      best_streak: mergedStats.bestStreak,
      quizzes_completed: mergedStats.quizzesCompleted,
      custom_prompt: mergedPrompt,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );

  notifyStorageListeners();
}

export async function saveToCloud(userId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  const [decksRes, foldersRes, attemptsRes] = await Promise.all([
    client.from('decks').select('id').eq('user_id', userId),
    client.from('folders').select('id').eq('user_id', userId),
    client.from('quiz_attempts').select('id').eq('user_id', userId),
  ]);
  if (decksRes.error) throw decksRes.error;
  if (foldersRes.error) throw foldersRes.error;
  if (attemptsRes.error) throw attemptsRes.error;

  const [localDecksRaw, localFolders, localAttempts, localStats, localPrompt] = await Promise.all([
    getDecks(),
    getFolders(),
    getAttempts(),
    getUserStats(),
    AsyncStorage.getItem(STORAGE_KEYS.PROMPT),
  ]);

  const localDecks = localDecksRaw.filter((d) => !d.isStarter);
  const localDeckIds = new Set(localDecks.map((d) => d.id));
  const localFolderIds = new Set(localFolders.map((f) => f.id));
  const localAttemptIds = new Set(localAttempts.map((a) => a.id));

  const staleDeckIds = ((decksRes.data as { id: string }[]) ?? [])
    .map((r) => r.id)
    .filter((id) => !localDeckIds.has(id));
  const staleFolderIds = ((foldersRes.data as { id: string }[]) ?? [])
    .map((r) => r.id)
    .filter((id) => !localFolderIds.has(id));
  const staleAttemptIds = ((attemptsRes.data as { id: string }[]) ?? [])
    .map((r) => r.id)
    .filter((id) => !localAttemptIds.has(id));

  if (localDecks.length > 0) {
    const { error } = await client
      .from('decks')
      .upsert(localDecks.map((d) => toDeckRow(userId, d)), { onConflict: 'user_id,id' });
    if (error) throw error;
  }
  if (localFolders.length > 0) {
    const { error } = await client
      .from('folders')
      .upsert(localFolders.map((f) => toFolderRow(userId, f)), { onConflict: 'user_id,id' });
    if (error) throw error;
  }
  if (localAttempts.length > 0) {
    const { error } = await client
      .from('quiz_attempts')
      .upsert(localAttempts.map((a) => toAttemptRow(userId, a)), { onConflict: 'user_id,id' });
    if (error) throw error;
  }

  const { error: statsError } = await client.from('user_stats').upsert(
    {
      user_id: userId,
      best_streak: localStats.bestStreak,
      quizzes_completed: localStats.quizzesCompleted,
      custom_prompt: localPrompt ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );
  if (statsError) throw statsError;

  if (staleDeckIds.length > 0) {
    const { error } = await client
      .from('decks')
      .delete()
      .eq('user_id', userId)
      .in('id', staleDeckIds);
    if (error) throw error;
  }
  if (staleFolderIds.length > 0) {
    const { error } = await client
      .from('folders')
      .delete()
      .eq('user_id', userId)
      .in('id', staleFolderIds);
    if (error) throw error;
  }
  if (localAttempts.length === 0) {
    const { error } = await client.from('quiz_attempts').delete().eq('user_id', userId);
    if (error) throw error;
  } else if (staleAttemptIds.length > 0) {
    const { error } = await client
      .from('quiz_attempts')
      .delete()
      .eq('user_id', userId)
      .in('id', staleAttemptIds);
    if (error) throw error;
  }

  await setOutbox([]);
}

export async function loadFromCloud(userId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  const [decksRes, foldersRes, attemptsRes, statsRes] = await Promise.all([
    client.from('decks').select('*').eq('user_id', userId),
    client.from('folders').select('*').eq('user_id', userId),
    client
      .from('quiz_attempts')
      .select('*')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })
      .limit(50),
    client.from('user_stats').select('*').eq('user_id', userId).maybeSingle(),
  ]);

  if (decksRes.error) throw decksRes.error;
  if (foldersRes.error) throw foldersRes.error;
  if (attemptsRes.error) throw attemptsRes.error;
  if (statsRes.error) throw statsRes.error;

  const remoteDecks = ((decksRes.data as DeckRow[]) ?? []).map(fromDeckRow);
  const remoteFolders = ((foldersRes.data as FolderRow[]) ?? []).map(fromFolderRow);
  const remoteAttempts = ((attemptsRes.data as AttemptRow[]) ?? [])
    .map(fromAttemptRow)
    .sort((a, b) => (b.completedAt > a.completedAt ? 1 : -1))
    .slice(0, 50);
  const statsRow = statsRes.data as StatsRow | null;
  const remoteStats: UserStats = {
    bestStreak: statsRow?.best_streak ?? 0,
    quizzesCompleted: statsRow?.quizzes_completed ?? 0,
  };
  const remotePrompt = statsRow?.custom_prompt ?? null;

  await AsyncStorage.setItem(STORAGE_KEYS.DECKS, JSON.stringify(remoteDecks));
  await AsyncStorage.setItem(STORAGE_KEYS.FOLDERS, JSON.stringify(remoteFolders));
  await AsyncStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(remoteAttempts));
  await AsyncStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(remoteStats));
  if (remotePrompt) {
    await AsyncStorage.setItem(STORAGE_KEYS.PROMPT, remotePrompt);
  } else {
    await AsyncStorage.removeItem(STORAGE_KEYS.PROMPT);
  }
  await AsyncStorage.setItem(STORAGE_KEYS.SEEDED, 'true');
  await setOutbox([]);

  notifyStorageListeners();
}

export async function fetchAppLikes(voterKey: string): Promise<{
  count: number;
  liked: boolean;
}> {
  const client = getSupabaseClient();
  if (!client) return { count: 0, liked: false };

  const [countRes, ownRes] = await Promise.all([
    client.from('app_likes').select('*', { count: 'exact', head: true }),
    client.from('app_likes').select('voter_key').eq('voter_key', voterKey).maybeSingle(),
  ]);

  if (countRes.error) throw countRes.error;
  if (ownRes.error) throw ownRes.error;

  return {
    count: countRes.count ?? 0,
    liked: Boolean(ownRes.data),
  };
}

export async function toggleAppLike(
  voterKey: string,
  currentlyLiked: boolean,
  userId?: string | null
): Promise<{ count: number; liked: boolean }> {
  const client = getSupabaseClient();
  if (!client) return { count: currentlyLiked ? 0 : 1, liked: !currentlyLiked };

  if (currentlyLiked) {
    const { error } = await client.from('app_likes').delete().eq('voter_key', voterKey);
    if (error) throw error;
  } else {
    const { error } = await client
      .from('app_likes')
      .upsert({ voter_key: voterKey, user_id: userId ?? null }, { onConflict: 'voter_key' });
    if (error) throw error;
  }

  return fetchAppLikes(voterKey);
}

export async function submitFeedback(params: {
  category: string;
  message: string;
  email?: string;
  userId?: string | null;
}): Promise<void> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase is not configured.');
  }

  const { error } = await client.from('feedback').insert({
    user_id: params.userId ?? null,
    category: params.category,
    message: params.message.trim(),
    email: params.email?.trim() || null,
  });

  if (error) throw error;
}
