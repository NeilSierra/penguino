import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Home,
  MinusCircle,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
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
  const router = useRouter();
  const { palette, resolvedTheme } = useTheme();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const wrongCount = attempt.results.filter((r) => r.score < 1).length;
  const correctCount = attempt.results.filter((r) => r.isCorrect).length;
  const selected = attempt.results[selectedIndex];

  const neutralBtnBg = resolvedTheme === 'dark' ? palette.polar : palette.snow;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.snow }}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Celebration Hero */}
        <View style={styles.heroBlock}>
          <Image
            source={
              attempt.passed
                ? require('../assets/images/penguin-jumping.png')
                : require('../assets/images/penguin-sad.png')
            }
            style={styles.mascot}
            resizeMode="contain"
          />
          <Text
            style={{
              color: attempt.passed ? palette.greenDark : palette.brandPrimary,
              fontFamily: FONTS.display,
              fontSize: 28,
              textAlign: 'center',
            }}
          >
            {attempt.passed ? 'Lesson Complete!' : 'Keep Practicing!'}
          </Text>
          <Text
            style={{
              color: palette.wolf,
              fontFamily: FONTS.bodyBold,
              fontSize: 13,
              textAlign: 'center',
            }}
          >
            {attempt.deckTitle} ·{' '}
            {attempt.mode === 'gamified'
              ? 'Gamified'
              : attempt.mode === 'immediate'
              ? 'Check Immediately'
              : 'Exam Mode'}
          </Text>
        </View>

        {/* 3 Stat Cards: Score, Correct, Best Streak */}
        <View style={styles.statsRow}>
          <View
            style={[
              styles.statCard,
              { backgroundColor: palette.snow, borderColor: palette.swan },
            ]}
          >
            <Trophy size={20} color="#FFC800" strokeWidth={2.5} />
            <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 22 }}>
              {attempt.scorePercent}%
            </Text>
            <Text style={styles.statLabel}>SCORE</Text>
          </View>

          <View
            style={[
              styles.statCard,
              { backgroundColor: palette.snow, borderColor: palette.swan },
            ]}
          >
            <CheckCircle2 size={20} color={palette.green} strokeWidth={2.5} />
            <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 22 }}>
              {attempt.earnedPoints}/{attempt.totalPoints}
            </Text>
            <Text style={styles.statLabel}>CORRECT</Text>
          </View>

          <View
            style={[
              styles.statCard,
              { backgroundColor: palette.snow, borderColor: palette.swan },
            ]}
          >
            <Flame size={20} color="#FF9600" fill="#FF9600" strokeWidth={2.5} />
            <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 22 }}>
              {attempt.maxStreak}
            </Text>
            <Text style={styles.statLabel}>BEST STREAK</Text>
          </View>
        </View>

        {/* Action Buttons: Retry Wrong, Play Again, Home */}
        <View style={styles.actionsWrap}>
          {wrongCount > 0 && (
            <TactileButton
              label={`Retry Wrong (${wrongCount})`}
              variant="accent"
              onPress={() => {
                playClick();
                onRetryWrong();
              }}
              icon={<RotateCcw size={15} color="#FFFFFF" />}
            />
          )}
          <View style={styles.twoCol}>
            <TactileButton
              label="Play Again"
              variant="primary"
              onPress={() => {
                playClick();
                onBackToLobby();
              }}
              style={{ flex: 1 }}
            />
            <TactileButton
              label="Home"
              onPress={() => {
                playClick();
                router.replace('/');
              }}
              icon={<Home size={15} color={palette.brandPrimary} />}
              style={{ flex: 1, backgroundColor: neutralBtnBg }}
              textStyle={{ color: palette.brandPrimary }}
            />
          </View>
        </View>

        {/* Interactive Question Breakdown */}
        {attempt.results.length > 0 && (
          <View style={{ gap: 12, marginTop: 4 }}>
            <View style={styles.breakdownHeader}>
              <Text
                style={{
                  color: palette.eel,
                  fontFamily: FONTS.display,
                  fontSize: 18,
                }}
              >
                Question Breakdown
              </Text>
              <View style={styles.legendRow}>
                <View style={styles.legendItem}>
                  <View style={[styles.dot, { backgroundColor: palette.green }]} />
                  <Text style={{ color: palette.wolf, fontSize: 11, fontFamily: FONTS.bodyBold }}>
                    {correctCount}
                  </Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.dot, { backgroundColor: palette.red }]} />
                  <Text style={{ color: palette.wolf, fontSize: 11, fontFamily: FONTS.bodyBold }}>
                    {wrongCount}
                  </Text>
                </View>
              </View>
            </View>

            {/* Numbered Tile Grid */}
            <View style={styles.tileGrid}>
              {attempt.results.map((r, i) => {
                const isPartial = !r.isCorrect && r.score > 0;
                const active = selectedIndex === i;
                const bg = r.isCorrect
                  ? palette.greenTint
                  : isPartial
                  ? palette.yellowTint
                  : palette.redTint;
                const border = active
                  ? palette.blue
                  : r.isCorrect
                  ? palette.green
                  : isPartial
                  ? palette.yellow
                  : palette.red;
                const textColor = r.isCorrect
                  ? palette.greenDark
                  : isPartial
                  ? palette.yellowDark
                  : palette.redDark;

                return (
                  <Pressable
                    key={`${r.questionId}-${i}`}
                    onPress={() => {
                      playClick();
                      setSelectedIndex(i);
                    }}
                    style={[
                      styles.tileBtn,
                      {
                        backgroundColor: bg,
                        borderColor: border,
                        borderWidth: active ? 3 : 2,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: textColor,
                        fontFamily: FONTS.bodyExtraBold,
                        fontSize: 13,
                      }}
                    >
                      {i + 1}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Selected Question Detail Card */}
            {selected && (
              <View
                style={[
                  styles.detailCard,
                  { backgroundColor: palette.snow, borderColor: palette.swan },
                ]}
              >
                <View style={styles.detailTop}>
                  <View style={styles.detailStatus}>
                    {selected.isCorrect ? (
                      <CheckCircle2 size={18} color={palette.greenDark} />
                    ) : selected.score > 0 ? (
                      <MinusCircle size={18} color={palette.yellowDark} />
                    ) : (
                      <XCircle size={18} color={palette.redDark} />
                    )}
                    <Text
                      style={{
                        color: selected.isCorrect
                          ? palette.greenDark
                          : selected.score > 0
                          ? palette.yellowDark
                          : palette.redDark,
                        fontFamily: FONTS.bodyExtraBold,
                        fontSize: 12,
                        textTransform: 'uppercase',
                      }}
                    >
                      Question #{selectedIndex + 1} ·{' '}
                      {selected.isCorrect
                        ? 'Correct'
                        : selected.score > 0
                        ? `Partial (${Math.round(selected.score * 100)}%)`
                        : 'Incorrect'}
                    </Text>
                  </View>

                  <View style={styles.navArrows}>
                    <Pressable
                      disabled={selectedIndex <= 0}
                      onPress={() => {
                        playClick();
                        setSelectedIndex((i) => Math.max(0, i - 1));
                      }}
                      style={[
                        styles.arrowBtn,
                        {
                          borderColor: palette.swan,
                          opacity: selectedIndex <= 0 ? 0.4 : 1,
                        },
                      ]}
                    >
                      <ChevronLeft size={16} color={palette.eel} />
                    </Pressable>
                    <Pressable
                      disabled={selectedIndex >= attempt.results.length - 1}
                      onPress={() => {
                        playClick();
                        setSelectedIndex((i) =>
                          Math.min(attempt.results.length - 1, i + 1)
                        );
                      }}
                      style={[
                        styles.arrowBtn,
                        {
                          borderColor: palette.swan,
                          opacity: selectedIndex >= attempt.results.length - 1 ? 0.4 : 1,
                        },
                      ]}
                    >
                      <ChevronRight size={16} color={palette.eel} />
                    </Pressable>
                  </View>
                </View>

                <Text
                  style={{
                    color: palette.eel,
                    fontFamily: FONTS.display,
                    fontSize: 17,
                    lineHeight: 24,
                  }}
                >
                  {selected.prompt}
                </Text>

                <View style={{ gap: 6 }}>
                  <View style={[styles.ansBox, { backgroundColor: palette.greenTint }]}>
                    <Text
                      style={{
                        color: palette.greenDark,
                        fontFamily: FONTS.bodyExtraBold,
                        fontSize: 11,
                        textTransform: 'uppercase',
                      }}
                    >
                      Correct Answer
                    </Text>
                    <Text
                      style={{
                        color: palette.eel,
                        fontFamily: FONTS.bodyBold,
                        fontSize: 13,
                        marginTop: 2,
                      }}
                    >
                      {selected.correctAnswer.replace(/\s*\|\s*/g, ' • ')}
                    </Text>
                  </View>

                  {!selected.isCorrect && (
                    <View style={[styles.ansBox, { backgroundColor: palette.redTint }]}>
                      <Text
                        style={{
                          color: palette.redDark,
                          fontFamily: FONTS.bodyExtraBold,
                          fontSize: 11,
                          textTransform: 'uppercase',
                        }}
                      >
                        Your Answer
                      </Text>
                      <Text
                        style={{
                          color: palette.eel,
                          fontFamily: FONTS.bodyBold,
                          fontSize: 13,
                          marginTop: 2,
                        }}
                      >
                        {Array.isArray(selected.userAnswer)
                          ? selected.userAnswer.filter(Boolean).join(' • ') || '(blank)'
                          : selected.userAnswer || '(blank)'}
                      </Text>
                    </View>
                  )}

                  {selected.explanation ? (
                    <View style={[styles.ansBox, { backgroundColor: palette.polar }]}>
                      <Text
                        style={{
                          color: palette.wolf,
                          fontFamily: FONTS.bodyMedium,
                          fontSize: 12,
                          lineHeight: 18,
                        }}
                      >
                        {selected.explanation}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 36, gap: 18 },
  heroBlock: {
    alignItems: 'center',
    gap: 6,
    paddingTop: 6,
  },
  mascot: { width: 104, height: 104 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: {
    flex: 1,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 4,
  },
  statLabel: {
    color: '#777777',
    fontFamily: FONTS.bodyExtraBold,
    fontSize: 10,
    letterSpacing: 0.4,
  },
  actionsWrap: { gap: 10 },
  twoCol: { flexDirection: 'row', gap: 10 },
  breakdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 10, height: 10, borderRadius: 999 },
  tileGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tileBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailCard: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  detailTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  detailStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  navArrows: { flexDirection: 'row', gap: 6 },
  arrowBtn: {
    width: 34,
    height: 34,
    borderWidth: 2,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ansBox: {
    borderRadius: 12,
    padding: 10,
  },
});
