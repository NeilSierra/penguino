import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Flame,
  Heart,
  Lightbulb,
  SkipForward,
  X,
  XCircle,
} from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import {
  gradeEnumeration,
  gradeIdentification,
  gradeModifiedTrueFalse,
  gradeMultipleChoice,
} from '@/lib/shared/grading';
import {
  playClick,
  playComplete,
  playCorrect,
  playLifeLost,
  playStreak,
  playWrong,
} from '@/lib/soundEffects';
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
import { ModifiedTrueFalseCard } from './questions/ModifiedTrueFalseCard';
import { MultipleChoiceCard } from './questions/MultipleChoiceCard';
import { TrueFalseCard } from './questions/TrueFalseCard';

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
  const { palette, resolvedTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const [queue, setQueue] = useState<TransformedQuestion[]>(questions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mcAnswer, setMcAnswer] = useState('');
  const [idAnswer, setIdAnswer] = useState('');
  const [mtfChoice, setMtfChoice] = useState<'True' | 'False' | ''>('');
  const [mtfCorrection, setMtfCorrection] = useState('');
  const [enumAnswers, setEnumAnswers] = useState<string[]>([]);
  const [disabledChoices, setDisabledChoices] = useState<string[]>([]);
  const [revealedChars, setRevealedChars] = useState(0);
  const [revealedEnumCount, setRevealedEnumCount] = useState(0);

  const [results, setResults] = useState<QuestionResult[]>([]);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [lives, setLives] = useState<number>(config.livesCount);
  const [skipsRemaining, setSkipsRemaining] = useState<number | 'unlimited'>(
    config.skipLimit
  );
  const [feedback, setFeedback] = useState<QuestionResult | null>(null);
  const [gameOver, setGameOver] = useState(false);

  const currentQ = queue[currentIndex];

  useEffect(() => {
    if (!currentQ) return;
    setMcAnswer('');
    setIdAnswer('');
    setMtfChoice('');
    setMtfCorrection('');
    setEnumAnswers(
      currentQ.effectiveType === 'enumeration'
        ? Array(currentQ.enumerationCount).fill('')
        : []
    );
    setDisabledChoices([]);
    setRevealedChars(0);
    setRevealedEnumCount(0);
    setFeedback(null);
  }, [currentIndex, currentQ]);

  if (!currentQ) return null;

  const canSubmit =
    currentQ.effectiveType === 'multiple_choice' || currentQ.effectiveType === 'true_false'
      ? Boolean(mcAnswer)
      : currentQ.effectiveType === 'modified_true_false'
      ? mtfChoice === 'True' || (mtfChoice === 'False' && Boolean(mtfCorrection.trim()))
      : currentQ.effectiveType === 'identification'
      ? Boolean(idAnswer.trim())
      : enumAnswers.some((v) => v.trim());

  const getAnswerItems = (q: TransformedQuestion): string[] =>
    q.original.answer
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);

  const maskWithRevealed = (text: string, revealCount: number): string => {
    let remaining = revealCount;
    return text
      .split('')
      .map((ch) => {
        if (ch === ' ') return ' ';
        if (remaining > 0) {
          remaining -= 1;
          return ch;
        }
        return '_';
      })
      .join('');
  };

  const hintUsed = disabledChoices.length > 0 || revealedChars > 0;

  const canUseHint = (() => {
    if (feedback || gameOver) return false;
    if (currentQ.effectiveType === 'modified_true_false') {
      const parts = currentQ.original.answer.split('|').map((s) => s.trim());
      const isFalseAnswer = (parts[0] ?? '').toLowerCase() === 'false';
      const wrongChoice = isFalseAnswer ? 'True' : 'False';
      if (!disabledChoices.includes(wrongChoice)) {
        return true;
      }
      if (isFalseAnswer) {
        const replacement = parts[1] ?? '';
        const totalRevealable = replacement.replace(/\s+/g, '').length;
        return revealedChars < totalRevealable;
      }
      return false;
    }
    if (currentQ.effectiveType === 'modified_true_false') {
      const parts = currentQ.original.answer.split('|').map((s) => s.trim());
      const isFalseAnswer = (parts[0] ?? '').toLowerCase() === 'false';
      const wrongChoice = isFalseAnswer ? 'True' : 'False';
      if (!disabledChoices.includes(wrongChoice)) {
        setDisabledChoices((prev) => [...prev, wrongChoice]);
        if (mtfChoice.toLowerCase() === wrongChoice.toLowerCase()) {
          setMtfChoice('');
        }
        return;
      }
      if (isFalseAnswer && (parts[1] ?? '')) {
        setRevealedChars((c) => c + 1);
      }
      return;
    }

    if (currentQ.effectiveType === 'true_false') {
      const rawChoice = (getAnswerItems(currentQ)[0] ?? '').toLowerCase();
      const wrongChoice = rawChoice === 'false' ? 'True' : 'False';
      return !disabledChoices.includes(wrongChoice);
    }
    if (currentQ.effectiveType === 'multiple_choice') {
      const correctAliases = new Set(
        getAnswerItems(currentQ).map((s) => s.toLowerCase())
      );
      return currentQ.choices.some(
        (c) => !correctAliases.has(c.trim().toLowerCase()) && !disabledChoices.includes(c)
      );
    }
    const items =
      currentQ.effectiveType === 'enumeration'
        ? getAnswerItems(currentQ)
        : [getAnswerItems(currentQ)[0] ?? ''];
    const totalRevealable = items.reduce(
      (sum, item) => sum + item.replace(/\s+/g, '').length,
      0
    );
    return revealedChars < totalRevealable;
  })();

  const hintBannerText = (() => {
    if (
      revealedChars <= 0 ||
      currentQ.effectiveType === 'multiple_choice' ||
      currentQ.effectiveType === 'true_false'
    ) {
      return null;
    }
    if (currentQ.effectiveType === 'modified_true_false') {
      const parts = currentQ.original.answer.split('|').map((s) => s.trim());
      if ((parts[0] ?? '').toLowerCase() !== 'false') return null;
      const replacement = parts[1] ?? '';
      return replacement ? `Hint: ${maskWithRevealed(replacement, revealedChars)}` : null;
    }
    if (currentQ.effectiveType === 'identification') {
      const primary = getAnswerItems(currentQ)[0] ?? '';
      return `Hint: ${maskWithRevealed(primary, revealedChars)}`;
    }
    const items = getAnswerItems(currentQ);
    let budget = revealedChars;
    const masked = items
      .map((item, idx) => {
        const len = item.replace(/\s+/g, '').length;
        const used = Math.min(budget, len);
        budget = Math.max(0, budget - len);
        return `${idx + 1}. ${maskWithRevealed(item, used)}`;
      })
      .join(' · ');
    return `Hint: ${masked}`;
  })();

  const handleHint = () => {
    if (!canUseHint) return;
    playClick();

    if (currentQ.effectiveType === 'modified_true_false') {
      const parts = currentQ.original.answer.split('|').map((s) => s.trim());
      const isFalseAnswer = (parts[0] ?? '').toLowerCase() === 'false';
      const wrongChoice = isFalseAnswer ? 'True' : 'False';
      if (!disabledChoices.includes(wrongChoice)) {
        setDisabledChoices((prev) => [...prev, wrongChoice]);
        if (mtfChoice.toLowerCase() === wrongChoice.toLowerCase()) {
          setMtfChoice('');
        }
        return;
      }
      if (isFalseAnswer && (parts[1] ?? '')) {
        setRevealedChars((c) => c + 1);
      }
      return;
    }

    if (currentQ.effectiveType === 'true_false') {
      const rawChoice = (getAnswerItems(currentQ)[0] ?? '').toLowerCase();
      const wrongChoice = rawChoice === 'false' ? 'True' : 'False';
      setDisabledChoices((prev) =>
        prev.includes(wrongChoice) ? prev : [...prev, wrongChoice]
      );
      if (mcAnswer.toLowerCase() === wrongChoice.toLowerCase()) {
        setMcAnswer('');
      }
      return;
    }

    if (currentQ.effectiveType === 'multiple_choice') {
      const correctAliases = new Set(
        getAnswerItems(currentQ).map((s) => s.toLowerCase())
      );
      const remainingWrong = currentQ.choices.filter(
        (c) => !correctAliases.has(c.trim().toLowerCase()) && !disabledChoices.includes(c)
      );
      if (remainingWrong.length > 0) {
        const pick = remainingWrong[Math.floor(Math.random() * remainingWrong.length)];
        setDisabledChoices((prev) => [...prev, pick]);
        if (mcAnswer === pick) setMcAnswer('');
      }
      return;
    }

    setRevealedChars((c) => c + 1);
  };

  const finalize = (
    finalResults: QuestionResult[],
    finalMaxStreak: number,
    isGameOver = false
  ) => {
    const totalPoints = finalResults.length;
    const earnedPoints = Number(
      finalResults.reduce((sum, r) => sum + r.score, 0).toFixed(2)
    );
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
      passed: scorePercent >= 70 && !isGameOver,
      mode: config.checkingMode,
      results: finalResults,
    });
  };

  const handleSubmit = () => {
    if (!canSubmit || feedback) return;

    const userInput =
      currentQ.effectiveType === 'multiple_choice' || currentQ.effectiveType === 'true_false'
        ? mcAnswer
        : currentQ.effectiveType === 'modified_true_false'
        ? mtfChoice === 'False'
          ? `False | ${mtfCorrection.trim()}`
          : mtfChoice
        : currentQ.effectiveType === 'identification'
        ? idAnswer
        : enumAnswers;

    const graded: { isCorrect: boolean; score: number; matchedItems?: boolean[] } =
      currentQ.effectiveType === 'multiple_choice' || currentQ.effectiveType === 'true_false'
        ? gradeMultipleChoice(mcAnswer, currentQ.original.answer)
        : currentQ.effectiveType === 'modified_true_false'
        ? gradeModifiedTrueFalse(
            mtfChoice,
            mtfCorrection,
            currentQ.original.answer,
            config.strictMode
          )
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

    const nextStreak = graded.score > 0 ? streak + 1 : 0;
    const nextMaxStreak = Math.max(maxStreak, nextStreak);
    setStreak(nextStreak);
    setMaxStreak(nextMaxStreak);

    if (config.checkingMode === 'end') {
      playClick();
      if (currentIndex + 1 < queue.length) {
        setCurrentIndex((i) => i + 1);
      } else {
        finalize(nextResults, nextMaxStreak, false);
      }
      return;
    }

    if (graded.isCorrect) {
      if (nextStreak >= 3) playStreak();
      else playCorrect();
    } else if (graded.score > 0) {
      playCorrect();
    } else if (config.checkingMode === 'gamified') {
      playLifeLost();
    } else {
      playWrong();
    }

    if (config.checkingMode === 'gamified' && !graded.isCorrect) {
      const nextLives = Math.max(0, lives - 1);
      setLives(nextLives);
      if (nextLives === 0) {
        setFeedback(result);
        setGameOver(true);
        return;
      }
    }

    setFeedback(result);
  };

  const handleContinue = () => {
    if (!feedback) return;
    playClick();
    if (currentIndex + 1 < queue.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      finalize(results, maxStreak, false);
    }
  };

  const canSkip =
    !feedback &&
    !gameOver &&
    config.skipLimit !== 0 &&
    queue.length - currentIndex > 1 &&
    (skipsRemaining === 'unlimited' || skipsRemaining > 0);

  const handleSkip = () => {
    if (!canSkip) return;
    playClick();
    setQueue((prev) => [
      ...prev.slice(0, currentIndex),
      ...prev.slice(currentIndex + 1),
      prev[currentIndex],
    ]);
    if (typeof skipsRemaining === 'number') {
      setSkipsRemaining((s) => (typeof s === 'number' ? Math.max(0, s - 1) : s));
    }
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat) return;
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');

      if (!isTyping && !feedback && !gameOver) {
        if (currentQ.effectiveType === 'multiple_choice') {
          const num = Number(e.key);
          if (num >= 1 && num <= currentQ.choices.length) {
            const picked = currentQ.choices[num - 1];
            if (!disabledChoices.includes(picked)) {
              setMcAnswer(picked);
            }
            return;
          }
        } else if (currentQ.effectiveType === 'true_false') {
          if (e.key === '1') {
            setMcAnswer('True');
            return;
          }
          if (e.key === '2') {
            setMcAnswer('False');
            return;
          }
        } else if (currentQ.effectiveType === 'modified_true_false') {
          if (e.key === '1') {
            setMtfChoice('True');
            return;
          }
          if (e.key === '2') {
            setMtfChoice('False');
            return;
          }
        }

        const keyLower = e.key.toLowerCase();
        if (keyLower === 'h' && canUseHint) {
          e.preventDefault();
          handleHint();
          return;
        }
        if (keyLower === 's' && canSkip) {
          e.preventDefault();
          handleSkip();
          return;
        }
      }

      if (e.key === 'Enter' && !e.shiftKey) {
        if (target?.tagName === 'BUTTON' || target?.tagName === 'A') return;
        if (feedback && !gameOver) {
          e.preventDefault();
          handleContinue();
          return;
        }
        if (
          !feedback &&
          !gameOver &&
          canSubmit &&
          (currentQ.effectiveType === 'multiple_choice' ||
            currentQ.effectiveType === 'true_false' ||
            currentQ.effectiveType === 'modified_true_false')
        ) {
          e.preventDefault();
          handleSubmit();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const progressPct = Math.round(
    ((currentIndex + (feedback ? 1 : 0)) / queue.length) * 100
  );

  const isPartial = Boolean(feedback && !feedback.isCorrect && feedback.score > 0);
  const feedbackSuccess = Boolean(feedback && (feedback.isCorrect || isPartial));

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={{ flex: 1, backgroundColor: palette.snow }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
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
            {streak >= 2 && (
              <View style={[styles.miniPill, { backgroundColor: palette.orangeTint }]}>
                <Flame size={13} color={palette.orangeDark} fill="#FF9600" />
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

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.body}>
          <View style={styles.questionMetaRow}>
            <View style={[styles.typePill, { backgroundColor: palette.brandPrimaryTint }]}>
              <Text
                style={{
                  color: palette.brandPrimary,
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                }}
              >
                {currentQ.effectiveType === 'multiple_choice'
                  ? 'Multiple Choice'
                  : currentQ.effectiveType === 'true_false'
                  ? 'True / False'
                  : currentQ.effectiveType === 'modified_true_false'
                  ? 'Modified True / False'
                  : currentQ.effectiveType === 'identification'
                  ? 'Identification'
                  : 'Enumeration'}
              </Text>
            </View>
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 11,
                textTransform: 'uppercase',
              }}
            >
              {currentIndex + 1} / {queue.length}
            </Text>
          </View>

          {hintBannerText && (
            <View
              style={[
                styles.hintBanner,
                { backgroundColor: palette.yellowTint, borderColor: palette.yellow },
              ]}
            >
              <Lightbulb
                size={15}
                color={resolvedTheme === 'dark' ? '#FFC800' : '#E5A400'}
                strokeWidth={2.5}
              />
              <Text
                style={{
                  color: resolvedTheme === 'dark' ? '#FFC800' : '#946200',
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 13,
                  flex: 1,
                }}
              >
                {hintBannerText}
              </Text>
            </View>
          )}

          {currentQ.effectiveType === 'multiple_choice' && (
            <MultipleChoiceCard
              question={currentQ.original.question}
              choices={currentQ.choices}
              selected={mcAnswer}
              onSelect={setMcAnswer}
              disabled={Boolean(feedback)}
              correctAnswer={currentQ.original.answer.split('|')[0].trim()}
              showFeedback={Boolean(feedback)}
              disabledChoices={disabledChoices}
            />
          )}

          {currentQ.effectiveType === 'true_false' && (
            <TrueFalseCard
              question={currentQ.original.question.replace(/__([^_]+)__/g, '$1')}
              selected={mcAnswer}
              onSelect={setMcAnswer}
              disabled={Boolean(feedback)}
              correctAnswer={currentQ.original.answer.split('|')[0].trim()}
              showFeedback={Boolean(feedback)}
              disabledChoices={disabledChoices}
            />
          )}

          {currentQ.effectiveType === 'modified_true_false' && (
            <ModifiedTrueFalseCard
              question={currentQ.original.question}
              selectedChoice={mtfChoice}
              correction={mtfCorrection}
              onSelectChoice={setMtfChoice}
              onChangeCorrection={setMtfCorrection}
              onSubmit={handleSubmit}
              disabled={Boolean(feedback)}
              strictMode={config.strictMode}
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
              strictMode={config.strictMode}
            />
          )}
        </ScrollView>

        {/* Bottom Action / Connected Feedback Sheet */}
        {feedback ? (
          <View
            style={[
              styles.feedbackSheet,
              {
                backgroundColor:
                  resolvedTheme === 'dark'
                    ? feedbackSuccess
                      ? '#1E3B16'
                      : '#3F1C1F'
                    : feedbackSuccess
                    ? '#D7FFB8'
                    : '#FFDFE0',
                borderColor: feedbackSuccess ? '#58CC02' : '#FF4B4B',
                paddingBottom: Math.max(16, insets.bottom),
              },
            ]}
          >
              <View style={styles.feedbackTitleRow}>
                <Image
                  source={
                    feedbackSuccess
                      ? streak >= 3
                        ? require('../assets/images/penguin-clapping.png')
                        : require('../assets/images/penguin-happy.png')
                      : require('../assets/images/penguin-confused.png')
                  }
                  style={{ width: 56, height: 56 }}
                  resizeMode="contain"
                />
                {feedbackSuccess ? (
                  <CheckCircle2
                    size={22}
                    color={resolvedTheme === 'dark' ? '#89E219' : '#3C7600'}
                  />
                ) : (
                  <XCircle
                    size={22}
                    color={resolvedTheme === 'dark' ? '#FF7A7A' : '#D92626'}
                  />
                )}
                <Text
                  style={{
                    color:
                      resolvedTheme === 'dark'
                        ? feedbackSuccess
                          ? '#89E219'
                          : '#FF7A7A'
                        : feedbackSuccess
                        ? '#3C7600'
                        : '#D92626',
                    fontFamily: FONTS.display,
                    fontSize: 18,
                    flex: 1,
                  }}
                >
                  {feedback.isCorrect
                    ? streak >= 3
                      ? `Awesome! ${streak} in a row!`
                      : 'Nicely done!'
                    : isPartial
                    ? `Partial credit (${Math.round(feedback.score * 100)}%)`
                    : 'Not quite!'}
                </Text>
              </View>

              {!feedback.isCorrect && (
                <Text
                  style={{
                    color:
                      resolvedTheme === 'dark'
                        ? feedbackSuccess
                          ? '#A7F3D0'
                          : '#FF9E9E'
                        : feedbackSuccess
                        ? '#2E5B00'
                        : '#B91C1C',
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 13,
                  }}
                >
                  Correct answer: {feedback.correctAnswer.replace(/\s*\|\s*/g, ' • ')}
                </Text>
              )}

              {feedback.explanation ? (
                <Text
                  style={{
                    color: resolvedTheme === 'dark' ? '#E2E8F0' : '#334155',
                    fontFamily: FONTS.bodyMedium,
                    fontSize: 12,
                    lineHeight: 17,
                  }}
                >
                  {feedback.explanation}
                </Text>
              ) : null}

              <TactileButton
                label={currentIndex + 1 < questions.length ? 'Continue' : 'See Results'}
                variant={feedbackSuccess ? 'green' : 'danger'}
                onPress={handleContinue}
                rightIcon={<ArrowRight size={16} color="#FFFFFF" strokeWidth={2.75} />}
                style={{ borderRadius: 16, minHeight: 48 }}
                textStyle={{ fontSize: 14, letterSpacing: 0.7 }}
              />
          </View>
        ) : (
          <View
            style={[
              styles.actionDock,
              {
                backgroundColor: palette.snow,
                borderTopColor: palette.swan,
                paddingBottom: Math.max(14, insets.bottom),
              },
            ]}
          >
            <TactileButton
              label="Hint"
              variant={hintUsed ? 'neutral' : 'blue'}
              disabled={!canUseHint}
              onPress={handleHint}
              icon={
                <Lightbulb
                  size={16}
                  color={
                    !canUseHint
                      ? palette.hare
                      : hintUsed
                      ? '#E5A400'
                      : resolvedTheme === 'dark'
                      ? '#84D8FF'
                      : '#1899D6'
                  }
                />
              }
              style={[
                { paddingHorizontal: 16, borderRadius: 16, minHeight: 48 },
                hintUsed && canUseHint
                  ? { backgroundColor: palette.yellowTint, borderColor: palette.yellow }
                  : undefined,
              ]}
              textStyle={[
                { fontSize: 14, letterSpacing: 0.7 },
                hintUsed && canUseHint ? { color: '#946200' } : undefined,
              ]}
            />
            {config.skipLimit !== 0 && (
              <TactileButton
                label={
                  skipsRemaining === 'unlimited'
                    ? 'Skip'
                    : `Skip (${skipsRemaining})`
                }
                disabled={!canSkip}
                onPress={handleSkip}
                icon={<SkipForward size={15} color={canSkip ? palette.eel : palette.hare} />}
                style={{ paddingHorizontal: 14, borderRadius: 16, minHeight: 48 }}
                textStyle={{ fontSize: 13 }}
              />
            )}
            <TactileButton
              label={
                config.checkingMode === 'end'
                  ? currentIndex + 1 < queue.length
                    ? 'Record & Next'
                    : 'Finish Quiz'
                  : 'Check'
              }
              variant="green"
              disabled={!canSubmit}
              onPress={handleSubmit}
              icon={<Check size={16} color="#FFFFFF" strokeWidth={2.75} />}
              style={{ flex: 1, borderRadius: 16, minHeight: 48 }}
              textStyle={{ fontSize: 14, letterSpacing: 0.7 }}
            />
          </View>
        )}
      </KeyboardAvoidingView>

      {/* Out of Hearts Modal */}
      <Modal visible={gameOver} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.gameOverCard,
              { backgroundColor: palette.snow, borderColor: palette.swan },
            ]}
          >
            <Image
              source={require('../assets/images/penguin-sad.png')}
              style={{ width: 96, height: 96 }}
              resizeMode="contain"
            />
            <Text
              style={{
                color: palette.redDark,
                fontFamily: FONTS.display,
                fontSize: 24,
                textAlign: 'center',
              }}
            >
              Out of Hearts!
            </Text>
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyMedium,
                fontSize: 13,
                textAlign: 'center',
                lineHeight: 19,
              }}
            >
              You ran out of lives, but every mistake is a step closer to mastery.
            </Text>
            <View style={{ width: '100%', gap: 10, marginTop: 6 }}>
              <TactileButton
                label="Review Answers So Far"
                variant="primary"
                onPress={() => {
                  playClick();
                  setGameOver(false);
                  finalize(results, maxStreak, true);
                }}
              />
              <TactileButton
                label="Back to Lobby"
                onPress={() => {
                  playClick();
                  setGameOver(false);
                  onExit();
                }}
              />
            </View>
          </View>
        </View>
      </Modal>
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
    height: 14,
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
  questionMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  typePill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  hintBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  actionDock: {
    flexDirection: 'row',
    flexShrink: 0,
    gap: 10,
    borderTopWidth: 2,
    padding: 14,
  },
  feedbackSheet: {
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 10,
  },
  feedbackTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 44, 96, 0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  gameOverCard: {
    borderWidth: 2,
    borderBottomWidth: 6,
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    gap: 10,
  },
});
