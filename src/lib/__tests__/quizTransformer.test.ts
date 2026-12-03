import { describe, expect, it } from 'vitest';
import type { FormatConversion, Question } from '@/types/quiz';
import { transformQuestions } from '../quizTransformer';

const SAMPLE_QUESTIONS: Question[] = [
  {
    id: '1',
    type: 'multiple_choice',
    question: 'MC Question',
    answer: 'A',
    distractor_1: 'B',
    distractor_2: 'C',
    distractor_3: 'D',
    explanation: '',
    canConvertToMc: true,
  },
  {
    id: '2',
    type: 'identification',
    question: 'ID Question with distractors',
    answer: 'CPU | Central Processing Unit',
    distractor_1: 'RAM',
    distractor_2: 'GPU',
    distractor_3: 'SSD',
    explanation: '',
    canConvertToMc: true,
  },
  {
    id: '3',
    type: 'identification',
    question: 'ID Question without distractors',
    answer: 'HTTP',
    distractor_1: '',
    distractor_2: '',
    distractor_3: '',
    explanation: '',
    canConvertToMc: false,
  },
  {
    id: '4',
    type: 'enumeration',
    question: 'Enum Question',
    answer: 'Red | Green | Blue',
    distractor_1: '',
    distractor_2: '',
    distractor_3: '',
    explanation: '',
    canConvertToMc: false,
  },
];

describe('transformQuestions', () => {
  it('filters by includedTypes', () => {
    const res = transformQuestions(SAMPLE_QUESTIONS, {
      includedTypes: ['multiple_choice', 'enumeration'],
      formatConversion: 'original',
      shuffleQuestions: false,
      shuffleChoices: false,
    });
    expect(res).toHaveLength(2);
    expect(res.map((r) => r.original.id)).toEqual(['1', '4']);
  });

  it('converts eligible identification to multiple_choice in legacy all_mc mode', () => {
    const res = transformQuestions(SAMPLE_QUESTIONS, {
      includedTypes: ['multiple_choice', 'identification'],
      formatConversion: 'all_mc' as unknown as FormatConversion,
      shuffleQuestions: false,
      shuffleChoices: false,
    });

    expect(res[0].effectiveType).toBe('multiple_choice');
    expect(res[1].effectiveType).toBe('multiple_choice');
    expect(res[1].choices).toEqual(['CPU', 'RAM', 'GPU', 'SSD']);
    // Question 3 lacks distractors so it must remain identification
    expect(res[2].effectiveType).toBe('identification');
  });

  it('converts multiple_choice to identification in legacy all_id mode', () => {
    const res = transformQuestions(SAMPLE_QUESTIONS, {
      includedTypes: ['multiple_choice', 'identification', 'enumeration'],
      formatConversion: 'all_id' as unknown as FormatConversion,
      shuffleQuestions: false,
      shuffleChoices: false,
    });

    expect(res[0].effectiveType).toBe('identification');
    expect(res[0].choices).toEqual([]);
    expect(res[3].effectiveType).toBe('enumeration');
    expect(res[3].enumerationCount).toBe(3);
  });

  it('supports custom_mix percentages (0%, 50%, 100%) across convertible questions', () => {
    const convertiblePool: Question[] = [
      SAMPLE_QUESTIONS[0],
      SAMPLE_QUESTIONS[1],
      {
        ...SAMPLE_QUESTIONS[0],
        id: '1b',
      },
      {
        ...SAMPLE_QUESTIONS[1],
        id: '2b',
      },
      SAMPLE_QUESTIONS[2], // non-convertible ID
    ];

    const res100 = transformQuestions(convertiblePool, {
      includedTypes: ['multiple_choice', 'identification'],
      formatConversion: 'custom_mix',
      mcMixPercent: 100,
      shuffleQuestions: false,
      shuffleChoices: false,
    });
    expect(res100.filter((r) => r.effectiveType === 'multiple_choice')).toHaveLength(4);
    expect(res100[4].effectiveType).toBe('identification');

    const res0 = transformQuestions(convertiblePool, {
      includedTypes: ['multiple_choice', 'identification'],
      formatConversion: 'custom_mix',
      mcMixPercent: 0,
      shuffleQuestions: false,
      shuffleChoices: false,
    });
    expect(res0.filter((r) => r.effectiveType === 'multiple_choice')).toHaveLength(0);
    expect(res0.filter((r) => r.effectiveType === 'identification')).toHaveLength(5);

    const res50 = transformQuestions(convertiblePool, {
      includedTypes: ['multiple_choice', 'identification'],
      formatConversion: 'custom_mix',
      mcMixPercent: 50,
      shuffleQuestions: false,
      shuffleChoices: false,
    });
    expect(res50.filter((r) => r.effectiveType === 'multiple_choice')).toHaveLength(2);
    expect(res50[4].effectiveType).toBe('identification');
  });

  it('keeps enumeration, true_false, and modified_true_false non-convertible across all conversion modes', () => {
    const questions = [
      ...SAMPLE_QUESTIONS,
      {
        id: '5',
        type: 'true_false' as const,
        question: 'True/False Question',
        answer: 'True',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: '',
        canConvertToMc: false,
      },
      {
        id: '6',
        type: 'modified_true_false' as const,
        question: 'The __CPU__ is volatile.',
        answer: 'False | RAM',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: '',
        canConvertToMc: false,
      },
    ];

    for (const formatConversion of ['custom_mix', 'random_mix'] as const) {
      const res = transformQuestions(
        questions,
        {
          includedTypes: ['enumeration', 'true_false', 'modified_true_false'],
          formatConversion,
          shuffleQuestions: false,
          shuffleChoices: false,
        },
        () => 0.1
      );
      expect(res.map((r) => r.effectiveType)).toEqual([
        'enumeration',
        'true_false',
        'modified_true_false',
      ]);
    }
  });

  it('converts modified_true_false to true_false when convertMtfToTf is enabled and respects questionLimit', () => {
    const questions = [
      ...SAMPLE_QUESTIONS,
      {
        id: '5',
        type: 'modified_true_false' as const,
        question: 'The __CPU__ is volatile.',
        answer: 'False | RAM',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: '',
        canConvertToMc: false,
      },
    ];

    const res = transformQuestions(questions, {
      includedTypes: ['multiple_choice', 'modified_true_false'],
      formatConversion: 'original',
      shuffleQuestions: false,
      shuffleChoices: false,
      convertMtfToTf: true,
      questionLimit: 2,
    });

    expect(res).toHaveLength(2);
    expect(res[1].effectiveType).toBe('true_false');
  });
});
