import type { QuizAttempt, QuizDeck, QuizFolder, UserStats } from '@/types/quiz';
import { DEFAULT_MASTER_PROMPT } from './defaultPrompt';
import { STARTER_DECK } from './starterDeck';
import {
  clearAllCloudAccountData,
  clearCloudAttempts,
  fetchCloudSnapshot,
  pushAttemptToCloud,
  pushDeckToCloud,
  pushDecksToCloud,
  pushFolderToCloud,
  pushStatsAndPromptToCloud,
  removeAttemptFromCloud,
  removeDeckFromCloud,
  removeFolderFromCloud,
} from './supabaseSync';

const KEYS = {
  DECKS: 'penguino_decks_v1',
  FOLDERS: 'penguino_folders_v1',
  ATTEMPTS: 'penguino_attempts_v1',
  STATS: 'penguino_stats_v1',
  PROMPT: 'penguino_prompt_v2',
  MUTED: 'penguino_muted_v1',
  SEEDED: 'penguino_seeded_v1',
  VOTER_ID: 'penguino_voter_id_v1',
  AUTO_SAVE: 'penguino_auto_save_v1',
  VOLUME: 'penguino_volume_v1',
  PROMPT_PREFS: 'penguino_prompt_prefs',
} as const;

export type AutoSaveMode = 'off' | 'on_new_quiz' | 'always';

export function getAutoSaveMode(): AutoSaveMode {
  if (!isBrowser()) return 'always';
  const raw = window.localStorage.getItem(KEYS.AUTO_SAVE);
  if (raw === 'off' || raw === 'on_new_quiz' || raw === 'always') {
    return raw;
  }
  return 'always';
}

export function setAutoSaveMode(mode: AutoSaveMode): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(KEYS.AUTO_SAVE, mode);
}

const isBrowser = () => typeof window !== 'undefined';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function ensureStarterDeckSeeded(): QuizDeck[] {
  if (!isBrowser()) return [];
  const seeded = window.localStorage.getItem(KEYS.SEEDED);
  const existing = getDecks();
  if (!seeded && existing.length === 0) {
    const initial = [STARTER_DECK];
    window.localStorage.setItem(KEYS.DECKS, JSON.stringify(initial));
    window.localStorage.setItem(KEYS.SEEDED, 'true');
    return initial;
  }
  if (!seeded) {
    window.localStorage.setItem(KEYS.SEEDED, 'true');
  }
  return existing;
}

export function getDecks(): QuizDeck[] {
  if (!isBrowser()) return [];
  return safeParse<QuizDeck[]>(window.localStorage.getItem(KEYS.DECKS), []);
}

export function getDeckById(id: string): QuizDeck | undefined {
  return getDecks().find((d) => d.id === id);
}

export function saveDeck(deck: QuizDeck): void {
  if (!isBrowser()) return;
  const decks = getDecks();
  const idx = decks.findIndex((d) => d.id === deck.id);
  const isNew = idx < 0;
  const stamped: QuizDeck = { ...deck, updatedAt: new Date().toISOString() };
  if (idx >= 0) {
    decks[idx] = stamped;
  } else {
    decks.unshift(stamped);
  }
  window.localStorage.setItem(KEYS.DECKS, JSON.stringify(decks));
  const mode = getAutoSaveMode();
  if (mode === 'always' || (mode === 'on_new_quiz' && isNew)) {
    void pushDeckToCloud(stamped).catch(() => {});
  }
}

export function deleteDeck(id: string): void {
  if (!isBrowser()) return;
  const decks = getDecks().filter((d) => d.id !== id);
  window.localStorage.setItem(KEYS.DECKS, JSON.stringify(decks));
  if (getAutoSaveMode() === 'always') {
    void removeDeckFromCloud(id).catch(() => {});
  }
}

export function getFolders(): QuizFolder[] {
  if (!isBrowser()) return [];
  return safeParse<QuizFolder[]>(window.localStorage.getItem(KEYS.FOLDERS), []);
}

export function saveFolder(folder: QuizFolder): void {
  if (!isBrowser()) return;
  const folders = getFolders();
  const idx = folders.findIndex((f) => f.id === folder.id);
  if (idx >= 0) {
    folders[idx] = folder;
  } else {
    folders.push(folder);
  }
  window.localStorage.setItem(KEYS.FOLDERS, JSON.stringify(folders));
  if (getAutoSaveMode() === 'always') {
    void pushFolderToCloud(folder).catch(() => {});
  }
}

export function deleteFolder(id: string): void {
  if (!isBrowser()) return;
  const folders = getFolders().filter((f) => f.id !== id);
  window.localStorage.setItem(KEYS.FOLDERS, JSON.stringify(folders));
  // Unassign folderId from decks that belonged to this folder
  const decks = getDecks().map((d) =>
    d.folderId === id ? { ...d, folderId: undefined } : d
  );
  window.localStorage.setItem(KEYS.DECKS, JSON.stringify(decks));
  if (getAutoSaveMode() === 'always') {
    void removeFolderFromCloud(id).catch(() => {});
  }
}

export function moveDecksToFolder(deckIds: string[], folderId?: string): void {
  if (!isBrowser()) return;
  const idSet = new Set(deckIds);
  const decks = getDecks().map((d) =>
    idSet.has(d.id) ? { ...d, folderId } : d
  );
  window.localStorage.setItem(KEYS.DECKS, JSON.stringify(decks));
  if (getAutoSaveMode() === 'always') {
    const updatedDecks = decks.filter((d) => idSet.has(d.id));
    void pushDecksToCloud(updatedDecks).catch(() => {});
  }
}

export function getAttempts(): QuizAttempt[] {
  if (!isBrowser()) return [];
  return safeParse<QuizAttempt[]>(window.localStorage.getItem(KEYS.ATTEMPTS), []);
}

export function clearAttempts(): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(KEYS.ATTEMPTS, JSON.stringify([]));
  if (getAutoSaveMode() === 'always') {
    void clearCloudAttempts().catch(() => {});
  }
}

export function saveAttempt(attempt: QuizAttempt): void {
  if (!isBrowser()) return;
  const attempts = getAttempts();
  attempts.unshift(attempt);
  // Keep latest 50 attempts
  window.localStorage.setItem(KEYS.ATTEMPTS, JSON.stringify(attempts.slice(0, 50)));
  if (getAutoSaveMode() === 'always') {
    void pushAttemptToCloud(attempt).catch(() => {});
  }

  // Update deck metadata (lastPlayedAt, bestScore)
  const deck = getDeckById(attempt.deckId);
  if (deck) {
    saveDeck({
      ...deck,
      lastPlayedAt: attempt.completedAt,
      bestScore:
        deck.bestScore !== undefined
          ? Math.max(deck.bestScore, attempt.scorePercent)
          : attempt.scorePercent,
    });
  }
}

const DEFAULT_STATS: UserStats = {
  bestStreak: 0,
  quizzesCompleted: 0,
};

export function getUserStats(): UserStats {
  if (!isBrowser()) return DEFAULT_STATS;
  const parsed = safeParse<Partial<UserStats>>(
    window.localStorage.getItem(KEYS.STATS),
    DEFAULT_STATS
  );
  return {
    bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
    quizzesCompleted:
      typeof parsed.quizzesCompleted === 'number' ? parsed.quizzesCompleted : 0,
  };
}

export function recordStudySession(attemptMaxStreak: number = 0): UserStats {
  if (!isBrowser()) return DEFAULT_STATS;
  const current = getUserStats();
  const updated: UserStats = {
    bestStreak: Math.max(current.bestStreak, attemptMaxStreak),
    quizzesCompleted: current.quizzesCompleted + 1,
  };
  window.localStorage.setItem(KEYS.STATS, JSON.stringify(updated));
  if (getAutoSaveMode() === 'always') {
    void pushStatsAndPromptToCloud(updated).catch(() => {});
  }
  return updated;
}

export function getSavedPrompt(): string {
  if (!isBrowser()) return DEFAULT_MASTER_PROMPT;
  return window.localStorage.getItem(KEYS.PROMPT) ?? DEFAULT_MASTER_PROMPT;
}

export function savePrompt(prompt: string): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(KEYS.PROMPT, prompt);
  void pushStatsAndPromptToCloud(getUserStats(), prompt).catch(() => {});
}

export function resetPrompt(): string {
  if (isBrowser()) {
    window.localStorage.removeItem(KEYS.PROMPT);
    void pushStatsAndPromptToCloud(getUserStats(), null).catch(() => {});
  }
  return DEFAULT_MASTER_PROMPT;
}

export function getMuted(): boolean {
  if (!isBrowser()) return false;
  return window.localStorage.getItem(KEYS.MUTED) === 'true';
}

export function setMuted(muted: boolean): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(KEYS.MUTED, String(muted));
}

export function getSoundVolume(): number {
  if (!isBrowser()) return 100;
  const raw = window.localStorage.getItem(KEYS.VOLUME);
  if (raw === null) return 100;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return 100;
  return Math.max(0, Math.min(100, Math.round(parsed)));
}

export function setSoundVolume(volume: number): void {
  if (!isBrowser()) return;
  const clamped = Math.max(0, Math.min(100, Math.round(volume)));
  window.localStorage.setItem(KEYS.VOLUME, String(clamped));
}

export interface EngagementPromptPrefs {
  loveDismissedForever?: boolean;
  feedbackDismissedForever?: boolean;
  feedbackSubmitted?: boolean;
  lastPromptQuizzesCount?: number;
}

export function getEngagementPromptPrefs(): EngagementPromptPrefs {
  if (!isBrowser()) return {};
  return safeParse<EngagementPromptPrefs>(
    window.localStorage.getItem(KEYS.PROMPT_PREFS),
    {}
  );
}

export function setEngagementPromptPrefs(
  patch: Partial<EngagementPromptPrefs>
): EngagementPromptPrefs {
  const next: EngagementPromptPrefs = {
    ...getEngagementPromptPrefs(),
    ...patch,
  };
  if (isBrowser()) {
    window.localStorage.setItem(KEYS.PROMPT_PREFS, JSON.stringify(next));
  }
  return next;
}

export function resetAccountData(): void {
  if (!isBrowser()) return;
  (Object.entries(KEYS) as Array<[keyof typeof KEYS, string]>).forEach(([k, key]) => {
    if (k !== 'VOTER_ID') {
      window.localStorage.removeItem(key);
    }
  });
  void clearAllCloudAccountData().catch(() => {});
}

export function getOrCreateVoterKey(userId?: string | null): string {
  if (userId) return `user:${userId}`;
  if (!isBrowser()) return 'device:ssr';
  let id = window.localStorage.getItem(KEYS.VOTER_ID);
  if (!id) {
    id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(KEYS.VOTER_ID, id);
  }
  return `device:${id}`;
}

export async function mergeAndSyncWithCloud(userId: string): Promise<void> {
  if (!isBrowser()) return;

  const cloud = await fetchCloudSnapshot(userId);
  const localDecks = getDecks();
  const localFolders = getFolders();
  const localAttempts = getAttempts();
  const localStats = getUserStats();
  const localPrompt = window.localStorage.getItem(KEYS.PROMPT);

  // Merge decks by id (keep highest bestScore / latest lastPlayedAt)
  const deckMap = new Map<string, QuizDeck>();
  for (const d of cloud.decks) {
    deckMap.set(d.id, d);
  }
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

  // Merge folders by id
  const folderMap = new Map<string, QuizFolder>();
  for (const f of cloud.folders) {
    folderMap.set(f.id, f);
  }
  const foldersToPush: QuizFolder[] = [];
  for (const local of localFolders) {
    if (!folderMap.has(local.id)) {
      folderMap.set(local.id, local);
      foldersToPush.push(local);
    }
  }

  // Merge attempts by id (newest first, max 50)
  const attemptMap = new Map<string, QuizAttempt>();
  for (const a of cloud.attempts) {
    attemptMap.set(a.id, a);
  }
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
    bestStreak: Math.max(localStats.bestStreak, cloud.stats.bestStreak),
    quizzesCompleted: Math.max(localStats.quizzesCompleted, cloud.stats.quizzesCompleted),
  };

  const mergedPrompt = cloud.customPrompt ?? localPrompt;

  window.localStorage.setItem(KEYS.DECKS, JSON.stringify(mergedDecks));
  window.localStorage.setItem(KEYS.FOLDERS, JSON.stringify(mergedFolders));
  window.localStorage.setItem(KEYS.ATTEMPTS, JSON.stringify(mergedAttempts));
  window.localStorage.setItem(KEYS.STATS, JSON.stringify(mergedStats));
  if (mergedPrompt) {
    window.localStorage.setItem(KEYS.PROMPT, mergedPrompt);
  }
  window.localStorage.setItem(KEYS.SEEDED, 'true');

  // Push local-only updates back to Supabase
  await Promise.all([
    pushDecksToCloud(decksToPush),
    ...foldersToPush.map((f) => pushFolderToCloud(f)),
    ...attemptsToPush.map((a) => pushAttemptToCloud(a)),
    pushStatsAndPromptToCloud(mergedStats, mergedPrompt),
  ]);

  window.dispatchEvent(new CustomEvent('penguino:decks-updated'));
}

export async function saveToCloud(userId: string): Promise<void> {
  if (!isBrowser()) return;

  const cloud = await fetchCloudSnapshot(userId);
  const localDecks = getDecks().filter((d) => !d.isStarter);
  const localFolders = getFolders();
  const localAttempts = getAttempts();
  const localStats = getUserStats();
  const localPrompt = window.localStorage.getItem(KEYS.PROMPT);

  const localDeckIds = new Set(localDecks.map((d) => d.id));
  const localFolderIds = new Set(localFolders.map((f) => f.id));
  const localAttemptIds = new Set(localAttempts.map((a) => a.id));

  const staleDeckIds = cloud.decks.filter((d) => !localDeckIds.has(d.id)).map((d) => d.id);
  const staleFolderIds = cloud.folders
    .filter((f) => !localFolderIds.has(f.id))
    .map((f) => f.id);
  const staleAttemptIds = cloud.attempts
    .filter((a) => !localAttemptIds.has(a.id))
    .map((a) => a.id);

  await Promise.all([
    pushDecksToCloud(localDecks),
    ...localFolders.map((f) => pushFolderToCloud(f)),
    ...localAttempts.map((a) => pushAttemptToCloud(a)),
    pushStatsAndPromptToCloud(localStats, localPrompt),
    ...staleDeckIds.map((id) => removeDeckFromCloud(id)),
    ...staleFolderIds.map((id) => removeFolderFromCloud(id)),
    ...(localAttempts.length === 0
      ? [clearCloudAttempts()]
      : staleAttemptIds.map((id) => removeAttemptFromCloud(id))),
  ]);
}

export async function loadFromCloud(userId: string): Promise<void> {
  if (!isBrowser()) return;

  const cloud = await fetchCloudSnapshot(userId);
  const attempts = cloud.attempts
    .slice()
    .sort((a, b) => (b.completedAt > a.completedAt ? 1 : -1))
    .slice(0, 50);

  window.localStorage.setItem(KEYS.DECKS, JSON.stringify(cloud.decks));
  window.localStorage.setItem(KEYS.FOLDERS, JSON.stringify(cloud.folders));
  window.localStorage.setItem(KEYS.ATTEMPTS, JSON.stringify(attempts));
  window.localStorage.setItem(KEYS.STATS, JSON.stringify(cloud.stats));
  if (cloud.customPrompt) {
    window.localStorage.setItem(KEYS.PROMPT, cloud.customPrompt);
  } else {
    window.localStorage.removeItem(KEYS.PROMPT);
  }
  window.localStorage.setItem(KEYS.SEEDED, 'true');

  window.dispatchEvent(new CustomEvent('penguino:decks-updated'));
}
