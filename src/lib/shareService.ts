import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import { saveDeck, saveFolder } from '@/lib/storage';
import type { Question, QuizDeck, QuizFolder } from '@/types/quiz';

export type ShareKind = 'deck' | 'folder';

export interface SharedDeckSnapshot {
  title: string;
  description?: string;
  questions: Question[];
}

export interface SharedItemPayload {
  deck?: SharedDeckSnapshot;
  folder?: { name: string };
  decks?: SharedDeckSnapshot[];
}

export interface SharedItemRecord {
  code: string;
  kind: ShareKind;
  title: string;
  payload: SharedItemPayload;
  created_at: string;
}

const CODE_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

function generateShareCode(length = 8): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return out;
}

export function extractShareCode(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/share\/([a-zA-Z0-9_-]{4,24})(?:[/?#]|$)/);
  if (urlMatch?.[1]) {
    return urlMatch[1].toLowerCase();
  }

  const schemeMatch = trimmed.match(/^penguino:\/\/share\/([a-zA-Z0-9_-]{4,24})(?:[/?#]|$)/i);
  if (schemeMatch?.[1]) {
    return schemeMatch[1].toLowerCase();
  }

  if (/^[a-zA-Z0-9_-]{4,24}$/.test(trimmed)) {
    return trimmed.toLowerCase();
  }

  return null;
}

function toDeckSnapshot(deck: QuizDeck): SharedDeckSnapshot {
  return {
    title: deck.title,
    description: deck.description,
    questions: deck.questions,
  };
}

function cloneQuestions(questions: Question[]): Question[] {
  const stamp = Date.now();
  return questions.map((q, idx) => ({
    ...q,
    id: `q-${stamp}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
  }));
}

export async function createShareLink(params: {
  kind: ShareKind;
  deck?: QuizDeck;
  folder?: QuizFolder;
  decks?: QuizDeck[];
  userId?: string | null;
}): Promise<{ code: string; url: string }> {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured. Sharing requires a Supabase connection.');
  }
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase client is unavailable.');
  }

  let title = '';
  let payload: SharedItemPayload = {};

  if (params.kind === 'deck') {
    if (!params.deck) throw new Error('Missing deck to share.');
    title = params.deck.title;
    payload = { deck: toDeckSnapshot(params.deck) };
  } else {
    if (!params.folder) throw new Error('Missing folder to share.');
    const folderDecks = params.decks ?? [];
    title = params.folder.name;
    payload = {
      folder: { name: params.folder.name },
      decks: folderDecks.map(toDeckSnapshot),
    };
  }

  const code = generateShareCode(8);
  const { error } = await client.from('shared_items').insert({
    code,
    kind: params.kind,
    title,
    payload,
    user_id: params.userId ?? null,
  });

  if (error) {
    throw new Error(error.message || 'Failed to create share link.');
  }

  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://penguino.vercel.app';

  return {
    code,
    url: `${origin}/share/${code}`,
  };
}

export async function fetchSharedItem(rawCode: string): Promise<SharedItemRecord | null> {
  const code = extractShareCode(rawCode);
  if (!code) return null;

  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await client
    .from('shared_items')
    .select('code, kind, title, payload, created_at')
    .eq('code', code)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || 'Failed to load shared item.');
  }
  return (data as SharedItemRecord | null) ?? null;
}

export function importSharedItem(item: SharedItemRecord): {
  importedDecks: QuizDeck[];
  importedFolder?: QuizFolder;
} {
  const now = new Date().toISOString();
  const stamp = Date.now();

  if (item.kind === 'deck' && item.payload.deck) {
    const snap = item.payload.deck;
    const deck: QuizDeck = {
      id: `deck-${stamp}-${Math.random().toString(36).slice(2, 7)}`,
      title: snap.title || item.title,
      description: snap.description,
      questions: cloneQuestions(snap.questions ?? []),
      createdAt: now,
    };
    saveDeck(deck);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('penguino:decks-updated'));
    }
    return { importedDecks: [deck] };
  }

  if (item.kind === 'folder' && item.payload.folder) {
    const folder: QuizFolder = {
      id: `folder-${stamp}-${Math.random().toString(36).slice(2, 6)}`,
      name: item.payload.folder.name || item.title,
      createdAt: now,
    };
    saveFolder(folder);

    const snaps = item.payload.decks ?? [];
    const importedDecks: QuizDeck[] = snaps.map((snap, idx) => {
      const deck: QuizDeck = {
        id: `deck-${stamp}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        title: snap.title,
        description: snap.description,
        folderId: folder.id,
        questions: cloneQuestions(snap.questions ?? []),
        createdAt: now,
      };
      saveDeck(deck);
      return deck;
    });

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('penguino:folders-updated'));
      window.dispatchEvent(new CustomEvent('penguino:decks-updated'));
    }
    return { importedDecks, importedFolder: folder };
  }

  throw new Error('Shared item payload is invalid.');
}
