export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

export function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isSingleAnswerMatch(
  userInput: string,
  target: string,
  strictMode: boolean
): boolean {
  const trimmedInput = userInput.trim();
  const trimmedTarget = target.trim();

  if (!trimmedInput || !trimmedTarget) {
    return false;
  }

  if (strictMode) {
    return trimmedInput === trimmedTarget;
  }

  const normInput = normalizeText(trimmedInput);
  const normTarget = normalizeText(trimmedTarget);

  if (!normInput || !normTarget) {
    return false;
  }

  if (normInput === normTarget) {
    return true;
  }

  const len = normTarget.length;
  const maxAllowedDistance = len <= 4 ? 0 : len <= 8 ? 1 : 2;
  return levenshteinDistance(normInput, normTarget) <= maxAllowedDistance;
}

export function gradeIdentification(
  userInput: string,
  answerField: string,
  strictMode: boolean
): { isCorrect: boolean; score: number } {
  const aliases = answerField
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  const isCorrect = aliases.some((alias) =>
    isSingleAnswerMatch(userInput, alias, strictMode)
  );

  return {
    isCorrect,
    score: isCorrect ? 1 : 0,
  };
}

export function gradeEnumeration(
  userInputs: string[],
  answerField: string,
  strictMode: boolean
): {
  isCorrect: boolean;
  score: number;
  matchedCount: number;
  totalExpected: number;
  matchedItems: boolean[];
} {
  const targets = answerField
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  const totalExpected = targets.length;
  if (totalExpected === 0) {
    return {
      isCorrect: false,
      score: 0,
      matchedCount: 0,
      totalExpected: 0,
      matchedItems: userInputs.map(() => false),
    };
  }

  const usedTargetIndices = new Set<number>();
  const matchedItems: boolean[] = userInputs.map((input) => {
    const trimmed = input.trim();
    if (!trimmed) return false;

    for (let i = 0; i < targets.length; i++) {
      if (usedTargetIndices.has(i)) continue;
      if (isSingleAnswerMatch(trimmed, targets[i], strictMode)) {
        usedTargetIndices.add(i);
        return true;
      }
    }
    return false;
  });

  const matchedCount = usedTargetIndices.size;
  const score = matchedCount / totalExpected;

  return {
    isCorrect: matchedCount === totalExpected,
    score,
    matchedCount,
    totalExpected,
    matchedItems,
  };
}

export function gradeMultipleChoice(
  selectedChoice: string,
  answerField: string
): { isCorrect: boolean; score: number } {
  const primaryAnswer = answerField.split('|')[0].trim();
  const isCorrect = selectedChoice.trim() === primaryAnswer;
  return {
    isCorrect,
    score: isCorrect ? 1 : 0,
  };
}

export function gradeModifiedTrueFalse(
  userChoice: 'True' | 'False' | '',
  userCorrection: string,
  answerField: string,
  strictMode: boolean
): { isCorrect: boolean; score: number } {
  const parts = answerField.split('|').map((s) => s.trim());
  const expectedChoice = parts[0]?.toLowerCase() === 'false' ? 'False' : 'True';
  if (userChoice !== expectedChoice) {
    return { isCorrect: false, score: 0 };
  }
  if (expectedChoice === 'True') {
    return { isCorrect: true, score: 1 };
  }
  const expectedCorrection = parts[1] ?? '';
  if (!expectedCorrection) {
    return { isCorrect: true, score: 1 };
  }
  const isCorrect = isSingleAnswerMatch(userCorrection, expectedCorrection, strictMode);
  return {
    isCorrect,
    score: isCorrect ? 1 : 0,
  };
}
