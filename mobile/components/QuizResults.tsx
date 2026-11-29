import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import type { QuizAttempt } from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';
import { TactileButton } from './TactileButton';

interface QuizResultsProps {
  attempt: QuizAttempt;
  onRetryWrong: () => void;
  onBackToLobby: () => void;
}

export function QuizResults({
  attempt,
  onRetryWrong,
  onBackToLobby,
}: QuizResultsProps) {
  const { palette } = useTheme();
  const wrongCount = attempt.results.filter((r) => r.score < 1).length;
  const correctCount = attempt.results.filter((r) => r.isCorrect).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.snow }}>
      <ScrollView contentContainerStyle={styles.container}>
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: attempt.passed ? palette.greenTint : palette.orangeTint,
              borderColor: attempt.passed ? palette.green : palette.orange,
            },
          ]}
        >
          <Image
            source={
              attempt.passed
                ? require('../assets/images/penguin-clapping.png')
                : require('../assets/images/penguin-happy.png')
            }
            style={styles.mascot}
            resizeMode="contain"
          />
          <Text
            style={{
              color: attempt.passed ? palette.greenDark : palette.orangeDark,
              fontFamily: FONTS.display,
              fontSize: 28,
            }}
          >
            {attempt.scorePercent}%
          </Text>
          <Text
            style={{
              color: palette.eel,
              fontFamily: FONTS.display,
              fontSize: 18,
            }}
          >
            {attempt.passed ? 'Great job!' : 'Keep practicing!'}
          </Text>
          <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 13 }}>
            {correctCount} / {attempt.totalPoints} correct · Max Streak {attempt.maxStreak}
          </Text>
        </View>

        <View style={styles.actions}>
          {wrongCount > 0 && (
            <TactileButton
              label={`Retry Wrong (${wrongCount})`}
              variant="accent"
              onPress={() => {
                playClick();
                onRetryWrong();
              }}
              icon={<RotateCcw size={15} color="#FFFFFF" />}
              style={{ flex: 1 }}
            />
          )}
          <TactileButton
            label="Back to Lobby"
            variant="blue"
            onPress={() => {
              playClick();
              onBackToLobby();
            }}
            style={{ flex: 1 }}
          />
        </View>

        <Text
          style={{
            color: palette.brandPrimary,
            fontFamily: FONTS.display,
            fontSize: 18,
            marginTop: 4,
          }}
        >
          Question Breakdown
        </Text>

        {attempt.results.map((r, i) => (
          <View
            key={`${r.questionId}-${i}`}
            style={[
              styles.resultRow,
              {
                backgroundColor: palette.polar,
                borderColor: r.isCorrect ? palette.green : palette.red,
              },
            ]}
          >
            <View style={styles.resultHeader}>
              {r.isCorrect ? (
                <CheckCircle2 size={16} color={palette.greenDark} />
              ) : (
                <XCircle size={16} color={palette.redDark} />
              )}
              <Text
                style={{
                  color: palette.eel,
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 13,
                  flex: 1,
                }}
              >
                {r.prompt}
              </Text>
            </View>
            <Text style={{ color: palette.wolf, fontSize: 12 }}>
              Answer: {r.correctAnswer.replace(/\s*\|\s*/g, ' • ')}
            </Text>
            {!r.isCorrect && (
              <Text style={{ color: palette.redDark, fontSize: 12, fontFamily: FONTS.bodyBold }}>
                Your answer:{' '}
                {Array.isArray(r.userAnswer)
                  ? r.userAnswer.filter(Boolean).join(' • ') || '(blank)'
                  : r.userAnswer || '(blank)'}
              </Text>
            )}
            {r.explanation ? (
              <Text style={{ color: palette.wolf, fontSize: 11 }}>{r.explanation}</Text>
            ) : null}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 36, gap: 14 },
  heroCard: {
    borderWidth: 2,
    borderBottomWidth: 5,
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    gap: 6,
  },
  mascot: { width: 92, height: 92 },
  actions: { flexDirection: 'row', gap: 10 },
  resultRow: {
    borderWidth: 2,
    borderRadius: 14,
    padding: 12,
    gap: 6,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
});
