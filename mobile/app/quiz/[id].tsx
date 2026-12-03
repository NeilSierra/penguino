import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FlashcardReviewer } from '@/components/FlashcardReviewer';
import { QuizLobby } from '@/components/QuizLobby';
import { QuizResults } from '@/components/QuizResults';
import { QuizRunner } from '@/components/QuizRunner';
import { TactileButton } from '@/components/TactileButton';
import { useTheme } from '@/context/ThemeContext';
import { transformQuestions } from '@/lib/shared/quizTransformer';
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
} from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';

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

export default function QuizSessionScreen() {
  const { id, mode, decks: decksParam, title: titleParam } = useLocalSearchParams<{
    id: string;
    mode?: string;
    decks?: string;
    title?: string;
  }>();
  const router = useRouter();
  const { palette } = useTheme();

  const [deck, setDeck] = useState<QuizDeck | null>(null);
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState<Phase>(mode === 'review' ? 'review' : 'lobby');
  const [config, setConfig] = useState<QuizConfig>(DEFAULT_CONFIG);
  const [activeQuestions, setActiveQuestions] = useState<TransformedQuestion[]>([]);
  const [latestAttempt, setLatestAttempt] = useState<QuizAttempt | null>(null);
  const [runKey, setRunKey] = useState(0);

  useEffect(() => {
    let active = true;
    (async () => {
      await ensureStarterDeckSeeded();
      let found: QuizDeck | undefined;
      if (id === 'combined' && decksParam) {
        const ids = decksParam.split(',').map((s) => s.trim()).filter(Boolean);
        const allDecks = await getDecks();
        const matched = ids
          .map((dId) => allDecks.find((d) => d.id === dId))
          .filter((d): d is QuizDeck => Boolean(d));
        if (matched.length > 0) {
          found = {
            id: 'combined',
            title: titleParam?.trim() || `Combined Quiz (${matched.length} decks)`,
            description: `Combined session from ${matched.length} quizzes.`,
            questions: matched.flatMap((d) => d.questions),
            createdAt: new Date().toISOString(),
          };
        }
      } else if (id) {
        found = await getDeckById(id);
      }
      if (!active) return;
      if (found) {
        setDeck(found);
        const types = Array.from(new Set(found.questions.map((q) => q.type)));
        setConfig((prev) => ({ ...prev, includedTypes: types }));
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const startQuiz = (subset?: QuizDeck['questions']) => {
    if (!deck) return;
    const transformed = transformQuestions(subset ?? deck.questions, config);
    if (transformed.length === 0) return;
    setActiveQuestions(transformed);
    setRunKey((k) => k + 1);
    setPhase('running');
  };

  const handleComplete = async (attempt: QuizAttempt) => {
    await saveAttempt(attempt);
    await recordStudySession(attempt.maxStreak);
    setLatestAttempt(attempt);
    setPhase('results');
  };

  const handleRetryWrong = () => {
    if (!deck || !latestAttempt) return;
    const wrongIds = new Set(
      latestAttempt.results.filter((r) => r.score < 1).map((r) => r.questionId)
    );
    const missed = deck.questions.filter((q) => wrongIds.has(q.id));
    if (missed.length > 0) startQuiz(missed);
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: palette.snow,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="large" color={palette.brandAccent} />
      </View>
    );
  }

  if (!deck) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: palette.snow,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          gap: 10,
        }}
      >
        <Image
          source={require('../../assets/images/penguin-confused.png')}
          style={{ width: 108, height: 108, marginBottom: 6 }}
          resizeMode="contain"
        />
        <Text style={{ color: palette.brandPrimary, fontFamily: FONTS.display, fontSize: 22 }}>
          Quiz Deck Not Found
        </Text>
        <Text
          style={{
            color: palette.wolf,
            fontFamily: FONTS.bodyMedium,
            fontSize: 13,
            textAlign: 'center',
            marginBottom: 8,
          }}
        >
          This deck may have been deleted or only exists on another device.
        </Text>
        <TactileButton
          label="Back to Dashboard"
          variant="accent"
          onPress={() => router.replace('/')}
        />
      </View>
    );
  }

  if (phase === 'review') {
    return (
      <FlashcardReviewer
        deck={deck}
        onExit={() => router.back()}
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
        onOpenReview={() => setPhase('review')}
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
        onComplete={(att) => void handleComplete(att)}
      />
    );
  }

  if (phase === 'results' && latestAttempt) {
    return (
      <QuizResults
        attempt={latestAttempt}
        onRetryWrong={handleRetryWrong}
        onBackToLobby={() => setPhase('lobby')}
      />
    );
  }

  return null;
}
