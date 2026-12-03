'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { FlashcardReviewer } from '@/components/FlashcardReviewer';
import { QuizLobby } from '@/components/QuizLobby';
import { QuizRunner } from '@/components/QuizRunner';
import { QuizResults } from '@/components/QuizResults';
import { transformQuestions } from '@/lib/quizTransformer';
import {
  ensureStarterDeckSeeded,
  getDeckById,
  getDecks,
  recordStudySession,
  saveAttempt,
} from '@/lib/storage';
import type {
  QuizAttempt,
  QuizConfig,
  QuizDeck,
  TransformedQuestion,
} from '@/types/quiz';

type Phase = 'lobby' | 'running' | 'results' | 'review';

const DEFAULT_CONFIG: QuizConfig = {
  checkingMode: 'immediate',
  livesCount: 3,
  skipLimit: 0,
  questionLimit: 'all',
  convertMtfToTf: false,
  includedTypes: [
    'multiple_choice',
    'identification',
    'enumeration',
    'true_false',
    'modified_true_false',
  ],
  formatConversion: 'original',
  strictMode: false,
  shuffleQuestions: false,
  shuffleChoices: true,
};

export default function QuizSessionPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const deckId = params?.id ?? '';

  const [deck, setDeck] = useState<QuizDeck | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [phase, setPhase] = useState<Phase>('lobby');
  const [config, setConfig] = useState<QuizConfig>(DEFAULT_CONFIG);
  const [activeQuestions, setActiveQuestions] = useState<TransformedQuestion[]>([]);
  const [latestAttempt, setLatestAttempt] = useState<QuizAttempt | null>(null);
  const [runKey, setRunKey] = useState(0);

  useEffect(() => {
    ensureStarterDeckSeeded();
    const searchParams = new URLSearchParams(window.location.search);
    let found: QuizDeck | undefined;
    if (deckId === 'combined') {
      const deckIdsParam = searchParams.get('decks') ?? '';
      const ids = deckIdsParam.split(',').map((s) => s.trim()).filter(Boolean);
      const allDecks = getDecks();
      const matched = ids
        .map((id) => allDecks.find((d) => d.id === id))
        .filter((d): d is QuizDeck => Boolean(d));
      if (matched.length > 0) {
        const customTitle = searchParams.get('title')?.trim();
        found = {
          id: 'combined',
          title: customTitle || `Combined Quiz (${matched.length} decks)`,
          description: `Combined session from ${matched.length} quizzes.`,
          questions: matched.flatMap((d) => d.questions),
          createdAt: new Date().toISOString(),
        };
      }
    } else {
      found = getDeckById(deckId);
    }

    if (!found) {
      setNotFound(true);
      return;
    }
    setDeck(found);
    const availableTypes = Array.from(new Set(found.questions.map((q) => q.type)));
    setConfig((prev) => ({ ...prev, includedTypes: availableTypes }));
    const mode = searchParams.get('mode');
    if (mode === 'review') {
      setPhase('review');
    }
  }, [deckId]);

  const startQuiz = (questionSubset?: QuizDeck['questions']) => {
    if (!deck) return;
    const source = questionSubset ?? deck.questions;
    const transformed = transformQuestions(source, config);
    if (transformed.length === 0) return;

    setActiveQuestions(transformed);
    setRunKey((k) => k + 1);
    setPhase('running');
  };

  const handleComplete = (attempt: QuizAttempt) => {
    saveAttempt(attempt);
    recordStudySession(attempt.maxStreak);
    setLatestAttempt(attempt);
    setPhase('results');
  };

  const handleRetryWrong = () => {
    if (!deck || !latestAttempt) return;
    const wrongIds = new Set(
      latestAttempt.results.filter((r) => r.score < 1).map((r) => r.questionId)
    );
    const missedQuestions = deck.questions.filter((q) => wrongIds.has(q.id));
    if (missedQuestions.length > 0) {
      startQuiz(missedQuestions);
    }
  };

  if (notFound) {
    return (
      <div className="mx-auto flex min-h-screen max-w-[680px] flex-col items-center justify-center px-4 text-center">
        <img
          src="/images/penguin-confused.png"
          alt="Deck not found"
          className="mb-4 h-28 w-28 object-contain"
        />
        <h1 className="font-display text-2xl font-bold text-[#3F5783]">
          Quiz Deck Not Found
        </h1>
        <p className="mt-1 text-sm font-medium text-[#777777]">
          This deck may have been deleted or only exists on another browser.
        </p>
        <Link
          href="/"
          className="tactile-btn mt-6 inline-flex items-center gap-2 rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-6 py-3 text-sm font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_4px_0_#D9730D]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    );
  }

  if (!deck) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E5E5E5] border-t-[#FF9428]" />
      </div>
    );
  }

  if (phase === 'review') {
    return (
      <FlashcardReviewer
        deck={deck}
        onExit={() => {
          if (window.history.length > 1) {
            router.back();
          } else {
            router.push('/library');
          }
        }}
        onStartQuiz={() => setPhase('lobby')}
      />
    );
  }

  if (phase === 'lobby') {
    return (
      <QuizLobby
        deck={deck}
        config={config}
        onChangeConfig={setConfig}
        onStart={() => startQuiz()}
      />
    );
  }

  if (phase === 'running') {
    return (
      <QuizRunner
        key={runKey}
        deckId={deck.id}
        deckTitle={deck.title}
        questions={activeQuestions}
        config={config}
        onExit={() => setPhase('lobby')}
        onComplete={handleComplete}
      />
    );
  }

  if (phase === 'results' && latestAttempt) {
    return (
      <QuizResults
        attempt={latestAttempt}
        onRetryWrong={handleRetryWrong}
        onPlayAgain={() => setPhase('lobby')}
      />
    );
  }

  return null;
}
