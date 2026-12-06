import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  extractShareCode,
  importSharedItem,
  type SharedItemRecord,
} from '@/lib/shareService';

const savedDecks: unknown[] = [];
const savedFolders: unknown[] = [];

vi.mock('@/lib/storage', () => ({
  saveDeck: (d: unknown) => savedDecks.push(d),
  saveFolder: (f: unknown) => savedFolders.push(f),
}));

describe('extractShareCode', () => {
  it('extracts code from raw code, web URL, and deep link', () => {
    expect(extractShareCode('K7M2P9X4')).toBe('k7m2p9x4');
    expect(extractShareCode('https://penguino.vercel.app/share/k7m2p9x4')).toBe('k7m2p9x4');
    expect(extractShareCode('http://localhost:3000/share/AbC12345?ref=qr')).toBe('abc12345');
    expect(extractShareCode('penguino://share/xy12zw34')).toBe('xy12zw34');
  });

  it('returns null for empty or invalid input', () => {
    expect(extractShareCode('')).toBeNull();
    expect(extractShareCode('   ')).toBeNull();
    expect(extractShareCode('not a valid share link!')).toBeNull();
  });
});

describe('importSharedItem', () => {
  beforeEach(() => {
    savedDecks.length = 0;
    savedFolders.length = 0;
  });

  it('imports a shared deck with fresh IDs', () => {
    const record: SharedItemRecord = {
      code: 'k7m2p9x4',
      kind: 'deck',
      title: 'Bio 101',
      created_at: '2026-12-07T00:00:00.000Z',
      payload: {
        deck: {
          title: 'Bio 101',
          description: 'Cells',
          questions: [
            {
              id: 'orig-q1',
              type: 'identification',
              question: 'Powerhouse of the cell?',
              answer: 'Mitochondria',
              distractor_1: '',
              distractor_2: '',
              distractor_3: '',
              explanation: 'Produces ATP.',
              canConvertToMc: false,
            },
          ],
        },
      },
    };

    const res = importSharedItem(record);
    expect(res.importedFolder).toBeUndefined();
    expect(res.importedDecks).toHaveLength(1);
    expect(res.importedDecks[0].title).toBe('Bio 101');
    expect(res.importedDecks[0].questions[0].id).not.toBe('orig-q1');
    expect(savedDecks).toHaveLength(1);
  });

  it('imports a shared folder and assigns all decks to the new folder', () => {
    const record: SharedItemRecord = {
      code: 'f1234567',
      kind: 'folder',
      title: 'Midterms',
      created_at: '2026-12-07T00:00:00.000Z',
      payload: {
        folder: { name: 'Midterms' },
        decks: [
          { title: 'Deck A', questions: [] },
          { title: 'Deck B', questions: [] },
        ],
      },
    };

    const res = importSharedItem(record);
    expect(res.importedFolder?.name).toBe('Midterms');
    expect(res.importedDecks).toHaveLength(2);
    expect(res.importedDecks[0].folderId).toBe(res.importedFolder?.id);
    expect(res.importedDecks[1].folderId).toBe(res.importedFolder?.id);
    expect(savedFolders).toHaveLength(1);
    expect(savedDecks).toHaveLength(2);
  });
});
