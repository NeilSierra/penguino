import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_MASTER_PROMPT } from './shared/defaultPrompt';
import { STARTER_DECK } from './shared/starterDeck';
import type { QuizAttempt, QuizDeck, QuizFolder, UserStats } from './shared/quiz';

export const STORAGE_KEYS = {
  DECKS: 'penguino_decks_v1',
  FOLDERS: 'penguino_folders_v1',
  ATTEMPTS: 'penguino_attempts_v1',
  STATS: 'penguino_stats_v1',
  PROMPT: 'penguino_prompt_v2',
  MUTED: 'penguino_muted_v1',
  SEEDED: 'penguino_seeded_v1',
  VOTER_ID: 'penguino_voter_id_v1',
  OUTBOX: 'penguino_sync_outbox_v1',
  THEME: 'penguino_theme_v1',
  UI_SIZE: 'penguino_ui_size_v1',
  AUTO_SAVE: 'penguino_auto_save_v1',
  VOLUME: 'penguino_volume_v1',
  PROMPT_PREFS: 'penguino_prompt_prefs',
} as const;

export type AutoSaveMode = 'off' | 'on_new_quiz' | 'always';

export async function getAutoSaveMode(): Promise<AutoSaveMode> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.AUTO_SAVE);
  if (raw === 'off' || raw === 'on_new_quiz' || raw === 'always') {
    return raw;
  }
  return 'on_new_quiz';
}

export async function setAutoSaveMode(mode: AutoSaveMode): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.AUTO_SAVE, mode);
}

export type SyncOp =
  | { type: 'upsert_deck'; id: string }
  | { type: 'delete_deck'; id: string }
  | { type: 'upsert_folder'; id: string }
  | { type: 'delete_folder'; id: string }
  | { type: 'upsert_attempt'; id: string }
  | { type: 'clear_attempts' }
  | { type: 'upsert_stats' }
  | { type: 'reset_all' };

export function coalesceOutbox(queue: SyncOp[], nextOp: SyncOp): SyncOp[] {
  if (nextOp.type === 'reset_all') {
    return [nextOp];
  }

  let filtered = queue.filter((op) => op.type !== 'reset_all');

  switch (nextOp.type) {
    case 'upsert_deck':
    case 'delete_deck':
      filtered = filtered.filter(
        (op) =>
          !((op.type === 'upsert_deck' || op.type === 'delete_deck') && op.id === nextOp.id)
      );
      break;
    case 'upsert_folder':
    case 'delete_folder':
      filtered = filtered.filter(
        (op) =>
          !((op.type === 'upsert_folder' || op.type === 'delete_folder') && op.id === nextOp.id)
      );
      break;
    case 'upsert_attempt':
      filtered = filtered.filter(
        (op) => !(op.type === 'upsert_attempt' && op.id === nextOp.id)
      );
      break;
    case 'clear_attempts':
      filtered = filtered.filter(
        (op) => op.type !== 'upsert_attempt' && op.type !== 'clear_attempts'
      );
      break;
    case 'upsert_stats':
      filtered = filtered.filter((op) => op.type !== 'upsert_stats');
      break;
  }

  return [...filtered, nextOp];
}

type StorageListener = () => void;
const listeners = new Set<StorageListener>();

export function subscribeStorage(listener: StorageListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function notifyStorageListeners(): void {
  listeners.forEach((fn) => fn());
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const DEFAULT_STATS: UserStats = { bestStreak: 0, quizzesCompleted: 0 };

export async function getOutbox(): Promise<SyncOp[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.OUTBOX);
  return safeParse<SyncOp[]>(raw, []);
}

export async function setOutbox(ops: SyncOp[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.OUTBOX, JSON.stringify(ops));
}

async function enqueueSyncOp(op: SyncOp, isNewQuiz = false): Promise<void> {
  const mode = await getAutoSaveMode();
  if (mode === 'off') return;
  if (mode === 'on_new_quiz' && !isNewQuiz) return;
  const current = await getOutbox();
  const next = coalesceOutbox(current, op);
  await setOutbox(next);
}

export async function ensureStarterDeckSeeded(): Promise<QuizDeck[]> {
  const seeded = await AsyncStorage.getItem(STORAGE_KEYS.SEEDED);
  const existing = await getDecks();
  if (!seeded && existing.length === 0) {
    const initial = [STARTER_DECK];
    await AsyncStorage.setItem(STORAGE_KEYS.DECKS, JSON.stringify(initial));
    await AsyncStorage.setItem(STORAGE_KEYS.SEEDED, 'true');
    return initial;
  }
  if (!seeded) {
    await AsyncStorage.setItem(STORAGE_KEYS.SEEDED, 'true');
  }
  return existing;
}

export async function getDecks(): Promise<QuizDeck[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.DECKS);
  return safeParse<QuizDeck[]>(raw, []);
}

export async function getDeckById(id: string): Promise<QuizDeck | undefined> {
  const decks = await getDecks();
  return decks.find((d) => d.id === id);
}

export async function saveDeck(deck: QuizDeck): Promise<void> {
  const decks = await getDecks();
  const idx = decks.findIndex((d) => d.id === deck.id);
  const isNew = idx < 0;
  const stamped: QuizDeck = { ...deck, updatedAt: new Date().toISOString() };
  if (idx >= 0) {
    decks[idx] = stamped;
  } else {
    decks.unshift(stamped);
  }
  await AsyncStorage.setItem(STORAGE_KEYS.DECKS, JSON.stringify(decks));
  await enqueueSyncOp({ type: 'upsert_deck', id: stamped.id }, isNew);
  notifyStorageListeners();
}

export async function deleteDeck(id: string): Promise<void> {
  const decks = (await getDecks()).filter((d) => d.id !== id);
  await AsyncStorage.setItem(STORAGE_KEYS.DECKS, JSON.stringify(decks));
  await enqueueSyncOp({ type: 'delete_deck', id });
  notifyStorageListeners();
}

export async function getFolders(): Promise<QuizFolder[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.FOLDERS);
  return safeParse<QuizFolder[]>(raw, []);
}

export async function saveFolder(folder: QuizFolder): Promise<void> {
  const folders = await getFolders();
  const idx = folders.findIndex((f) => f.id === folder.id);
  if (idx >= 0) {
    folders[idx] = folder;
  } else {
    folders.push(folder);
  }
  await AsyncStorage.setItem(STORAGE_KEYS.FOLDERS, JSON.stringify(folders));
  await enqueueSyncOp({ type: 'upsert_folder', id: folder.id });
  notifyStorageListeners();
}

export async function deleteFolder(id: string): Promise<void> {
  const folders = (await getFolders()).filter((f) => f.id !== id);
  await AsyncStorage.setItem(STORAGE_KEYS.FOLDERS, JSON.stringify(folders));
  const decks = (await getDecks()).map((d) =>
    d.folderId === id ? { ...d, folderId: undefined } : d
  );
  await AsyncStorage.setItem(STORAGE_KEYS.DECKS, JSON.stringify(decks));
  await enqueueSyncOp({ type: 'delete_folder', id });
  notifyStorageListeners();
}

export async function moveDecksToFolder(deckIds: string[], folderId?: string): Promise<void> {
  const idSet = new Set(deckIds);
  const decks = (await getDecks()).map((d) =>
    idSet.has(d.id) ? { ...d, folderId } : d
  );
  await AsyncStorage.setItem(STORAGE_KEYS.DECKS, JSON.stringify(decks));
  for (const id of deckIds) {
    await enqueueSyncOp({ type: 'upsert_deck', id });
  }
  notifyStorageListeners();
}

export async function getAttempts(): Promise<QuizAttempt[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.ATTEMPTS);
  return safeParse<QuizAttempt[]>(raw, []);
}

export async function clearAttempts(): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify([]));
  await enqueueSyncOp({ type: 'clear_attempts' });
  notifyStorageListeners();
}

export async function saveAttempt(attempt: QuizAttempt): Promise<void> {
  const attempts = await getAttempts();
  attempts.unshift(attempt);
  await AsyncStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(attempts.slice(0, 50)));
  await enqueueSyncOp({ type: 'upsert_attempt', id: attempt.id });

  const deck = await getDeckById(attempt.deckId);
  if (deck) {
    await saveDeck({
      ...deck,
      lastPlayedAt: attempt.completedAt,
      bestScore:
        deck.bestScore !== undefined
          ? Math.max(deck.bestScore, attempt.scorePercent)
          : attempt.scorePercent,
    });
  } else {
    notifyStorageListeners();
  }
}

export async function getUserStats(): Promise<UserStats> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.STATS);
  const parsed = safeParse<Partial<UserStats>>(raw, DEFAULT_STATS);
  return {
    bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
    quizzesCompleted:
      typeof parsed.quizzesCompleted === 'number' ? parsed.quizzesCompleted : 0,
  };
}

export async function recordStudySession(attemptMaxStreak = 0): Promise<UserStats> {
  const current = await getUserStats();
  const updated: UserStats = {
    bestStreak: Math.max(current.bestStreak, attemptMaxStreak),
    quizzesCompleted: current.quizzesCompleted + 1,
  };
  await AsyncStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(updated));
  await enqueueSyncOp({ type: 'upsert_stats' });
  notifyStorageListeners();
  return updated;
}

export async function getSavedPrompt(): Promise<string> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.PROMPT);
  return raw ?? DEFAULT_MASTER_PROMPT;
}

export async function savePrompt(prompt: string): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.PROMPT, prompt);
  await enqueueSyncOp({ type: 'upsert_stats' });
}

export async function resetPrompt(): Promise<string> {
  await AsyncStorage.removeItem(STORAGE_KEYS.PROMPT);
  await enqueueSyncOp({ type: 'upsert_stats' });
  return DEFAULT_MASTER_PROMPT;
}

export async function resetAccountData(): Promise<void> {
  await AsyncStorage.multiRemove([
    STORAGE_KEYS.DECKS,
    STORAGE_KEYS.FOLDERS,
    STORAGE_KEYS.ATTEMPTS,
    STORAGE_KEYS.STATS,
    STORAGE_KEYS.PROMPT,
    STORAGE_KEYS.SEEDED,
  ]);
  await enqueueSyncOp({ type: 'reset_all' });
  notifyStorageListeners();
}

export async function getOrCreateVoterKey(userId?: string | null): Promise<string> {
  if (userId) return `user:${userId}`;
  let id = await AsyncStorage.getItem(STORAGE_KEYS.VOTER_ID);
  if (!id) {
    id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    await AsyncStorage.setItem(STORAGE_KEYS.VOTER_ID, id);
  }
  return `device:${id}`;
}

export async function getSoundVolume(): Promise<number> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.VOLUME);
  if (raw === null) return 100;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return 100;
  return Math.max(0, Math.min(100, Math.round(parsed)));
}

export async function setSoundVolume(volume: number): Promise<void> {
  const clamped = Math.max(0, Math.min(100, Math.round(volume)));
  await AsyncStorage.setItem(STORAGE_KEYS.VOLUME, String(clamped));
}

export interface EngagementPromptPrefs {
  loveDismissedForever?: boolean;
  feedbackDismissedForever?: boolean;
  feedbackSubmitted?: boolean;
  lastPromptQuizzesCount?: number;
}

export async function getEngagementPromptPrefs(): Promise<EngagementPromptPrefs> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.PROMPT_PREFS);
  return safeParse<EngagementPromptPrefs>(raw, {});
}

export async function setEngagementPromptPrefs(
  patch: Partial<EngagementPromptPrefs>
): Promise<EngagementPromptPrefs> {
  const current = await getEngagementPromptPrefs();
  const next: EngagementPromptPrefs = { ...current, ...patch };
  await AsyncStorage.setItem(STORAGE_KEYS.PROMPT_PREFS, JSON.stringify(next));
  return next;
}
