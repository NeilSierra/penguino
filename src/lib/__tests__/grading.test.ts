import { describe, expect, it } from 'vitest';
import {
  gradeEnumeration,
  gradeIdentification,
  gradeModifiedTrueFalse,
  gradeMultipleChoice,
  levenshteinDistance,
} from '../grading';

describe('levenshteinDistance', () => {
  it('computes edit distance accurately', () => {
    expect(levenshteinDistance('stack', 'stack')).toBe(0);
    expect(levenshteinDistance('varible', 'variable')).toBe(1);
    expect(levenshteinDistance('kitten', 'sitting')).toBe(3);
  });
});

describe('gradeIdentification', () => {
  it('enforces exact case-sensitive match in strict mode', () => {
    expect(gradeIdentification('Variable', 'Variable', true).isCorrect).toBe(true);
    expect(gradeIdentification('variable', 'Variable', true).isCorrect).toBe(false);
    expect(gradeIdentification('Varible', 'Variable', true).isCorrect).toBe(false);
  });

  it('supports aliases separated by |', () => {
    expect(gradeIdentification('CPU', 'CPU | Central Processing Unit', true).isCorrect).toBe(true);
    expect(
      gradeIdentification('central processing unit', 'CPU | Central Processing Unit', false)
        .isCorrect
    ).toBe(true);
  });

  it('allows minor typos in lenient mode based on target word length', () => {
    // Length <= 4: 0 typos allowed
    expect(gradeIdentification('html', 'HTML', false).isCorrect).toBe(true);
    expect(gradeIdentification('htnl', 'HTML', false).isCorrect).toBe(false);

    // Length 5-8: 1 typo allowed
    expect(gradeIdentification('varible', 'Variable', false).isCorrect).toBe(true);
    expect(gradeIdentification('vrble', 'Variable', false).isCorrect).toBe(false);

    // Length >= 9: 2 typos allowed
    expect(gradeIdentification('algoritms', 'Algorithms', false).isCorrect).toBe(true);
  });
});

describe('gradeEnumeration', () => {
  it('matches items regardless of order and awards partial credit', () => {
    const res = gradeEnumeration(['Blue', 'Red', ''], 'Red | Green | Blue', false);
    expect(res.matchedCount).toBe(2);
    expect(res.totalExpected).toBe(3);
    expect(res.isCorrect).toBe(false);
    expect(res.score).toBeCloseTo(2 / 3);
    expect(res.matchedItems).toEqual([true, true, false]);
  });

  it('prevents duplicate answers from double-counting', () => {
    const res = gradeEnumeration(['Red', 'Red', 'Green'], 'Red | Green | Blue', false);
    expect(res.matchedCount).toBe(2);
    expect(res.matchedItems).toEqual([true, false, true]);
  });

  it('awards full score when all items match', () => {
    const res = gradeEnumeration(['CSS', 'HTML', 'JavaScript'], 'HTML | CSS | JavaScript', false);
    expect(res.isCorrect).toBe(true);
    expect(res.score).toBe(1);
  });
});

describe('gradeMultipleChoice', () => {
  it('matches primary answer cleanly', () => {
    expect(gradeMultipleChoice('Stack', 'Stack').isCorrect).toBe(true);
    expect(gradeMultipleChoice('Queue', 'Stack').isCorrect).toBe(false);
  });
});

describe('gradeModifiedTrueFalse', () => {
  it('grades True answers and False + replacement answers accurately', () => {
    expect(gradeModifiedTrueFalse('True', '', 'True', false)).toEqual({
      isCorrect: true,
      score: 1,
    });
    expect(gradeModifiedTrueFalse('False', 'RAM', 'False | RAM', false)).toEqual({
      isCorrect: true,
      score: 1,
    });
    expect(gradeModifiedTrueFalse('False', 'ROM', 'False | RAM', false)).toEqual({
      isCorrect: false,
      score: 0,
    });
    expect(gradeModifiedTrueFalse('True', '', 'False | RAM', false)).toEqual({
      isCorrect: false,
      score: 0,
    });
  });
});
