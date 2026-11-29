import React, { useCallback, useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Flame, Play, Sparkles, Trophy, Upload } from 'lucide-react-native';
import { DeckCard } from '@/components/DeckCard';
import { LoveAndFeedbackSection } from '@/components/LoveAndFeedbackSection';
import { TactileButton } from '@/components/TactileButton';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import {
  ensureStarterDeckSeeded,
  getAttempts,
  getUserStats,
  subscribeStorage,
} from '@/lib/storage';
import type { QuizAttempt, QuizDeck, UserStats } from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';

export default function HomeScreen() {
  const router = useRouter();
  const { palette } = useTheme();
  const [decks, setDecks] = useState<QuizDeck[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [stats, setStats] = useState<UserStats>({ bestStreak: 0, quizzesCompleted: 0 });

  const refresh = useCallback(async () => {
    const [d, a, s] = await Promise.all([
      ensureStarterDeckSeeded(),
      getAttempts(),
      getUserStats(),
    ]);
    setDecks(d);
    setAttempts(a);
    setStats(s);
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

  const featuredDecks = decks.slice(0, 4);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.snow }}
      contentContainerStyle={styles.container}
    >
      {/* Hero Banner */}
      <View
        style={[
          styles.heroCard,
          { backgroundColor: palette.brandPrimaryTint, borderColor: palette.swan },
        ]}
      >
        <View style={styles.heroTop}>
          <Image
            source={require('../../assets/images/penguin-waving.png')}
            style={styles.mascot}
            resizeMode="contain"
          />
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: palette.orangeDark,
                fontFamily: FONTS.display,
                fontSize: 24,
              }}
            >
              Ready to study?
            </Text>
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyBold,
                fontSize: 13,
                marginTop: 2,
              }}
            >
              Practice anytime offline, and sync your progress whenever you are online.
            </Text>
          </View>
        </View>

        <View style={styles.heroActions}>
          {featuredDecks[0] && (
            <TactileButton
              label="Start Quick Quiz"
              variant="accent"
              onPress={() => {
                playClick();
                router.push(`/quiz/${featuredDecks[0].id}`);
              }}
              icon={<Play size={15} color="#FFFFFF" fill="#FFFFFF" />}
            />
          )}
          <View style={styles.twoCol}>
            <TactileButton
              label="AI Prompt"
              variant="blue"
              onPress={() => {
                playClick();
                router.push('/import?tab=prompt');
              }}
              icon={<Sparkles size={14} color={palette.blueDark} />}
              style={{ flex: 1 }}
            />
            <TactileButton
              label="Import"
              onPress={() => {
                playClick();
                router.push('/import');
              }}
              icon={<Upload size={14} color={palette.eel} />}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.twoCol}>
        <View
          style={[
            styles.statCard,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          <Flame size={20} color={palette.orangeDark} />
          <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 22 }}>
            {stats.bestStreak}
          </Text>
          <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyExtraBold, fontSize: 11 }}>
            BEST STREAK
          </Text>
        </View>

        <View
          style={[
            styles.statCard,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          <Trophy size={20} color={palette.greenDark} />
          <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 22 }}>
            {stats.quizzesCompleted}
          </Text>
          <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyExtraBold, fontSize: 11 }}>
            QUIZZES DONE
          </Text>
        </View>
      </View>

      {/* Featured Decks */}
      <View style={{ gap: 10 }}>
        <View style={styles.sectionHeader}>
          <Text
            style={{
              color: palette.brandPrimary,
              fontFamily: FONTS.display,
              fontSize: 20,
            }}
          >
            Quick Start
          </Text>
          <TactileButton
            label="Library"
            onPress={() => {
              playClick();
              router.push('/library');
            }}
            style={{ minHeight: 34, paddingHorizontal: 12, paddingVertical: 6 }}
            textStyle={{ fontSize: 11 }}
          />
        </View>

        {featuredDecks.map((deck) => (
          <DeckCard key={deck.id} deck={deck} />
        ))}
      </View>

      {/* Recent Activity */}
      {attempts.length > 0 && (
        <View style={{ gap: 8 }}>
          <Text
            style={{
              color: palette.brandPrimary,
              fontFamily: FONTS.display,
              fontSize: 18,
            }}
          >
            Recent Activity
          </Text>
          {attempts.slice(0, 3).map((att) => (
            <View
              key={att.id}
              style={[
                styles.activityRow,
                { backgroundColor: palette.polar, borderColor: palette.swan },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text
                  numberOfLines={1}
                  style={{ color: palette.eel, fontFamily: FONTS.bodyExtraBold, fontSize: 13 }}
                >
                  {att.deckTitle}
                </Text>
                <Text style={{ color: palette.wolf, fontSize: 11 }}>
                  {new Date(att.completedAt).toLocaleDateString()}
                </Text>
              </View>
              <Text
                style={{
                  color: att.passed ? palette.greenDark : palette.redDark,
                  fontFamily: FONTS.display,
                  fontSize: 17,
                }}
              >
                {att.scorePercent}%
              </Text>
            </View>
          ))}
        </View>
      )}

      <LoveAndFeedbackSection />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 32,
    gap: 18,
  },
  heroCard: {
    borderWidth: 2,
    borderBottomWidth: 5,
    borderRadius: 20,
    padding: 16,
    gap: 14,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  mascot: {
    width: 72,
    height: 72,
  },
  heroActions: {
    gap: 10,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderRadius: 14,
    padding: 12,
    gap: 10,
  },
});
