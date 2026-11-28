import type { QuizAttempt, QuizDeck, QuizFolder, UserStats } from '@/types/quiz';
import { DEFAULT_MASTER_PROMPT } from './defaultPrompt';
import { STARTER_DECK } from './starterDeck';

const KEYS = {
  DECKS: 'penguino_decks_v1',
  FOLDERS: 'penguino_folders_v1',
  ATTEMPTS: 'penguino_attempts_v1',
  STATS: 'penguino_stats_v1',
  PROMPT: 'penguino_prompt_v2',
  MUTED: 'penguino_muted_v1',
  SEEDED: 'penguino_seeded_v1',
} as const;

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
  if (idx >= 0) {
    decks[idx] = deck;
  } else {
    decks.unshift(deck);
  }
  window.localStorage.setItem(KEYS.DECKS, JSON.stringify(decks));
}

export function deleteDeck(id: string): void {
  if (!isBrowser()) return;
  const decks = getDecks().filter((d) => d.id !== id);
  window.localStorage.setItem(KEYS.DECKS, JSON.stringify(decks));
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
}

export function moveDecksToFolder(deckIds: string[], folderId?: string): void {
  if (!isBrowser()) return;
  const idSet = new Set(deckIds);
  const decks = getDecks().map((d) =>
    idSet.has(d.id) ? { ...d, folderId } : d
  );
  window.localStorage.setItem(KEYS.DECKS, JSON.stringify(decks));
}

export function getAttempts(): QuizAttempt[] {
  if (!isBrowser()) return [];
  return safeParse<QuizAttempt[]>(window.localStorage.getItem(KEYS.ATTEMPTS), []);
}

export function clearAttempts(): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(KEYS.ATTEMPTS, JSON.stringify([]));
}

export function saveAttempt(attempt: QuizAttempt): void {
  if (!isBrowser()) return;
  const attempts = getAttempts();
  attempts.unshift(attempt);
  // Keep latest 50 attempts
  window.localStorage.setItem(KEYS.ATTEMPTS, JSON.stringify(attempts.slice(0, 50)));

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
  return updated;
}

export function getSavedPrompt(): string {
  if (!isBrowser()) return DEFAULT_MASTER_PROMPT;
  return window.localStorage.getItem(KEYS.PROMPT) ?? DEFAULT_MASTER_PROMPT;
}

export function savePrompt(prompt: string): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(KEYS.PROMPT, prompt);
}

export function resetPrompt(): string {
  if (isBrowser()) {
    window.localStorage.removeItem(KEYS.PROMPT);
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

export function resetAccountData(): void {
  if (!isBrowser()) return;
  Object.values(KEYS).forEach((key) => {
    window.localStorage.removeItem(key);
  });
}
