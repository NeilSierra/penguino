export type QuestionType =
  | 'multiple_choice'
  | 'identification'
  | 'enumeration'
  | 'true_false'
  | 'modified_true_false';

export type CheckingMode = 'immediate' | 'end' | 'gamified';

export type FormatConversion = 'original' | 'all_mc' | 'all_id' | 'random_mix' | 'custom_mix';

export interface Question {
  id: string;
  type: QuestionType;
  question: string;
  /** Correct answer text. '|' separated for enumeration items or identification aliases. */
  answer: string;
  distractor_1: string;
  distractor_2: string;
  distractor_3: string;
  explanation: string;
  /** True when all 3 distractors are non-empty, allowing Identification -> MC conversion. */
  canConvertToMc: boolean;
}

export interface QuizFolder {
  id: string;
  name: string;
  createdAt: string;
}

export interface QuizDeck {
  id: string;
  title: string;
  description?: string;
  folderId?: string;
  questions: Question[];
  createdAt: string;
  updatedAt?: string;
  lastPlayedAt?: string;
  bestScore?: number;
  isStarter?: boolean;
}

export interface QuizConfig {
  checkingMode: CheckingMode;
  livesCount: number;
  skipLimit: number | 'unlimited';
  questionLimit?: number | 'all';
  convertMtfToTf?: boolean;
  includedTypes: QuestionType[];
  formatConversion: FormatConversion;
  mcMixPercent?: number;
  strictMode: boolean;
  shuffleQuestions: boolean;
  shuffleChoices: boolean;
}

export interface TransformedQuestion {
  original: Question;
  effectiveType: QuestionType;
  /** Shuffled options when effectiveType === 'multiple_choice' */
  choices: string[];
  /** Number of items expected when effectiveType === 'enumeration' */
  enumerationCount: number;
}

export interface QuestionResult {
  questionId: string;
  effectiveType: QuestionType;
  prompt: string;
  userAnswer: string | string[];
  correctAnswer: string;
  explanation: string;
  isCorrect: boolean;
  /** 0..1 score (supports enumeration partial credit) */
  score: number;
  /** Per-slot match status for enumeration review */
  matchedItems?: boolean[];
}

export interface QuizAttempt {
  id: string;
  deckId: string;
  deckTitle: string;
  completedAt: string;
  scorePercent: number;
  earnedPoints: number;
  totalPoints: number;
  maxStreak: number;
  passed: boolean;
  mode: CheckingMode;
  results: QuestionResult[];
}

export interface UserStats {
  bestStreak: number;
  quizzesCompleted: number;
}
