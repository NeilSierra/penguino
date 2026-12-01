import { describe, expect, it } from 'vitest';
import {
  parseCsvToQuestions,
  parseJsonToQuestions,
  parseQuizInput,
} from '../csvParser';

describe('parseCsvToQuestions', () => {
  it('parses valid 7-column CSV with quoted commas and UTF-8 BOM', () => {
    const csv = `\uFEFFtype,question,answer,distractor_1,distractor_2,distractor_3,explanation
multiple_choice,"Which data structure operates on a Last-In, First-Out (LIFO) principle?",Stack,Queue,Linked List,Binary Tree,"A stack pushes and pops elements from the top, following LIFO."
identification,"A _____ is a named storage location.",Variable,Constant,Function,Operator,"Variables store mutable data."
enumeration,"List the three primary RGB colors.",Red | Green | Blue,,,,"RGB stands for Red, Green, and Blue."`;

    const result = parseCsvToQuestions(csv);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(result.validQuestions).toHaveLength(3);
    expect(result.validQuestions[0].type).toBe('multiple_choice');
    expect(result.validQuestions[0].canConvertToMc).toBe(true);
    expect(result.validQuestions[1].type).toBe('identification');
    expect(result.validQuestions[2].type).toBe('enumeration');
    expect(result.validQuestions[2].canConvertToMc).toBe(false);
  });

  it('normalizes type aliases (mc, id, enum) and strips markdown code fences', () => {
    const csv = `\`\`\`csv
TYPE, Question , Answer , distractor_1, distractor_2, distractor_3, explanation
mc,Q1,A1,D1,D2,D3,Exp1
id,Q2,A2,D1,D2,D3,Exp2
enum,Q3,Item 1 | Item 2,,,,Exp3
\`\`\``;

    const result = parseCsvToQuestions(csv);
    expect(result.errors).toEqual([]);
    expect(result.validQuestions.map((q) => q.type)).toEqual([
      'multiple_choice',
      'identification',
      'enumeration',
    ]);
  });

  it('warns when an identification row is missing distractors and disables MC conversion', () => {
    const csv = `type,question,answer,distractor_1,distractor_2,distractor_3,explanation
identification,What does CPU stand for?,Central Processing Unit,,,,`;

    const result = parseCsvToQuestions(csv);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toHaveLength(1);
    expect(result.validQuestions).toHaveLength(1);
    expect(result.validQuestions[0].canConvertToMc).toBe(false);
  });

  it('rejects multiple_choice rows missing distractors and invalid types', () => {
    const csv = `type,question,answer,distractor_1,distractor_2,distractor_3,explanation
multiple_choice,Missing distractors,Yes,No,,,
unknown_type,Bad type,Answer,,,,`;

    const result = parseCsvToQuestions(csv);
    expect(result.validQuestions).toHaveLength(0);
    expect(result.errors).toHaveLength(2);
  });
});

describe('parseJsonToQuestions & parseQuizInput', () => {
  it('parses JSON object with title, description, questions, and code fences', () => {
    const json = `\`\`\`json
{
  "title": "Biology - Cell Structure - Midterm",
  "description": "Covers cell organelles and functions.",
  "questions": [
    {
      "type": "multiple_choice",
      "question": "Which organelle produces ATP?",
      "answer": "Mitochondria",
      "distractor_1": "Nucleus",
      "distractor_2": "Ribosome",
      "distractor_3": "Lysosome",
      "explanation": "Mitochondria are the powerhouse of the cell."
    },
    {
      "type": "enumeration",
      "question": "List primary RGB colors.",
      "answer": "Red | Green | Blue",
      "distractor_1": "",
      "distractor_2": "",
      "distractor_3": "",
      "explanation": "RGB stands for Red, Green, Blue."
    }
  ]
}
\`\`\``;

    const result = parseQuizInput(json);
    expect(result.errors).toEqual([]);
    expect(result.format).toBe('json');
    expect(result.title).toBe('Biology - Cell Structure - Midterm');
    expect(result.description).toBe('Covers cell organelles and functions.');
    expect(result.validQuestions).toHaveLength(2);
    expect(result.validQuestions[0].type).toBe('multiple_choice');
    expect(result.validQuestions[1].type).toBe('enumeration');
  });

  it('parses a bare JSON array of questions', () => {
    const json = JSON.stringify([
      {
        type: 'id',
        question: 'What does CPU stand for?',
        answer: 'Central Processing Unit',
        distractor_1: 'Control Processing Unit',
        distractor_2: 'Central Power Unit',
        distractor_3: 'Core Program Unit',
        explanation: 'CPU stands for Central Processing Unit.',
      },
    ]);

    const result = parseJsonToQuestions(json);
    expect(result.errors).toEqual([]);
    expect(result.validQuestions).toHaveLength(1);
    expect(result.validQuestions[0].type).toBe('identification');
    expect(result.validQuestions[0].canConvertToMc).toBe(true);
  });

  it('still auto-detects and parses CSV via parseQuizInput', () => {
    const csv = `type,question,answer,distractor_1,distractor_2,distractor_3,explanation
multiple_choice,Q1,A1,D1,D2,D3,Exp1`;

    const result = parseQuizInput(csv);
    expect(result.errors).toEqual([]);
    expect(result.format).toBe('csv');
    expect(result.validQuestions).toHaveLength(1);
  });

  it('reports invalid JSON clearly', () => {
    const result = parseQuizInput('{ bad json }');
    expect(result.validQuestions).toHaveLength(0);
    expect(result.errors[0]).toMatch(/^Invalid JSON:/);
  });

  it('parses true_false questions and rejects invalid true_false answers', () => {
    const json = JSON.stringify([
      {
        type: 'true_false',
        question: 'Water boils at 100°C at sea level.',
        answer: 'true',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: 'At 1 atm, water boils at 100°C.',
      },
      {
        type: 'tf',
        question: 'The sun revolves around the Earth.',
        answer: 'F',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: 'The Earth revolves around the Sun.',
      },
      {
        type: 'true_false',
        question: 'Invalid TF answer.',
        answer: 'Maybe',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: '',
      },
    ]);

    const result = parseJsonToQuestions(json);
    expect(result.validQuestions).toHaveLength(2);
    expect(result.validQuestions[0].type).toBe('true_false');
    expect(result.validQuestions[0].answer).toBe('True');
    expect(result.validQuestions[0].canConvertToMc).toBe(false);
    expect(result.validQuestions[1].answer).toBe('False');
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toContain('True/False question answer must be "True" or "False".');
  });

  it('parses modified_true_false questions and validates false replacements', () => {
    const json = JSON.stringify([
      {
        type: 'modified_true_false',
        question: 'The __CPU__ executes instructions.',
        answer: 'true',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: 'CPU executes instructions.',
      },
      {
        type: 'mtf',
        question: 'The __CPU__ stores files permanently.',
        answer: 'false | Hard Drive',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: 'Hard Drive stores files permanently.',
      },
      {
        type: 'modified_true_false',
        question: 'Missing replacement.',
        answer: 'False',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: '',
      },
    ]);

    const result = parseJsonToQuestions(json);
    expect(result.validQuestions).toHaveLength(2);
    expect(result.validQuestions[0].type).toBe('modified_true_false');
    expect(result.validQuestions[0].answer).toBe('True');
    expect(result.validQuestions[1].answer).toBe('False | Hard Drive');
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toContain('False | replacement');
  });
});
