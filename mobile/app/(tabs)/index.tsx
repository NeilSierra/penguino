import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ArrowRight, BookOpen, Flame, PlusCircle, Trophy, Upload } from 'lucide-react-native';
import { DeckCard } from '@/components/DeckCard';
import { EngagementPromptModal } from '@/components/EngagementPromptModal';
import { LoveAndFeedbackSection } from '@/components/LoveAndFeedbackSection';
import { SectionHeader } from '@/components/SectionHeader';
import { TactileButton } from '@/components/TactileButton';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import {
  clearAttempts,
  ensureStarterDeckSeeded,
  getAttempts,
  getUserStats,
  subscribeStorage,
} from '@/lib/storage';
import type { QuizAttempt, QuizDeck, UserStats } from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { palette, resolvedTheme } = useTheme();
  const [decks, setDecks] = useState<QuizDeck[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [stats, setStats] = useState<UserStats>({ bestStreak: 0, quizzesCompleted: 0 });
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    const [d, a, s] = await Promise.all([
      ensureStarterDeckSeeded(),
      getAttempts(),
      getUserStats(),
    ]);
    setDecks(d);
    setAttempts(a);
    setStats(s);
    setLoaded(true);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  useEffect(() => {
    return subscribeStorage(() => {
      void refresh();
    });
  }, [refresh]);

  const featuredDecks = decks.slice(0, width >= 768 ? 4 : 3);

  return (
    <>
    <ScrollView
      style={{ flex: 1, backgroundColor: resolvedTheme === 'dark' ? '#0D171C' : palette.polar }}
      contentContainerStyle={styles.container}
    >
      {/* Welcome Hero Banner */}
      <View
        style={[
          styles.heroCard,
          {
            backgroundColor:
              resolvedTheme === 'dark' ? '#162630' : 'rgba(232, 237, 245, 0.55)',
            borderColor: palette.swan,
          },
        ]}
      >
        <View style={styles.heroTop}>
          <Image
            source={require('../../assets/images/penguin-waving.png')}
            style={styles.mascot}
            resizeMode="contain"
          />
          <View style={{ alignItems: 'center', width: '100%' }}>
            <Text
              style={{
                color: resolvedTheme === 'dark' ? '#FF9428' : '#E07B00',
                fontFamily: FONTS.display,
                fontSize: 24,
                textAlign: 'center',
              }}
            >
              Ready to study?
            </Text>
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyBold,
                fontSize: 13,
                marginTop: 4,
                lineHeight: 19,
                textAlign: 'center',
              }}
            >
              Generate a quiz with AI, import your CSV, and build your best answer streak with Penguino.
            </Text>
          </View>
        </View>

        <View style={styles.twoCol}>
          <TactileButton
            label="Import"
            variant="accent"
            onPress={() => {
              playClick();
              router.push('/import?tab=import');
            }}
            icon={<Upload size={15} color="#FFFFFF" strokeWidth={2.5} />}
            style={{ flex: 1 }}
          />
          <TactileButton
            label="Create"
            variant="primary"
            onPress={() => {
              playClick();
              router.push('/import?tab=maker');
            }}
            icon={<PlusCircle size={15} color="#FFFFFF" strokeWidth={2.5} />}
            style={{ flex: 1 }}
          />
        </View>
      </View>

      {/* Scoreboard & Recent Activity */}
      <View style={{ gap: 12 }}>
        <SectionHeader
          icon={<Trophy size={15} color={palette.brandPrimary} strokeWidth={2.5} />}
          title="Progress"
        />
        <View style={styles.twoCol}>
          <View
            style={[
              styles.statCard,
              { backgroundColor: palette.snow, borderColor: palette.swan },
            ]}
          >
            <View style={styles.statLeft}>
              <View
                style={[
                  styles.statIconBox,
                  { backgroundColor: resolvedTheme === 'dark' ? '#2A2218' : '#FFE8CC' },
                ]}
              >
                <Flame size={18} color="#E07B00" fill="#FF9600" strokeWidth={2.5} />
              </View>
              <Text
                style={{
                  color: palette.wolf,
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 11,
                  letterSpacing: 0.4,
                  flexShrink: 1,
                }}
                numberOfLines={1}
              >
                STREAK
              </Text>
            </View>
            <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 22 }}>
              {stats.bestStreak}
            </Text>
          </View>

          <View
            style={[
              styles.statCard,
              { backgroundColor: palette.snow, borderColor: palette.swan },
            ]}
          >
            <View style={styles.statLeft}>
              <View
                style={[
                  styles.statIconBox,
                  { backgroundColor: resolvedTheme === 'dark' ? '#1E2E3B' : '#E8EDF5' },
                ]}
              >
                <Trophy size={18} color={palette.brandPrimary} strokeWidth={2.5} />
              </View>
              <Text
                style={{
                  color: palette.wolf,
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 11,
                  letterSpacing: 0.4,
                  flexShrink: 1,
                }}
                numberOfLines={1}
              >
                QUIZZES
              </Text>
            </View>
            <Text style={{ color: palette.brandPrimary, fontFamily: FONTS.display, fontSize: 22 }}>
              {stats.quizzesCompleted}
            </Text>
          </View>
        </View>

        {/* Recent Activity */}
        <View
          style={[
            styles.activityCard,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 11,
                letterSpacing: 0.6,
                textTransform: 'uppercase',
              }}
            >
              Recent Activity
            </Text>
            {attempts.length > 0 && (
              <Pressable
                onPress={() => {
                  playClick();
                  void clearAttempts().then(() => setAttempts([]));
                }}
              >
                <Text
                  style={{
                    color: palette.wolf,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 11,
                    letterSpacing: 0.4,
                    textTransform: 'uppercase',
                  }}
                >
                  Clear
                </Text>
              </Pressable>
            )}
          </View>

          {attempts.length === 0 ? (
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyMedium,
                fontSize: 13,
              }}
            >
              Complete a quiz to see your score history and streaks here.
            </Text>
          ) : (
            <View style={{ gap: 8 }}>
              {attempts.slice(0, 5).map((attempt) => (
                <View
                  key={attempt.id}
                  style={[
                    styles.attemptRow,
                    { backgroundColor: palette.polar, borderColor: palette.polar },
                  ]}
                >
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text
                      numberOfLines={1}
                      style={{ color: palette.eel, fontFamily: FONTS.bodyBold, fontSize: 14 }}
                    >
                      {attempt.deckTitle}
                    </Text>
                    <Text
                      style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 11 }}
                    >
                      {Number(attempt.earnedPoints.toFixed(2))}/{attempt.totalPoints} · {attempt.mode}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.scorePill,
                      { backgroundColor: attempt.passed ? palette.greenTint : palette.redTint },
                    ]}
                  >
                    <Text
                      style={{
                        color: attempt.passed ? palette.greenDark : palette.redDark,
                        fontFamily: FONTS.bodyExtraBold,
                        fontSize: 12,
                      }}
                    >
                      {attempt.scorePercent}%
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>

      {/* Quick-Start Decks */}
      <View style={{ gap: 12 }}>
        <SectionHeader
          icon={<BookOpen size={15} color={palette.orangeDark} strokeWidth={2.5} />}
          iconBgColor={palette.brandAccentTint}
          title="Quick Start"
          count={decks.length}
          action={
            <Pressable
              onPress={() => {
                playClick();
                router.push('/library');
              }}
              style={styles.viewLibLink}
            >
              <Text
                style={{
                  color: resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6',
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 12,
                  letterSpacing: 0.5,
                  textTransform: 'uppercase',
                }}
              >
                View Library
              </Text>
              <ArrowRight
                size={14}
                color={resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6'}
                strokeWidth={2.5}
              />
            </Pressable>
          }
        />

        {loaded && featuredDecks.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: palette.snow, borderColor: palette.swan },
            ]}
          >
            <Image
              source={require('../../assets/images/penguin-confused.png')}
              style={styles.emptyMascot}
              resizeMode="contain"
            />
            <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 20 }}>
              No quiz decks yet
            </Text>
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyMedium,
                fontSize: 13,
                textAlign: 'center',
              }}
            >
              Use the AI Prompt Builder or head to Import to add your first study deck.
            </Text>
          </View>
        ) : (
          featuredDecks.map((deck) => <DeckCard key={deck.id} deck={deck} />)
        )}
      </View>

      <LoveAndFeedbackSection />
    </ScrollView>
    <EngagementPromptModal quizzesCompleted={stats.quizzesCompleted} />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 36,
    gap: 24,
  },
  heroCard: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    padding: 18,
    gap: 16,
  },
  heroTop: {
    alignItems: 'center',
    gap: 12,
  },
  mascot: {
    width: 80,
    height: 80,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  statLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityCard: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  viewLibLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  attemptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  scorePill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  emptyCard: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyMascot: {
    width: 80,
    height: 80,
    marginBottom: 4,
  },
});
