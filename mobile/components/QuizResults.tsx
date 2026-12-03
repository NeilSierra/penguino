import React, { useEffect, useState } from 'react';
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
  X,
  XCircle,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { playClick, playFail, playPass } from '@/lib/soundEffects';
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
  const isDark = resolvedTheme === 'dark';
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (attempt.passed) {
      playPass();
    } else {
      playFail();
    }
  }, [attempt.passed]);

  const wrongCount = attempt.results.filter((r) => r.score < 1).length;
  const correctCount = attempt.results.filter((r) => r.isCorrect).length;
  const partialCount = attempt.results.filter((r) => !r.isCorrect && r.score > 0).length;
  const failedOnlyCount = attempt.results.filter((r) => r.score === 0).length;
  const selected = selectedIndex !== null ? attempt.results[selectedIndex] : null;

  const neutralBtnBg = isDark ? palette.polar : palette.snow;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.snow }}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Tinted Hero Card (matching web) */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: attempt.passed
                ? isDark
                  ? 'rgba(31, 58, 20, 0.55)'
                  : 'rgba(215, 255, 184, 0.4)'
                : isDark
                ? 'rgba(59, 25, 27, 0.55)'
                : 'rgba(255, 223, 224, 0.4)',
              borderColor: attempt.passed ? '#58CC02' : '#FF4B4B',
            },
          ]}
        >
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
              color: attempt.passed
                ? isDark
                  ? '#89E219'
                  : '#58A700'
                : isDark
                ? '#FF7A7A'
                : '#EA2B2B',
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

          {/* 3 Stat Cards: Score, Correct, Best Streak */}
          <View style={styles.statsRow}>
            <View
              style={[
                styles.statCard,
                { backgroundColor: palette.snow, borderColor: palette.swan },
              ]}
            >
              <Trophy size={16} color="#58CC02" strokeWidth={2.5} />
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
              <CheckCircle2 size={16} color="#1CB0F6" strokeWidth={2.5} />
              <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 22 }}>
                {Number(attempt.earnedPoints.toFixed(2))}/{attempt.totalPoints}
              </Text>
              <Text style={styles.statLabel}>CORRECT</Text>
            </View>

            <View
              style={[
                styles.statCard,
                { backgroundColor: palette.snow, borderColor: palette.swan },
              ]}
            >
              <Flame size={16} color="#FF9600" fill="#FF9600" strokeWidth={2.5} />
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
                icon={<RotateCcw size={16} color="#FFFFFF" strokeWidth={2.5} />}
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
                icon={<RotateCcw size={16} color="#FFFFFF" strokeWidth={2.5} />}
                style={{ flex: 1 }}
              />
              <TactileButton
                label="Home"
                onPress={() => {
                  playClick();
                  router.replace('/');
                }}
                icon={<Home size={16} color={palette.eel} strokeWidth={2.5} />}
                style={{ flex: 1, backgroundColor: neutralBtnBg }}
                textStyle={{ color: palette.eel }}
              />
            </View>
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
                  <View style={[styles.dot, { backgroundColor: '#58CC02' }]} />
                  <Text style={{ color: palette.wolf, fontSize: 11, fontFamily: FONTS.bodyBold }}>
                    Correct ({correctCount})
                  </Text>
                </View>
                {partialCount > 0 && (
                  <View style={styles.legendItem}>
                    <View style={[styles.dot, { backgroundColor: '#FFC800' }]} />
                    <Text style={{ color: palette.wolf, fontSize: 11, fontFamily: FONTS.bodyBold }}>
                      Partial ({partialCount})
                    </Text>
                  </View>
                )}
                <View style={styles.legendItem}>
                  <View style={[styles.dot, { backgroundColor: '#FF4B4B' }]} />
                  <Text style={{ color: palette.wolf, fontSize: 11, fontFamily: FONTS.bodyBold }}>
                    Wrong ({failedOnlyCount})
                  </Text>
                </View>
              </View>
            </View>

            {/* Numbered 5-Column Tile Grid */}
            <View style={styles.tileGrid}>
              {Array.from(
                { length: Math.ceil(attempt.results.length / 5) },
                (_, rowIdx) => {
                  const rowItems = attempt.results.slice(rowIdx * 5, rowIdx * 5 + 5);
                  return (
                    <View key={rowIdx} style={styles.tileRow}>
                      {rowItems.map((r, colIdx) => {
                        const i = rowIdx * 5 + colIdx;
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
                          ? '#58CC02'
                          : isPartial
                          ? '#FFC800'
                          : '#FF4B4B';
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
                              setSelectedIndex((prev) => (prev === i ? null : i));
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
                                fontSize: 11,
                              }}
                            >
                              #{i + 1}
                            </Text>
                            {r.isCorrect ? (
                              <CheckCircle2 size={14} color={textColor} strokeWidth={2.5} />
                            ) : isPartial ? (
                              <MinusCircle size={14} color={textColor} strokeWidth={2.5} />
                            ) : (
                              <XCircle size={14} color={textColor} strokeWidth={2.5} />
                            )}
                          </Pressable>
                        );
                      })}
                      {Array.from({ length: 5 - rowItems.length }, (_, emptyIdx) => (
                        <View key={`empty-${emptyIdx}`} style={{ flex: 1 }} />
                      ))}
                    </View>
                  );
                }
              )}
            </View>

            {/* Selected Question Detail Card */}
            {selected && selectedIndex !== null && (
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
                        setSelectedIndex((i) => (i !== null ? Math.max(0, i - 1) : 0));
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
                          i !== null ? Math.min(attempt.results.length - 1, i + 1) : 0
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
                    <Pressable
                      onPress={() => {
                        playClick();
                        setSelectedIndex(null);
                      }}
                      style={[styles.arrowBtn, { borderColor: palette.swan }]}
                    >
                      <X size={16} color={palette.wolf} />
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
  heroCard: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  mascot: { width: 100, height: 100 },
  statsRow: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 8 },
  statCard: {
    flex: 1,
    borderWidth: 2,
    borderBottomWidth: 3,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 3,
  },
  statLabel: {
    color: '#777777',
    fontFamily: FONTS.bodyExtraBold,
    fontSize: 10,
    letterSpacing: 0.4,
  },
  actionsWrap: { gap: 10, width: '100%', marginTop: 8 },
  twoCol: { flexDirection: 'row', gap: 10 },
  breakdownHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dot: { width: 9, height: 9, borderRadius: 999 },
  tileGrid: {
    gap: 8,
  },
  tileRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tileBtn: {
    flex: 1,
    height: 52,
    borderRadius: 12,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingHorizontal: 4,
  },
  detailCard: {
    borderWidth: 2,
    borderBottomWidth: 3,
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
