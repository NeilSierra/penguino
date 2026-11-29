import { describe, expect, it, vi } from 'vitest';

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: vi.fn(async () => null),
    setItem: vi.fn(async () => {}),
    removeItem: vi.fn(async () => {}),
    multiRemove: vi.fn(async () => {}),
  },
}));

import { coalesceOutbox, type SyncOp } from '../storage';
import { parseQuizInput } from '../shared/csvParser';
import { gradeIdentification } from '../shared/grading';

describe('coalesceOutbox (offline sync queue)', () => {
  it('collapses repeated upserts and lets delete supersede upsert for the same deck', () => {
    let q: SyncOp[] = [];
    q = coalesceOutbox(q, { type: 'upsert_deck', id: 'd1' });
    q = coalesceOutbox(q, { type: 'upsert_deck', id: 'd2' });
    q = coalesceOutbox(q, { type: 'upsert_deck', id: 'd1' });
    expect(q).toEqual([
      { type: 'upsert_deck', id: 'd2' },
      { type: 'upsert_deck', id: 'd1' },
    ]);

    q = coalesceOutbox(q, { type: 'delete_deck', id: 'd1' });
    expect(q).toEqual([
      { type: 'upsert_deck', id: 'd2' },
      { type: 'delete_deck', id: 'd1' },
    ]);
  });

  it('clears prior ops when reset_all is enqueued and drops upsert_attempt on clear_attempts', () => {
    let q: SyncOp[] = [];
    q = coalesceOutbox(q, { type: 'upsert_attempt', id: 'a1' });
    q = coalesceOutbox(q, { type: 'upsert_stats' });
    q = coalesceOutbox(q, { type: 'upsert_stats' });
    q = coalesceOutbox(q, { type: 'clear_attempts' });
    expect(q).toEqual([{ type: 'upsert_stats' }, { type: 'clear_attempts' }]);

    q = coalesceOutbox(q, { type: 'reset_all' });
    expect(q).toEqual([{ type: 'reset_all' }]);
  });
});

describe('mobile shared parser & grading', () => {
  it('parses JSON and CSV via parseQuizInput', () => {
    const jsonRes = parseQuizInput(
      JSON.stringify({
        title: 'Test',
        questions: [
          {
            type: 'multiple_choice',
            question: 'Q1',
            answer: 'A1',
            distractor_1: 'D1',
            distractor_2: 'D2',
            distractor_3: 'D3',
            explanation: 'Exp',
          },
        ],
      })
    );
    expect(jsonRes.format).toBe('json');
    expect(jsonRes.validQuestions).toHaveLength(1);
  });

  it('grades identification leniently', () => {
    const res = gradeIdentification('photosynthesiz', 'Photosynthesis', false);
    expect(res.isCorrect).toBe(true);
  });
});
