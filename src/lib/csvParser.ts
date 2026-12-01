import Papa from 'papaparse';
import type { Question, QuestionType } from '@/types/quiz';

export interface CsvParseResult {
  validQuestions: Question[];
  errors: string[];
  warnings: string[];
  format?: 'json' | 'csv';
  title?: string;
  description?: string;
}

function normalizeQuestionType(raw: string): QuestionType | null {
  const cleaned = raw.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (cleaned === 'multiple_choice' || cleaned === 'mc' || cleaned === 'multiplechoice') {
    return 'multiple_choice';
  }
  if (cleaned === 'identification' || cleaned === 'id' || cleaned === 'fill_in_the_blank') {
    return 'identification';
  }
  if (cleaned === 'enumeration' || cleaned === 'enum') {
    return 'enumeration';
  }
  if (
    cleaned === 'true_false' ||
    cleaned === 'true/false' ||
    cleaned === 'true_or_false' ||
    cleaned === 'tf'
  ) {
    return 'true_false';
  }
  if (
    cleaned === 'modified_true_false' ||
    cleaned === 'modified_true_or_false' ||
    cleaned === 'modified_true/false' ||
    cleaned === 'modified_tf' ||
    cleaned === 'mtf'
  ) {
    return 'modified_true_false';
  }
  return null;
}

function stripCodeFences(input: string): string {
  const trimmed = input.trim();
  const fenceMatch = trimmed.match(/^```(?:json|csv)?\s*\n([\s\S]*?)\n```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

function validateAndBuildQuestion(
  row: {
    type: string;
    question: string;
    answer: string;
    distractor_1: string;
    distractor_2: string;
    distractor_3: string;
    explanation: string;
  },
  label: string,
  index: number,
  errors: string[],
  warnings: string[]
): Question | null {
  const rawType = row.type.trim();
  const questionText = row.question.trim();
  const answerText = row.answer.trim();
  const d1 = row.distractor_1.trim();
  const d2 = row.distractor_2.trim();
  const d3 = row.distractor_3.trim();
  const explanation = row.explanation.trim();

  if (!rawType && !questionText && !answerText) {
    return null;
  }

  const type = normalizeQuestionType(rawType);
  if (!type) {
    errors.push(
      `${label}: Invalid question type "${rawType}". Must be multiple_choice, identification, enumeration, true_false, or modified_true_false.`
    );
    return null;
  }

  if (!questionText) {
    errors.push(`${label}: Missing question text.`);
    return null;
  }

  if (!answerText) {
    errors.push(`${label}: Missing answer text.`);
    return null;
  }

  const hasAllDistractors = Boolean(d1 && d2 && d3);

  if (type === 'multiple_choice' && !hasAllDistractors) {
    errors.push(
      `${label}: Multiple choice question requires distractor_1, distractor_2, and distractor_3.`
    );
    return null;
  }

  if (type === 'identification' && !hasAllDistractors) {
    warnings.push(
      `${label}: Identification question is missing one or more distractors — it will stay Identification even if "All Multiple Choice" is selected.`
    );
  }

  if (type === 'enumeration') {
    const items = answerText
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) {
      errors.push(`${label}: Enumeration answer has no valid items.`);
      return null;
    }
  }

  let normalizedAnswer = answerText;
  if (type === 'true_false') {
    const lower = answerText.toLowerCase();
    if (lower === 'true' || lower === 't') {
      normalizedAnswer = 'True';
    } else if (lower === 'false' || lower === 'f') {
      normalizedAnswer = 'False';
    } else {
      errors.push(`${label}: True/False question answer must be "True" or "False".`);
      return null;
    }
  } else if (type === 'modified_true_false') {
    const parts = answerText.split('|').map((s) => s.trim());
    const prefix = parts[0]?.toLowerCase() ?? '';
    if (prefix === 'true' || prefix === 't') {
      normalizedAnswer = 'True';
    } else if (prefix === 'false' || prefix === 'f') {
      const replacement = parts[1] ?? '';
      if (!replacement) {
        errors.push(
          `${label}: Modified True/False false answer must be formatted as "False | replacement".`
        );
        return null;
      }
      normalizedAnswer = `False | ${replacement}`;
    } else {
      errors.push(
        `${label}: Modified True/False answer must start with "True" or "False | replacement".`
      );
      return null;
    }
  }

  const isNonConvertible =
    type === 'true_false' || type === 'enumeration' || type === 'modified_true_false';

  return {
    id: `q-${index + 1}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    question: questionText,
    answer: normalizedAnswer,
    distractor_1: isNonConvertible ? '' : d1,
    distractor_2: isNonConvertible ? '' : d2,
    distractor_3: isNonConvertible ? '' : d3,
    explanation,
    canConvertToMc: !isNonConvertible && hasAllDistractors,
  };
}

export function parseCsvToQuestions(rawCsv: string): CsvParseResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const validQuestions: Question[] = [];

  // Strip UTF-8 BOM and optional markdown code fences
  const cleanedInput = stripCodeFences(rawCsv.replace(/^\uFEFF/, ''));

  if (!cleanedInput) {
    return {
      validQuestions: [],
      errors: ['CSV input is empty.'],
      warnings: [],
    };
  }

  const parsed = Papa.parse<Record<string, string>>(cleanedInput, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header) => header.replace(/^\uFEFF/, '').trim().toLowerCase(),
  });

  if (parsed.errors.length > 0) {
    for (const err of parsed.errors) {
      const rowNum = err.row !== undefined ? err.row + 2 : '?';
      errors.push(`Row ${rowNum}: ${err.message}`);
    }
  }

  const fields = parsed.meta.fields ?? [];
  const requiredHeaders = ['type', 'question', 'answer'];
  const missingHeaders = requiredHeaders.filter((h) => !fields.includes(h));
  if (missingHeaders.length > 0) {
    errors.push(
      `Missing required CSV header(s): ${missingHeaders.join(', ')}. Expected: type,question,answer,distractor_1,distractor_2,distractor_3,explanation`
    );
    return { validQuestions: [], errors, warnings };
  }

  parsed.data.forEach((row, index) => {
    const question = validateAndBuildQuestion(
      {
        type: row.type ?? '',
        question: row.question ?? '',
        answer: row.answer ?? '',
        distractor_1: row.distractor_1 ?? '',
        distractor_2: row.distractor_2 ?? '',
        distractor_3: row.distractor_3 ?? '',
        explanation: row.explanation ?? '',
      },
      `Row ${index + 2}`,
      index,
      errors,
      warnings
    );
    if (question) {
      validQuestions.push(question);
    }
  });

  if (validQuestions.length === 0 && errors.length === 0) {
    errors.push('No valid questions found in CSV.');
  }

  return { validQuestions, errors, warnings, format: 'csv' };
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : value == null ? '' : String(value);
}

export function parseJsonToQuestions(rawJson: string): CsvParseResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const validQuestions: Question[] = [];

  const cleanedInput = stripCodeFences(rawJson.replace(/^\uFEFF/, ''));

  if (!cleanedInput) {
    return {
      validQuestions: [],
      errors: ['JSON input is empty.'],
      warnings: [],
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleanedInput);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Malformed JSON';
    return {
      validQuestions: [],
      errors: [`Invalid JSON: ${message}`],
      warnings: [],
    };
  }

  let title: string | undefined;
  let description: string | undefined;
  let rawItems: unknown[];

  if (Array.isArray(parsed)) {
    rawItems = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (typeof obj.title === 'string' && obj.title.trim()) {
      title = obj.title.trim();
    }
    if (typeof obj.description === 'string' && obj.description.trim()) {
      description = obj.description.trim();
    }
    if (!Array.isArray(obj.questions)) {
      return {
        validQuestions: [],
        errors: ['JSON object must contain a "questions" array.'],
        warnings: [],
        title,
        description,
      };
    }
    rawItems = obj.questions;
  } else {
    return {
      validQuestions: [],
      errors: ['JSON must be an object with a "questions" array or an array of questions.'],
      warnings: [],
    };
  }

  rawItems.forEach((item, index) => {
    const label = `Question ${index + 1}`;
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      errors.push(`${label}: Expected a question object.`);
      return;
    }

    const row = item as Record<string, unknown>;
    const distractorsArr = Array.isArray(row.distractors) ? row.distractors : [];

    const question = validateAndBuildQuestion(
      {
        type: asString(row.type),
        question: asString(row.question),
        answer: asString(row.answer),
        distractor_1: asString(row.distractor_1 ?? distractorsArr[0]),
        distractor_2: asString(row.distractor_2 ?? distractorsArr[1]),
        distractor_3: asString(row.distractor_3 ?? distractorsArr[2]),
        explanation: asString(row.explanation),
      },
      label,
      index,
      errors,
      warnings
    );

    if (question) {
      validQuestions.push(question);
    }
  });

  if (validQuestions.length === 0 && errors.length === 0) {
    errors.push('No valid questions found in JSON.');
  }

  return { validQuestions, errors, warnings, format: 'json', title, description };
}

export function parseQuizInput(rawInput: string): CsvParseResult {
  const cleaned = stripCodeFences(rawInput.replace(/^\uFEFF/, '')).trim();
  if (!cleaned) {
    return {
      validQuestions: [],
      errors: ['Input is empty.'],
      warnings: [],
    };
  }

  if (cleaned.startsWith('{') || cleaned.startsWith('[')) {
    return parseJsonToQuestions(rawInput);
  }

  return parseCsvToQuestions(rawInput);
}
