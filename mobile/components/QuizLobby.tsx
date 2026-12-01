import React, { useMemo } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  CheckSquare,
  Flame,
  Heart,
  Play,
  ShieldCheck,
  Shuffle,
  Zap,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import type {
  CheckingMode,
  FormatConversion,
  QuestionType,
  QuizConfig,
  QuizDeck,
} from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';
import { TactileButton } from './TactileButton';

interface QuizLobbyProps {
  deck: QuizDeck;
  config: QuizConfig;
  onChangeConfig: (next: QuizConfig) => void;
  onStart: () => void;
  onOpenReview?: () => void;
}

const CONVERSION_OPTIONS: { id: FormatConversion; label: string }[] = [
  { id: 'original', label: 'Keep Original' },
  { id: 'all_mc', label: 'All Multiple Choice' },
  { id: 'all_id', label: 'All Identification' },
  { id: 'random_mix', label: 'Random Mix (MC / ID)' },
];

export function QuizLobby({
  deck,
  config,
  onChangeConfig,
  onStart,
}: QuizLobbyProps) {
  const router = useRouter();
  const { palette, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const typeCounts = useMemo(() => {
    return deck.questions.reduce(
      (acc, q) => {
        acc[q.type]++;
        return acc;
      },
      {
        multiple_choice: 0,
        identification: 0,
        enumeration: 0,
        true_false: 0,
      } as Record<QuestionType, number>
    );
  }, [deck.questions]);

  const activeQuestionCount = useMemo(() => {
    return deck.questions.filter((q) => config.includedTypes.includes(q.type)).length;
  }, [deck.questions, config.includedTypes]);

  const toggleType = (type: QuestionType) => {
    playClick();
    const exists = config.includedTypes.includes(type);
    const next = exists
      ? config.includedTypes.filter((t) => t !== type)
      : [...config.includedTypes, type];
    onChangeConfig({ ...config, includedTypes: next });
  };

  const modeOptions: {
    id: CheckingMode;
    title: string;
    desc: string;
    icon: typeof Zap;
    color: string;
  }[] = [
    {
      id: 'immediate',
      title: 'Check Immediately',
      desc: 'Instant feedback, sound, and explanation after each question.',
      icon: Zap,
      color: isDark ? '#84D8FF' : '#1899D6',
    },
    {
      id: 'end',
      title: 'Check at the End',
      desc: 'Exam mode — no hints until you finish all questions.',
      icon: CheckSquare,
      color: palette.brandPrimary,
    },
    {
      id: 'gamified',
      title: 'Gamified (Lives)',
      desc: '3 or 5 hearts + combo streaks. 0 hearts = Game Over!',
      icon: Heart,
      color: '#FF4B4B',
    },
  ];

  const optionBg = isDark ? palette.polar : palette.snow;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.snow }}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Back link */}
        <Pressable
          onPress={() => {
            playClick();
            router.back();
          }}
          style={styles.backRow}
        >
          <ArrowLeft size={16} color={palette.wolf} strokeWidth={2.5} />
          <Text
            style={{
              color: palette.wolf,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 13,
              letterSpacing: 0.6,
              textTransform: 'uppercase',
            }}
          >
            Back to Decks
          </Text>
        </Pressable>

        {/* Deck Hero (centered vertically on mobile, matching web sm:flex-row / flex-col) */}
        <View
          style={[
            styles.heroCard,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          <Image
            source={require('../assets/images/penguin-standing.png')}
            style={styles.mascot}
            resizeMode="contain"
          />
          <View style={styles.heroTextWrap}>
            <View style={[styles.lobbyPill, { backgroundColor: palette.brandPrimaryTint }]}>
              <Text
                style={{
                  color: palette.brandPrimary,
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 11,
                  letterSpacing: 0.4,
                  textTransform: 'uppercase',
                }}
              >
                Pre-Quiz Lobby
              </Text>
            </View>
            <Text
              style={{
                color: palette.brandPrimary,
                fontFamily: FONTS.display,
                fontSize: 24,
                textAlign: 'center',
                marginTop: 6,
              }}
            >
              {deck.title}
            </Text>
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyBold,
                fontSize: 13,
                textAlign: 'center',
                marginTop: 3,
              }}
            >
              {deck.questions.length} total questions · {activeQuestionCount} selected
            </Text>
          </View>
        </View>

        {/* 1. Checking Mode */}
        <View
          style={[
            styles.card,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.eel, fontFamily: FONTS.display }]}>
            1. Checking Mode
          </Text>
          <View style={{ gap: 10 }}>
            {modeOptions.map((mode) => {
              const Icon = mode.icon;
              const selected = config.checkingMode === mode.id;
              return (
                <Pressable
                  key={mode.id}
                  onPress={() => {
                    playClick();
                    onChangeConfig({ ...config, checkingMode: mode.id });
                  }}
                  style={[
                    styles.modeCard,
                    {
                      backgroundColor: selected ? palette.blueTint : optionBg,
                      borderColor: selected
                        ? isDark
                          ? '#1CB0F6'
                          : '#84D8FF'
                        : palette.swan,
                    },
                  ]}
                >
                  <Icon size={24} color={mode.color} strokeWidth={2.5} />
                  <Text
                    style={{
                      color: palette.eel,
                      fontFamily: FONTS.display,
                      fontSize: 16,
                      marginTop: 4,
                    }}
                  >
                    {mode.title}
                  </Text>
                  <Text
                    style={{
                      color: palette.wolf,
                      fontFamily: FONTS.bodyMedium,
                      fontSize: 12,
                      lineHeight: 17,
                    }}
                  >
                    {mode.desc}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {config.checkingMode === 'gamified' && (
            <View
              style={[
                styles.livesBanner,
                {
                  backgroundColor: isDark ? 'rgba(59, 25, 27, 0.7)' : 'rgba(255, 223, 224, 0.5)',
                  borderColor: isDark ? '#5C2426' : '#FFDFE0',
                },
              ]}
            >
              <View style={styles.livesLeft}>
                <Heart size={16} color="#FF4B4B" fill="#FF4B4B" />
                <Text
                  style={{
                    color: palette.redDark,
                    fontFamily: FONTS.bodyBold,
                    fontSize: 13,
                  }}
                >
                  Starting Lives
                </Text>
              </View>
              <View style={styles.livesBtns}>
                {([3, 5] as const).map((lives) => {
                  const active = config.livesCount === lives;
                  return (
                    <Pressable
                      key={lives}
                      onPress={() => {
                        playClick();
                        onChangeConfig({ ...config, livesCount: lives });
                      }}
                      style={[
                        styles.livesChip,
                        {
                          backgroundColor: active ? palette.red : optionBg,
                          borderColor: active ? palette.red : palette.swan,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: active ? '#FFFFFF' : palette.eel,
                          fontFamily: FONTS.bodyExtraBold,
                          fontSize: 11,
                          textTransform: 'uppercase',
                        }}
                      >
                        {lives} Hearts
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}
        </View>

        {/* 2. Question Types & Format Conversion */}
        <View
          style={[
            styles.card,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          <View style={{ gap: 10 }}>
            <Text style={[styles.sectionTitle, { color: palette.eel, fontFamily: FONTS.display }]}>
              2. Question Types
            </Text>
            <View style={{ gap: 8 }}>
              {(
                [
                  { id: 'multiple_choice', label: 'Multiple Choice' },
                  { id: 'identification', label: 'Identification' },
                  { id: 'enumeration', label: 'Enumeration' },
                  { id: 'true_false', label: 'True / False' },
                ] as const
              ).map((item) => {
                const count = typeCounts[item.id];
                const checked = config.includedTypes.includes(item.id);
                return (
                  <Pressable
                    key={item.id}
                    disabled={count === 0}
                    onPress={() => toggleType(item.id)}
                    style={[
                      styles.typeRow,
                      {
                        backgroundColor:
                          count === 0
                            ? palette.polar
                            : checked
                            ? palette.greenTint
                            : optionBg,
                        borderColor:
                          count === 0
                            ? palette.swan
                            : checked
                            ? '#58CC02'
                            : palette.swan,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color:
                          count === 0
                            ? palette.hare
                            : checked
                            ? palette.greenDark
                            : palette.wolf,
                        fontFamily: FONTS.bodyBold,
                        fontSize: 14,
                      }}
                    >
                      {item.label}
                    </Text>
                    <View
                      style={[
                        styles.typeCountPill,
                        { backgroundColor: isDark ? 'rgba(19, 31, 36, 0.8)' : 'rgba(255, 255, 255, 0.8)' },
                      ]}
                    >
                      <Text
                        style={{
                          color:
                            count === 0
                              ? palette.hare
                              : checked
                              ? palette.greenDark
                              : palette.wolf,
                          fontFamily: FONTS.bodyExtraBold,
                          fontSize: 11,
                        }}
                      >
                        {count}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 11,
                letterSpacing: 0.4,
                textTransform: 'uppercase',
              }}
            >
              Format Conversion (MC ↔ Identification)
            </Text>
            <View style={{ gap: 8 }}>
              {CONVERSION_OPTIONS.map((opt) => {
                const active = config.formatConversion === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => {
                      playClick();
                      onChangeConfig({ ...config, formatConversion: opt.id });
                    }}
                    style={[
                      styles.convBtn,
                      {
                        backgroundColor: active ? palette.blueTint : optionBg,
                        borderColor: active
                          ? isDark
                            ? '#1CB0F6'
                            : '#84D8FF'
                          : palette.swan,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active
                          ? isDark
                            ? '#84D8FF'
                            : '#1899D6'
                          : palette.eel,
                        fontFamily: FONTS.bodyBold,
                        fontSize: 14,
                      }}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* 3. Quiz Options (with custom Duolingo pill switches matching web) */}
        <View
          style={[
            styles.card,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.eel, fontFamily: FONTS.display }]}>
            3. Quiz Options
          </Text>
          <View style={{ gap: 10 }}>
            {[
              {
                key: 'strictMode' as const,
                label: 'Strict Checking (exact case & spelling for ID / Enum)',
                icon: ShieldCheck,
              },
              {
                key: 'shuffleQuestions' as const,
                label: 'Shuffle Question Order',
                icon: Shuffle,
              },
              {
                key: 'shuffleChoices' as const,
                label: 'Shuffle Multiple Choice Options',
                icon: Flame,
              },
            ].map((toggle) => {
              const Icon = toggle.icon;
              const enabled = config[toggle.key];
              return (
                <Pressable
                  key={toggle.key}
                  onPress={() => {
                    playClick();
                    onChangeConfig({ ...config, [toggle.key]: !enabled });
                  }}
                  style={[
                    styles.toggleRow,
                    { backgroundColor: optionBg, borderColor: palette.swan },
                  ]}
                >
                  <View style={styles.toggleLeft}>
                    <Icon size={20} color={palette.brandPrimary} strokeWidth={2.3} />
                    <Text
                      style={{
                        color: palette.eel,
                        fontFamily: FONTS.bodyBold,
                        fontSize: 14,
                        flex: 1,
                      }}
                    >
                      {toggle.label}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.pillSwitch,
                      {
                        backgroundColor: enabled
                          ? isDark
                            ? '#36821B'
                            : '#58CC02'
                          : isDark
                          ? '#2B3F49'
                          : '#E5E5E5',
                        borderColor: enabled
                          ? isDark
                            ? '#255C12'
                            : '#58A700'
                          : isDark
                          ? '#3A515E'
                          : '#D4D4D4',
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.pillThumb,
                        {
                          transform: [{ translateX: enabled ? 20 : 2 }],
                        },
                      ]}
                    />
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Start CTA */}
        <TactileButton
          label={`Start Quiz (${activeQuestionCount} Questions)`}
          variant="accent"
          disabled={activeQuestionCount === 0}
          onPress={() => {
            playClick();
            onStart();
          }}
          icon={<Play size={18} color="#FFFFFF" fill="#FFFFFF" />}
          style={{ minHeight: 56, borderRadius: 16 }}
          textStyle={{ fontSize: 15, letterSpacing: 0.8 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 36, gap: 18 },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heroCard: {
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderBottomWidth: 3,
    borderRadius: 16,
    padding: 20,
  },
  heroTextWrap: {
    alignItems: 'center',
    width: '100%',
  },
  mascot: { width: 80, height: 80 },
  lobbyPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 3,
  },
  card: {
    borderWidth: 2,
    borderBottomWidth: 3,
    borderRadius: 16,
    padding: 16,
    gap: 14,
  },
  sectionTitle: { fontSize: 18 },
  modeCard: {
    borderWidth: 2,
    borderBottomWidth: 3,
    borderRadius: 16,
    padding: 16,
    gap: 4,
  },
  livesBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  livesLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  livesBtns: { flexDirection: 'row', gap: 8 },
  livesChip: {
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  typeCountPill: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  convBtn: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  toggleLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pillSwitch: {
    width: 48,
    height: 28,
    borderRadius: 999,
    borderWidth: 2,
    justifyContent: 'center',
  },
  pillThumb: {
    width: 20,
    height: 20,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
});
