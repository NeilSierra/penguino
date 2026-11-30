import { getSupabaseClient } from './supabase';
import type {
  Question,
  QuestionResult,
  QuizAttempt,
  QuizDeck,
  QuizFolder,
  UserStats,
} from '@/types/quiz';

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

async function getSignedInUserId(): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data.session?.user?.id ?? null;
}

export async function pushDeckToCloud(deck: QuizDeck): Promise<void> {
  const client = getSupabaseClient();
  const userId = await getSignedInUserId();
  if (!client || !userId) return;
  await client.from('decks').upsert(toDeckRow(userId, deck), { onConflict: 'user_id,id' });
}

export async function pushDecksToCloud(decks: QuizDeck[]): Promise<void> {
  const client = getSupabaseClient();
  const userId = await getSignedInUserId();
  if (!client || !userId || decks.length === 0) return;
  await client
    .from('decks')
    .upsert(decks.map((d) => toDeckRow(userId, d)), { onConflict: 'user_id,id' });
}

export async function removeDeckFromCloud(deckId: string): Promise<void> {
  const client = getSupabaseClient();
  const userId = await getSignedInUserId();
  if (!client || !userId) return;
  await client.from('decks').delete().eq('user_id', userId).eq('id', deckId);
}

export async function pushFolderToCloud(folder: QuizFolder): Promise<void> {
  const client = getSupabaseClient();
  const userId = await getSignedInUserId();
  if (!client || !userId) return;
  await client
    .from('folders')
    .upsert(toFolderRow(userId, folder), { onConflict: 'user_id,id' });
}

export async function removeFolderFromCloud(folderId: string): Promise<void> {
  const client = getSupabaseClient();
  const userId = await getSignedInUserId();
  if (!client || !userId) return;
  await client.from('folders').delete().eq('user_id', userId).eq('id', folderId);
  await client
    .from('decks')
    .update({ folder_id: null })
    .eq('user_id', userId)
    .eq('folder_id', folderId);
}

export async function pushAttemptToCloud(attempt: QuizAttempt): Promise<void> {
  const client = getSupabaseClient();
  const userId = await getSignedInUserId();
  if (!client || !userId) return;
  await client
    .from('quiz_attempts')
    .upsert(toAttemptRow(userId, attempt), { onConflict: 'user_id,id' });
}

export async function removeAttemptFromCloud(attemptId: string): Promise<void> {
  const client = getSupabaseClient();
  const userId = await getSignedInUserId();
  if (!client || !userId) return;
  await client.from('quiz_attempts').delete().eq('user_id', userId).eq('id', attemptId);
}

export async function clearCloudAttempts(): Promise<void> {
  const client = getSupabaseClient();
  const userId = await getSignedInUserId();
  if (!client || !userId) return;
  await client.from('quiz_attempts').delete().eq('user_id', userId);
}

export async function pushStatsAndPromptToCloud(
  stats: UserStats,
  customPrompt?: string | null
): Promise<void> {
  const client = getSupabaseClient();
  const userId = await getSignedInUserId();
  if (!client || !userId) return;

  const payload: Partial<StatsRow> & { user_id: string; updated_at: string } = {
    user_id: userId,
    best_streak: stats.bestStreak,
    quizzes_completed: stats.quizzesCompleted,
    updated_at: new Date().toISOString(),
  };

  if (customPrompt !== undefined) {
    payload.custom_prompt = customPrompt;
  }

  await client.from('user_stats').upsert(payload, { onConflict: 'user_id' });
}

export async function clearAllCloudAccountData(): Promise<void> {
  const client = getSupabaseClient();
  const userId = await getSignedInUserId();
  if (!client || !userId) return;
  await Promise.all([
    client.from('decks').delete().eq('user_id', userId),
    client.from('folders').delete().eq('user_id', userId),
    client.from('quiz_attempts').delete().eq('user_id', userId),
    client.from('user_stats').delete().eq('user_id', userId),
  ]);
}

export interface CloudSnapshot {
  decks: QuizDeck[];
  folders: QuizFolder[];
  attempts: QuizAttempt[];
  stats: UserStats;
  customPrompt: string | null;
}

export async function fetchCloudSnapshot(userId: string): Promise<CloudSnapshot> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      decks: [],
      folders: [],
      attempts: [],
      stats: { bestStreak: 0, quizzesCompleted: 0 },
      customPrompt: null,
    };
  }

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

  const statsRow = statsRes.data as StatsRow | null;

  return {
    decks: ((decksRes.data as DeckRow[]) ?? []).map(fromDeckRow),
    folders: ((foldersRes.data as FolderRow[]) ?? []).map(fromFolderRow),
    attempts: ((attemptsRes.data as AttemptRow[]) ?? []).map(fromAttemptRow),
    stats: {
      bestStreak: statsRow?.best_streak ?? 0,
      quizzesCompleted: statsRow?.quizzes_completed ?? 0,
    },
    customPrompt: statsRow?.custom_prompt ?? null,
  };
}

// --- Likes & Feedback ---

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
  currentlyLiked: boolean
): Promise<{ count: number; liked: boolean }> {
  const client = getSupabaseClient();
  if (!client) return { count: currentlyLiked ? 0 : 1, liked: !currentlyLiked };

  const userId = await getSignedInUserId();

  if (currentlyLiked) {
    const { error } = await client.from('app_likes').delete().eq('voter_key', voterKey);
    if (error) throw error;
  } else {
    const { error } = await client
      .from('app_likes')
      .upsert({ voter_key: voterKey, user_id: userId }, { onConflict: 'voter_key' });
    if (error) throw error;
  }

  return fetchAppLikes(voterKey);
}

export async function submitFeedback(params: {
  category: string;
  message: string;
  email?: string;
}): Promise<void> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase is not configured.');
  }

  const userId = await getSignedInUserId();
  const { error } = await client.from('feedback').insert({
    user_id: userId,
    category: params.category,
    message: params.message.trim(),
    email: params.email?.trim() || null,
  });

  if (error) throw error;
}
