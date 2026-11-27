import Papa from 'papaparse';
import type { Question, QuestionType } from '@/types/quiz';

export interface CsvParseResult {
  validQuestions: Question[];
  errors: string[];
  warnings: string[];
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
  return null;
}

function stripCodeFences(input: string): string {
  const trimmed = input.trim();
  const fenceMatch = trimmed.match(/^```(?:csv)?\s*\n([\s\S]*?)\n```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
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
    const rowNumber = index + 2; // 1-indexed + header row
    const rawType = (row.type ?? '').trim();
    const questionText = (row.question ?? '').trim();
    const answerText = (row.answer ?? '').trim();
    const d1 = (row.distractor_1 ?? '').trim();
    const d2 = (row.distractor_2 ?? '').trim();
    const d3 = (row.distractor_3 ?? '').trim();
    const explanation = (row.explanation ?? '').trim();

    if (!rawType && !questionText && !answerText) {
      return;
    }

    const type = normalizeQuestionType(rawType);
    if (!type) {
      errors.push(
        `Row ${rowNumber}: Invalid question type "${rawType}". Must be multiple_choice, identification, or enumeration.`
      );
      return;
    }

    if (!questionText) {
      errors.push(`Row ${rowNumber}: Missing question text.`);
      return;
    }

    if (!answerText) {
      errors.push(`Row ${rowNumber}: Missing answer text.`);
      return;
    }

    const hasAllDistractors = Boolean(d1 && d2 && d3);

    if (type === 'multiple_choice' && !hasAllDistractors) {
      errors.push(
        `Row ${rowNumber}: Multiple choice question requires distractor_1, distractor_2, and distractor_3.`
      );
      return;
    }

    if (type === 'identification' && !hasAllDistractors) {
      warnings.push(
        `Row ${rowNumber}: Identification question is missing one or more distractors — it will stay Identification even if "All Multiple Choice" is selected.`
      );
    }

    if (type === 'enumeration') {
      const items = answerText
        .split('|')
        .map((s) => s.trim())
        .filter(Boolean);
      if (items.length === 0) {
        errors.push(`Row ${rowNumber}: Enumeration answer has no valid items.`);
        return;
      }
    }

    validQuestions.push({
      id: `q-${index + 1}-${Math.random().toString(36).slice(2, 8)}`,
      type,
      question: questionText,
      answer: answerText,
      distractor_1: d1,
      distractor_2: d2,
      distractor_3: d3,
      explanation,
      canConvertToMc: hasAllDistractors,
    });
  });

  if (validQuestions.length === 0 && errors.length === 0) {
    errors.push('No valid questions found in CSV.');
  }

  return { validQuestions, errors, warnings };
}
