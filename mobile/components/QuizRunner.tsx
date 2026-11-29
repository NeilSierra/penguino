import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle2, Flame, Heart, Lightbulb, X, XCircle } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import {
  gradeEnumeration,
  gradeIdentification,
  gradeMultipleChoice,
} from '@/lib/shared/grading';
import { playClick, playComplete, playCorrect, playWrong } from '@/lib/soundEffects';
import type {
  QuestionResult,
  QuizAttempt,
  QuizConfig,
  TransformedQuestion,
} from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';
import { TactileButton } from './TactileButton';
import { EnumerationCard } from './questions/EnumerationCard';
import { IdentificationCard } from './questions/IdentificationCard';
import { MultipleChoiceCard } from './questions/MultipleChoiceCard';

interface QuizRunnerProps {
  deckId: string;
  deckTitle: string;
  questions: TransformedQuestion[];
  config: QuizConfig;
  onExit: () => void;
  onComplete: (attempt: QuizAttempt) => void;
}

export function QuizRunner({
  deckId,
  deckTitle,
  questions,
  config,
  onExit,
  onComplete,
}: QuizRunnerProps) {
  const { palette } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mcAnswer, setMcAnswer] = useState('');
  const [idAnswer, setIdAnswer] = useState('');
  const [enumAnswers, setEnumAnswers] = useState<string[]>([]);
  const [disabledChoices, setDisabledChoices] = useState<string[]>([]);
  const [revealedChars, setRevealedChars] = useState(0);

  const [results, setResults] = useState<QuestionResult[]>([]);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [lives, setLives] = useState<number>(config.livesCount);
  const [feedback, setFeedback] = useState<QuestionResult | null>(null);

  const currentQ = questions[currentIndex];

  useEffect(() => {
    if (!currentQ) return;
    setMcAnswer('');
    setIdAnswer('');
    setEnumAnswers(
      currentQ.effectiveType === 'enumeration'
        ? Array(currentQ.enumerationCount).fill('')
        : []
    );
    setDisabledChoices([]);
    setRevealedChars(0);
    setFeedback(null);
  }, [currentIndex, currentQ]);

  if (!currentQ) return null;

  const canSubmit =
    currentQ.effectiveType === 'multiple_choice'
      ? Boolean(mcAnswer)
      : currentQ.effectiveType === 'identification'
      ? Boolean(idAnswer.trim())
      : enumAnswers.some((v) => v.trim());

  const handleHint = () => {
    if (feedback) return;
    playClick();

    if (currentQ.effectiveType === 'multiple_choice') {
      const correctNorm = currentQ.original.answer.trim().toLowerCase();
      const remainingWrong = currentQ.choices.filter(
        (c) => c.trim().toLowerCase() !== correctNorm && !disabledChoices.includes(c)
      );
      if (remainingWrong.length > 0) {
        const pick = remainingWrong[0];
        setDisabledChoices((prev) => [...prev, pick]);
        if (mcAnswer === pick) setMcAnswer('');
      }
      return;
    }

    if (currentQ.effectiveType === 'identification') {
      const primary = currentQ.original.answer.split('|')[0]?.trim() ?? '';
      if (revealedChars < primary.length) {
        const nextCount = revealedChars + 1;
        setRevealedChars(nextCount);
        setIdAnswer(primary.slice(0, nextCount));
      }
      return;
    }

    // Enumeration: reveal next empty item
    const expectedItems = currentQ.original.answer
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);
    const emptyIdx = enumAnswers.findIndex((v) => !v.trim());
    if (emptyIdx >= 0 && expectedItems[emptyIdx]) {
      const next = [...enumAnswers];
      next[emptyIdx] = expectedItems[emptyIdx];
      setEnumAnswers(next);
    }
  };

  const finalize = (finalResults: QuestionResult[], finalMaxStreak: number) => {
    const totalPoints = finalResults.length;
    const earnedPoints = finalResults.reduce((sum, r) => sum + r.score, 0);
    const scorePercent =
      totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

    playComplete();
    onComplete({
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      deckId,
      deckTitle,
      completedAt: new Date().toISOString(),
      scorePercent,
      earnedPoints,
      totalPoints,
      maxStreak: finalMaxStreak,
      passed: scorePercent >= 70,
      mode: config.checkingMode,
      results: finalResults,
    });
  };

  const handleSubmit = () => {
    if (!canSubmit || feedback) return;

    const userInput =
      currentQ.effectiveType === 'multiple_choice'
        ? mcAnswer
        : currentQ.effectiveType === 'identification'
        ? idAnswer
        : enumAnswers;

    const graded: { isCorrect: boolean; score: number; matchedItems?: boolean[] } =
      currentQ.effectiveType === 'multiple_choice'
        ? gradeMultipleChoice(mcAnswer, currentQ.original.answer)
        : currentQ.effectiveType === 'identification'
        ? gradeIdentification(idAnswer, currentQ.original.answer, config.strictMode)
        : gradeEnumeration(enumAnswers, currentQ.original.answer, config.strictMode);

    const result: QuestionResult = {
      questionId: currentQ.original.id,
      effectiveType: currentQ.effectiveType,
      prompt: currentQ.original.question,
      userAnswer: userInput,
      correctAnswer: currentQ.original.answer,
      explanation: currentQ.original.explanation,
      isCorrect: graded.isCorrect,
      score: graded.score,
      matchedItems: graded.matchedItems,
    };

    const nextResults = [...results, result];
    setResults(nextResults);

    const nextStreak = graded.isCorrect ? streak + 1 : 0;
    const nextMaxStreak = Math.max(maxStreak, nextStreak);
    setStreak(nextStreak);
    setMaxStreak(nextMaxStreak);

    if (config.checkingMode === 'end') {
      playClick();
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex((i) => i + 1);
      } else {
        finalize(nextResults, nextMaxStreak);
      }
      return;
    }

    if (graded.isCorrect) playCorrect();
    else playWrong();

    if (config.checkingMode === 'gamified' && !graded.isCorrect) {
      const nextLives = Math.max(0, lives - 1);
      setLives(nextLives);
      if (nextLives === 0) {
        finalize(nextResults, nextMaxStreak);
        return;
      }
    }

    setFeedback(result);
  };

  const handleContinue = () => {
    if (!feedback) return;
    playClick();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      finalize(results, maxStreak);
    }
  };

  const progressPct = Math.round(
    ((currentIndex + (feedback ? 1 : 0)) / questions.length) * 100
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.snow }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Progress Header */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => {
              playClick();
              onExit();
            }}
            style={styles.exitBtn}
          >
            <X size={22} color={palette.wolf} />
          </Pressable>

          <View style={[styles.progressTrack, { backgroundColor: palette.swan }]}>
            <View
              style={[
                styles.progressFill,
                { backgroundColor: palette.green, width: `${progressPct}%` },
              ]}
            />
          </View>

          <View style={styles.badgeRow}>
            {streak > 0 && (
              <View style={[styles.miniPill, { backgroundColor: palette.orangeTint }]}>
                <Flame size={13} color={palette.orangeDark} />
                <Text
                  style={{
                    color: palette.orangeDark,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 12,
                  }}
                >
                  {streak}
                </Text>
              </View>
            )}
            {config.checkingMode === 'gamified' && (
              <View style={[styles.miniPill, { backgroundColor: palette.redTint }]}>
                <Heart size={13} color={palette.redDark} fill={palette.redDark} />
                <Text
                  style={{
                    color: palette.redDark,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 12,
                  }}
                >
                  {lives}
                </Text>
              </View>
            )}
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          <Text
            style={{
              color: palette.hare,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 11,
              textTransform: 'uppercase',
            }}
          >
            Question {currentIndex + 1} of {questions.length} ·{' '}
            {currentQ.effectiveType.replace('_', ' ')}
          </Text>

          {currentQ.effectiveType === 'multiple_choice' && (
            <MultipleChoiceCard
              question={currentQ.original.question}
              choices={currentQ.choices}
              selected={mcAnswer}
              onSelect={setMcAnswer}
              disabled={Boolean(feedback)}
              correctAnswer={currentQ.original.answer}
              showFeedback={Boolean(feedback)}
              disabledChoices={disabledChoices}
            />
          )}

          {currentQ.effectiveType === 'identification' && (
            <IdentificationCard
              question={currentQ.original.question}
              value={idAnswer}
              onChange={setIdAnswer}
              onSubmit={handleSubmit}
              disabled={Boolean(feedback)}
              strictMode={config.strictMode}
              showFeedback={Boolean(feedback)}
              isCorrect={feedback?.isCorrect}
            />
          )}

          {currentQ.effectiveType === 'enumeration' && (
            <EnumerationCard
              question={currentQ.original.question}
              values={enumAnswers}
              onChange={(idx, val) => {
                const next = [...enumAnswers];
                next[idx] = val;
                setEnumAnswers(next);
              }}
              onSubmit={handleSubmit}
              disabled={Boolean(feedback)}
              showFeedback={Boolean(feedback)}
              matchedItems={feedback?.matchedItems}
            />
          )}
        </ScrollView>

        {/* Bottom Action / Feedback Dock */}
        {feedback ? (
          <View
            style={[
              styles.feedbackDock,
              {
                backgroundColor: feedback.isCorrect ? palette.greenTint : palette.redTint,
                borderTopColor: feedback.isCorrect ? palette.green : palette.red,
              },
            ]}
          >
            <View style={styles.feedbackTitleRow}>
              <Image
                source={
                  feedback.isCorrect
                    ? require('../assets/images/penguin-happy.png')
                    : require('../assets/images/penguin-sad.png')
                }
                style={{ width: 40, height: 40 }}
                resizeMode="contain"
              />
              {feedback.isCorrect ? (
                <CheckCircle2 size={22} color={palette.greenDark} />
              ) : (
                <XCircle size={22} color={palette.redDark} />
              )}
              <Text
                style={{
                  color: feedback.isCorrect ? palette.greenDark : palette.redDark,
                  fontFamily: FONTS.display,
                  fontSize: 18,
                }}
              >
                {feedback.isCorrect ? 'Nicely done!' : 'Not quite!'}
              </Text>
            </View>

            {!feedback.isCorrect && (
              <Text
                style={{
                  color: palette.redDark,
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 13,
                }}
              >
                Answer: {feedback.correctAnswer.replace(/\s*\|\s*/g, ' • ')}
              </Text>
            )}

            {feedback.explanation ? (
              <Text
                style={{
                  color: feedback.isCorrect ? palette.greenDark : palette.redDark,
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 12,
                }}
              >
                {feedback.explanation}
              </Text>
            ) : null}

            <TactileButton
              label={currentIndex + 1 < questions.length ? 'Continue' : 'Finish Quiz'}
              variant={feedback.isCorrect ? 'green' : 'danger'}
              onPress={handleContinue}
            />
          </View>
        ) : (
          <View
            style={[
              styles.actionDock,
              { backgroundColor: palette.snow, borderTopColor: palette.swan },
            ]}
          >
            <TactileButton
              label="Hint"
              variant="blue"
              onPress={handleHint}
              icon={<Lightbulb size={15} color={palette.blueDark} />}
              style={{ paddingHorizontal: 14 }}
            />
            <TactileButton
              label="Check Answer"
              variant="green"
              disabled={!canSubmit}
              onPress={handleSubmit}
              style={{ flex: 1 }}
            />
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  exitBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    flex: 1,
    height: 12,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
  },
  miniPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  body: {
    padding: 16,
    paddingBottom: 32,
    gap: 14,
  },
  actionDock: {
    flexDirection: 'row',
    gap: 10,
    borderTopWidth: 2,
    padding: 14,
  },
  feedbackDock: {
    borderTopWidth: 2,
    padding: 16,
    gap: 10,
  },
  feedbackTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
