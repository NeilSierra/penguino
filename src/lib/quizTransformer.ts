import type {
  Question,
  QuestionType,
  QuizConfig,
  TransformedQuestion,
} from '@/types/quiz';

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function resolveEffectiveType(
  q: Question,
  conversion: QuizConfig['formatConversion'],
  rng: () => number,
  convertMtfToTf?: boolean
): QuestionType {
  if (q.type === 'modified_true_false' && convertMtfToTf) {
    return 'true_false';
  }
  if (
    q.type === 'enumeration' ||
    q.type === 'true_false' ||
    q.type === 'modified_true_false'
  ) {
    return q.type;
  }

  switch (conversion) {
    case 'original':
      return q.type;
    case 'all_mc':
      return q.canConvertToMc ? 'multiple_choice' : q.type;
    case 'all_id':
      return 'identification';
    case 'random_mix': {
      if (!q.canConvertToMc && q.type === 'identification') {
        return 'identification';
      }
      return rng() < 0.5 ? 'multiple_choice' : 'identification';
    }
  }
}

export function transformQuestions(
  questions: Question[],
  config: Pick<
    QuizConfig,
    | 'includedTypes'
    | 'formatConversion'
    | 'shuffleQuestions'
    | 'shuffleChoices'
    | 'convertMtfToTf'
    | 'questionLimit'
  >,
  rng: () => number = Math.random
): TransformedQuestion[] {
  const filtered = questions.filter((q) => config.includedTypes.includes(q.type));
  const ordered = config.shuffleQuestions ? shuffleArray(filtered, rng) : [...filtered];
  const limited =
    typeof config.questionLimit === 'number' && config.questionLimit > 0
      ? ordered.slice(0, config.questionLimit)
      : ordered;

  return limited.map((q) => {
    const effectiveType = resolveEffectiveType(
      q,
      config.formatConversion,
      rng,
      config.convertMtfToTf
    );

    let choices: string[] = [];
    if (effectiveType === 'multiple_choice') {
      // For identification questions with '|' aliases converted to MC, display primary answer
      const primaryAnswer = q.answer.split('|')[0].trim();
      const rawChoices = [primaryAnswer, q.distractor_1, q.distractor_2, q.distractor_3].filter(
        Boolean
      );
      choices = config.shuffleChoices ? shuffleArray(rawChoices, rng) : rawChoices;
    }

    const enumerationCount =
      effectiveType === 'enumeration'
        ? q.answer
            .split('|')
            .map((s) => s.trim())
            .filter(Boolean).length
        : 0;

    return {
      original: q,
      effectiveType,
      choices,
      enumerationCount,
    };
  });
}
