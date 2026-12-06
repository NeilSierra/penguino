import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type GestureResponderEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  CheckSquare,
  Flame,
  Heart,
  ListChecks,
  Minus,
  Play,
  Plus,
  ShieldCheck,
  Shuffle,
  SkipForward,
  X,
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
  { id: 'original', label: 'Original' },
  { id: 'all_mc', label: 'All MC' },
  { id: 'all_id', label: 'All ID' },
  { id: 'random_mix', label: 'Random' },
  { id: 'custom_mix', label: 'Mix' },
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

  const [sliderWidth, setSliderWidth] = useState(0);
  const [showLivesModal, setShowLivesModal] = useState(false);
  const [draftLives, setDraftLives] = useState(String(config.livesCount));
  const [showSkipModal, setShowSkipModal] = useState(false);
  const [draftSkips, setDraftSkips] = useState(
    typeof config.skipLimit === 'number' && config.skipLimit > 0 ? String(config.skipLimit) : '5'
  );
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [draftLimit, setDraftLimit] = useState(
    typeof config.questionLimit === 'number' && config.questionLimit > 0
      ? String(config.questionLimit)
      : '10'
  );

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
        modified_true_false: 0,
      } as Record<QuestionType, number>
    );
  }, [deck.questions]);

  const activeQuestionCount = useMemo(() => {
    return deck.questions.filter((q) => config.includedTypes.includes(q.type)).length;
  }, [deck.questions, config.includedTypes]);

  const effectiveQuestionCount = useMemo(() => {
    if (typeof config.questionLimit === 'number' && config.questionLimit > 0) {
      return Math.min(activeQuestionCount, config.questionLimit);
    }
    return activeQuestionCount;
  }, [activeQuestionCount, config.questionLimit]);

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

  const effectiveFormat = config.formatConversion;
  const mixPercent =
    config.formatConversion === 'all_mc'
      ? 100
      : config.formatConversion === 'all_id'
      ? 0
      : ((config as QuizConfig & { mcMixPercent?: number }).mcMixPercent ?? 50);

  const updateMixFromTouch = (e: GestureResponderEvent) => {
    if (sliderWidth <= 0) return;
    const pad = 12;
    const usable = Math.max(1, sliderWidth - pad * 2);
    const ratio = Math.max(0, Math.min(1, (e.nativeEvent.locationX - pad) / usable));
    const nextPct = Math.round(ratio * 100);
    onChangeConfig({
      ...config,
      formatConversion: 'custom_mix' as FormatConversion,
      mcMixPercent: nextPct,
    } as QuizConfig);
  };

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

        {/* 1. Question Types & Format */}
        <View
          style={[
            styles.card,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          <View style={{ gap: 10 }}>
            <Text style={[styles.sectionTitle, { color: palette.eel, fontFamily: FONTS.display }]}>
              1. Question Types & Format
            </Text>
            <View style={{ gap: 8 }}>
              {(
                [
                  { id: 'multiple_choice', label: 'Multiple Choice' },
                  { id: 'identification', label: 'Identification' },
                  { id: 'enumeration', label: 'Enumeration' },
                  { id: 'true_false', label: 'True / False' },
                  { id: 'modified_true_false', label: 'Modified True / False' },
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
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {CONVERSION_OPTIONS.map((opt) => {
                const active = effectiveFormat === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => {
                      playClick();
                      onChangeConfig({
                        ...config,
                        formatConversion: opt.id,
                        ...(opt.id === 'custom_mix' ? { mcMixPercent: mixPercent } : {}),
                      } as QuizConfig);
                    }}
                    style={[
                      styles.convBtn,
                      {
                        minWidth: '30%',
                        flexGrow: 1,
                        alignItems: 'center',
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
                        fontSize: 13,
                      }}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {effectiveFormat === 'custom_mix' && (
              <View
                style={{
                  borderWidth: 2,
                  borderColor: palette.swan,
                  backgroundColor: optionBg,
                  borderRadius: 12,
                  padding: 12,
                  gap: 10,
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Pressable
                    onPress={() => {
                      playClick();
                      onChangeConfig({
                        ...config,
                        formatConversion: 'custom_mix',
                        mcMixPercent: 0,
                      } as QuizConfig);
                    }}
                  >
                    <Text
                      style={{
                        color: isDark ? '#84D8FF' : '#1899D6',
                        fontFamily: FONTS.bodyExtraBold,
                        fontSize: 12,
                      }}
                    >
                      MC: {mixPercent}%
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      playClick();
                      onChangeConfig({
                        ...config,
                        formatConversion: 'custom_mix',
                        mcMixPercent: 100,
                      } as QuizConfig);
                    }}
                  >
                    <Text
                      style={{
                        color: palette.wolf,
                        fontFamily: FONTS.bodyExtraBold,
                        fontSize: 12,
                      }}
                    >
                      ID: {100 - mixPercent}%
                    </Text>
                  </Pressable>
                </View>
                <View
                  onLayout={(e) => setSliderWidth(e.nativeEvent.layout.width)}
                  onStartShouldSetResponder={() => true}
                  onMoveShouldSetResponder={() => true}
                  onResponderTerminationRequest={() => false}
                  onResponderGrant={updateMixFromTouch}
                  onResponderMove={updateMixFromTouch}
                  style={{
                    height: 36,
                    paddingHorizontal: 12,
                    justifyContent: 'center',
                  }}
                >
                  <View
                    style={{
                      height: 8,
                      borderRadius: 999,
                      backgroundColor: isDark ? '#2B3F49' : '#E5E5E5',
                      overflow: 'hidden',
                    }}
                  >
                    <View
                      style={{
                        width: `${mixPercent}%`,
                        height: '100%',
                        backgroundColor: '#1CB0F6',
                        borderRadius: 999,
                      }}
                    />
                  </View>
                  <View
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      left:
                        sliderWidth > 24
                          ? 12 + (mixPercent / 100) * (sliderWidth - 24) - 11
                          : 1,
                      width: 22,
                      height: 22,
                      borderRadius: 999,
                      backgroundColor: '#1CB0F6',
                      borderWidth: 3,
                      borderColor: '#FFFFFF',
                    }}
                  />
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  {[
                    { label: '0% MC', value: 0 },
                    { label: '50 / 50', value: 50 },
                    { label: '0% ID', value: 100 },
                  ].map((preset) => {
                    const active = mixPercent === preset.value;
                    return (
                      <Pressable
                        key={preset.label}
                        onPress={() => {
                          playClick();
                          onChangeConfig({
                            ...config,
                            formatConversion: 'custom_mix',
                            mcMixPercent: preset.value,
                          } as QuizConfig);
                        }}
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 5,
                          borderRadius: 8,
                          borderWidth: 1.5,
                          borderColor: active ? '#1CB0F6' : palette.swan,
                          backgroundColor: active ? palette.blueTint : palette.snow,
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: FONTS.bodyExtraBold,
                            fontSize: 11,
                            color: active
                              ? isDark
                                ? '#84D8FF'
                                : '#1899D6'
                              : palette.wolf,
                          }}
                        >
                          {preset.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
          </View>

          <Pressable
            onPress={() => {
              playClick();
              onChangeConfig({ ...config, convertMtfToTf: !config.convertMtfToTf });
            }}
            style={[
              styles.toggleRow,
              { backgroundColor: optionBg, borderColor: palette.swan },
            ]}
          >
            <View style={styles.toggleLeft}>
              <ArrowLeftRight size={20} color={palette.brandPrimary} strokeWidth={2.3} />
              <Text
                style={{
                  color: palette.eel,
                  fontFamily: FONTS.bodyBold,
                  fontSize: 14,
                  flex: 1,
                }}
              >
                Use Modified True/False as True/False
              </Text>
            </View>
            <View
              style={[
                styles.pillSwitch,
                {
                  backgroundColor: config.convertMtfToTf
                    ? isDark
                      ? '#36821B'
                      : '#58CC02'
                    : isDark
                    ? '#2B3F49'
                    : '#E5E5E5',
                  borderColor: config.convertMtfToTf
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
                    transform: [{ translateX: config.convertMtfToTf ? 20 : 2 }],
                  },
                ]}
              />
            </View>
          </Pressable>
        </View>

        {/* 2. Checking Mode & Lives */}
        <View
          style={[
            styles.card,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.eel, fontFamily: FONTS.display }]}>
            2. Checking Mode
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
                <Pressable
                  onPress={() => {
                    playClick();
                    onChangeConfig({ ...config, livesCount: 3 });
                  }}
                  style={[
                    styles.livesChip,
                    {
                      backgroundColor: config.livesCount === 3 ? palette.red : optionBg,
                      borderColor: config.livesCount === 3 ? palette.red : palette.swan,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: config.livesCount === 3 ? '#FFFFFF' : palette.eel,
                      fontFamily: FONTS.bodyExtraBold,
                      fontSize: 11,
                      textTransform: 'uppercase',
                    }}
                  >
                    3 Hearts
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    playClick();
                    setDraftLives(String(config.livesCount));
                    setShowLivesModal(true);
                  }}
                  style={[
                    styles.livesChip,
                    {
                      backgroundColor: config.livesCount !== 3 ? palette.red : optionBg,
                      borderColor: config.livesCount !== 3 ? palette.red : palette.swan,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: config.livesCount !== 3 ? '#FFFFFF' : palette.eel,
                      fontFamily: FONTS.bodyExtraBold,
                      fontSize: 11,
                      textTransform: 'uppercase',
                    }}
                  >
                    {config.livesCount !== 3 ? `Custom (${config.livesCount})` : 'Custom'}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>

        {/* 3. Quiz Options & Limits */}
        <View
          style={[
            styles.card,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.eel, fontFamily: FONTS.display }]}>
            3. Quiz Options & Limits
          </Text>

          <View style={{ gap: 10 }}>
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 11,
                letterSpacing: 0.4,
                textTransform: 'uppercase',
              }}
            >
              Quiz Options
            </Text>
            {[
              {
                key: 'strictMode' as const,
                label: 'Strict Checking (exact case & spelling for ID / Enum / Modified T/F)',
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
              const enabled = Boolean(config[toggle.key]);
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

          <View style={{ gap: 10 }}>
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 11,
                letterSpacing: 0.4,
                textTransform: 'uppercase',
              }}
            >
              Skips & Question Limit
            </Text>
            <View
              style={{
                borderWidth: 2,
                borderColor: palette.swan,
                backgroundColor: optionBg,
                borderRadius: 12,
                padding: 12,
                gap: 8,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <SkipForward size={15} color={palette.blueDark} />
                <Text
                  style={{
                    color: palette.eel,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 11,
                    textTransform: 'uppercase',
                  }}
                >
                  Question Skips (Moves question to end)
                </Text>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {(
                  [
                    { id: 0, label: 'No' },
                    { id: 3, label: '3 Skips' },
                    { id: 'unlimited', label: 'Unlimited' },
                  ] as const
                ).map((opt) => {
                  const active = config.skipLimit === opt.id;
                  return (
                    <Pressable
                      key={String(opt.id)}
                      onPress={() => {
                        playClick();
                        onChangeConfig({ ...config, skipLimit: opt.id });
                      }}
                      style={[
                        styles.livesChip,
                        {
                          backgroundColor: active ? palette.blueTint : palette.snow,
                          borderColor: active ? palette.blue : palette.swan,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: active ? palette.blueDark : palette.eel,
                          fontFamily: FONTS.bodyExtraBold,
                          fontSize: 11,
                          textTransform: 'uppercase',
                        }}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
                <Pressable
                  onPress={() => {
                    playClick();
                    setDraftSkips(
                      typeof config.skipLimit === 'number' && config.skipLimit > 0
                        ? String(config.skipLimit)
                        : '5'
                    );
                    setShowSkipModal(true);
                  }}
                  style={[
                    styles.livesChip,
                    {
                      backgroundColor:
                        typeof config.skipLimit === 'number' &&
                        config.skipLimit !== 0 &&
                        config.skipLimit !== 3
                          ? palette.blueTint
                          : palette.snow,
                      borderColor:
                        typeof config.skipLimit === 'number' &&
                        config.skipLimit !== 0 &&
                        config.skipLimit !== 3
                          ? palette.blue
                          : palette.swan,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color:
                        typeof config.skipLimit === 'number' &&
                        config.skipLimit !== 0 &&
                        config.skipLimit !== 3
                          ? palette.blueDark
                          : palette.eel,
                      fontFamily: FONTS.bodyExtraBold,
                      fontSize: 11,
                      textTransform: 'uppercase',
                    }}
                  >
                    {typeof config.skipLimit === 'number' &&
                    config.skipLimit !== 0 &&
                    config.skipLimit !== 3
                      ? `Custom (${config.skipLimit})`
                      : 'Custom'}
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Question Amount (All vs Custom) */}
            <View
              style={{
                borderWidth: 2,
                borderColor: palette.swan,
                backgroundColor: optionBg,
                borderRadius: 12,
                padding: 12,
                gap: 8,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <ListChecks size={15} color={palette.blueDark} />
                <Text
                  style={{
                    color: palette.eel,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 11,
                    textTransform: 'uppercase',
                  }}
                >
                  Questions to Quiz
                </Text>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Pressable
                  onPress={() => {
                    playClick();
                    onChangeConfig({ ...config, questionLimit: 'all' });
                  }}
                  style={[
                    styles.livesChip,
                    {
                      backgroundColor:
                        !config.questionLimit || config.questionLimit === 'all'
                          ? palette.blueTint
                          : palette.snow,
                      borderColor:
                        !config.questionLimit || config.questionLimit === 'all'
                          ? palette.blue
                          : palette.swan,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color:
                        !config.questionLimit || config.questionLimit === 'all'
                          ? palette.blueDark
                          : palette.eel,
                      fontFamily: FONTS.bodyExtraBold,
                      fontSize: 11,
                      textTransform: 'uppercase',
                    }}
                  >
                    All ({activeQuestionCount})
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    playClick();
                    setDraftLimit(
                      typeof config.questionLimit === 'number' && config.questionLimit > 0
                        ? String(config.questionLimit)
                        : String(Math.min(10, Math.max(1, activeQuestionCount)))
                    );
                    setShowLimitModal(true);
                  }}
                  style={[
                    styles.livesChip,
                    {
                      backgroundColor:
                        typeof config.questionLimit === 'number' ? palette.blueTint : palette.snow,
                      borderColor:
                        typeof config.questionLimit === 'number' ? palette.blue : palette.swan,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color:
                        typeof config.questionLimit === 'number' ? palette.blueDark : palette.eel,
                      fontFamily: FONTS.bodyExtraBold,
                      fontSize: 11,
                      textTransform: 'uppercase',
                    }}
                  >
                    {typeof config.questionLimit === 'number'
                      ? `Custom (${Math.min(activeQuestionCount, config.questionLimit)})`
                      : 'Custom'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Fixed Bottom Start CTA */}
      <View
        style={[
          styles.actionDock,
          { backgroundColor: palette.snow, borderTopColor: palette.swan },
        ]}
      >
        <TactileButton
          label={`Start Quiz (${effectiveQuestionCount} Qs)`}
          variant="accent"
          disabled={activeQuestionCount === 0}
          onPress={() => {
            playClick();
            onStart();
          }}
          icon={<Play size={18} color="#FFFFFF" fill="#FFFFFF" />}
          style={{ flex: 1, minHeight: 54, borderRadius: 16 }}
          textStyle={{ fontSize: 14, letterSpacing: 0.6 }}
        />
      </View>

      {/* Custom Lives Modal */}
      <Modal
        visible={showLivesModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLivesModal(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setShowLivesModal(false)}>
          <Pressable
            style={[styles.modalCard, { backgroundColor: palette.snow, borderColor: palette.swan }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 18 }}>
                Custom Starting Lives
              </Text>
              <Pressable onPress={() => setShowLivesModal(false)}>
                <X size={20} color={palette.wolf} />
              </Pressable>
            </View>
            <View style={styles.stepperRow}>
              <TactileButton
                onPress={() => {
                  const n = Math.max(1, (parseInt(draftLives, 10) || 3) - 1);
                  setDraftLives(String(n));
                }}
                icon={<Minus size={18} color={palette.eel} />}
                style={{ width: 48, paddingHorizontal: 0 }}
              />
              <TextInput
                value={draftLives}
                onChangeText={setDraftLives}
                keyboardType="number-pad"
                style={[
                  styles.stepperInput,
                  { backgroundColor: palette.polar, borderColor: palette.swan, color: palette.eel },
                ]}
              />
              <TactileButton
                onPress={() => {
                  const n = Math.min(99, (parseInt(draftLives, 10) || 3) + 1);
                  setDraftLives(String(n));
                }}
                icon={<Plus size={18} color={palette.eel} />}
                style={{ width: 48, paddingHorizontal: 0 }}
              />
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TactileButton
                label="Cancel"
                icon={<X size={16} color={palette.eel} strokeWidth={2.5} />}
                onPress={() => setShowLivesModal(false)}
                style={{ flex: 1 }}
              />
              <TactileButton
                label="Apply"
                variant="green"
                icon={<Check size={16} color="#FFFFFF" strokeWidth={2.5} />}
                onPress={() => {
                  const parsed = parseInt(draftLives, 10);
                  if (!Number.isNaN(parsed) && parsed >= 1) {
                    onChangeConfig({ ...config, livesCount: Math.min(99, parsed) });
                    setShowLivesModal(false);
                  }
                }}
                style={{ flex: 1 }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Custom Skips Modal */}
      <Modal
        visible={showSkipModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSkipModal(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setShowSkipModal(false)}>
          <Pressable
            style={[styles.modalCard, { backgroundColor: palette.snow, borderColor: palette.swan }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 18 }}>
                Custom Skip Limit
              </Text>
              <Pressable onPress={() => setShowSkipModal(false)}>
                <X size={20} color={palette.wolf} />
              </Pressable>
            </View>
            <View style={styles.stepperRow}>
              <TactileButton
                onPress={() => {
                  const n = Math.max(1, (parseInt(draftSkips, 10) || 3) - 1);
                  setDraftSkips(String(n));
                }}
                icon={<Minus size={18} color={palette.eel} />}
                style={{ width: 48, paddingHorizontal: 0 }}
              />
              <TextInput
                value={draftSkips}
                onChangeText={setDraftSkips}
                keyboardType="number-pad"
                style={[
                  styles.stepperInput,
                  { backgroundColor: palette.polar, borderColor: palette.swan, color: palette.eel },
                ]}
              />
              <TactileButton
                onPress={() => {
                  const n = Math.min(99, (parseInt(draftSkips, 10) || 3) + 1);
                  setDraftSkips(String(n));
                }}
                icon={<Plus size={18} color={palette.eel} />}
                style={{ width: 48, paddingHorizontal: 0 }}
              />
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TactileButton
                label="Cancel"
                icon={<X size={16} color={palette.eel} strokeWidth={2.5} />}
                onPress={() => setShowSkipModal(false)}
                style={{ flex: 1 }}
              />
              <TactileButton
                label="Apply"
                variant="green"
                icon={<Check size={16} color="#FFFFFF" strokeWidth={2.5} />}
                onPress={() => {
                  const parsed = parseInt(draftSkips, 10);
                  if (!Number.isNaN(parsed) && parsed >= 1) {
                    onChangeConfig({ ...config, skipLimit: Math.min(99, parsed) });
                    setShowSkipModal(false);
                  }
                }}
                style={{ flex: 1 }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Custom Question Amount Modal */}
      <Modal
        visible={showLimitModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLimitModal(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setShowLimitModal(false)}>
          <Pressable
            style={[styles.modalCard, { backgroundColor: palette.snow, borderColor: palette.swan }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 18 }}>
                Custom Question Amount
              </Text>
              <Pressable onPress={() => setShowLimitModal(false)}>
                <X size={20} color={palette.wolf} />
              </Pressable>
            </View>
            <View style={styles.stepperRow}>
              <TactileButton
                onPress={() => {
                  const n = Math.max(1, (parseInt(draftLimit, 10) || 10) - 1);
                  setDraftLimit(String(n));
                }}
                icon={<Minus size={18} color={palette.eel} />}
                style={{ width: 48, paddingHorizontal: 0 }}
              />
              <TextInput
                value={draftLimit}
                onChangeText={setDraftLimit}
                keyboardType="number-pad"
                style={[
                  styles.stepperInput,
                  { backgroundColor: palette.polar, borderColor: palette.swan, color: palette.eel },
                ]}
              />
              <TactileButton
                onPress={() => {
                  const n = Math.min(
                    Math.max(1, activeQuestionCount),
                    (parseInt(draftLimit, 10) || 10) + 1
                  );
                  setDraftLimit(String(n));
                }}
                icon={<Plus size={18} color={palette.eel} />}
                style={{ width: 48, paddingHorizontal: 0 }}
              />
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TactileButton
                label="Cancel"
                icon={<X size={16} color={palette.eel} strokeWidth={2.5} />}
                onPress={() => setShowLimitModal(false)}
                style={{ flex: 1 }}
              />
              <TactileButton
                label="Apply"
                variant="green"
                icon={<Check size={16} color="#FFFFFF" strokeWidth={2.5} />}
                onPress={() => {
                  const parsed = parseInt(draftLimit, 10);
                  if (!Number.isNaN(parsed) && parsed >= 1) {
                    onChangeConfig({
                      ...config,
                      questionLimit: Math.min(Math.max(1, activeQuestionCount), parsed),
                    });
                    setShowLimitModal(false);
                  }
                }}
                style={{ flex: 1 }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 44, 96, 0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    borderWidth: 2,
    borderRadius: 20,
    padding: 18,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepperInput: {
    flex: 1,
    height: 48,
    borderWidth: 2,
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 18,
    fontFamily: FONTS.display,
  },
  container: { padding: 16, paddingBottom: 24, gap: 18 },
  actionDock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: 2,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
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
