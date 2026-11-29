import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, BookOpen, Play } from 'lucide-react-native';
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
  onOpenReview: () => void;
}

export function QuizLobby({
  deck,
  config,
  onChangeConfig,
  onStart,
  onOpenReview,
}: QuizLobbyProps) {
  const router = useRouter();
  const { palette } = useTheme();

  const availableTypes = Array.from(new Set(deck.questions.map((q) => q.type)));

  const toggleType = (type: QuestionType) => {
    playClick();
    const exists = config.includedTypes.includes(type);
    if (exists && config.includedTypes.length === 1) return;
    const next = exists
      ? config.includedTypes.filter((t) => t !== type)
      : [...config.includedTypes, type];
    onChangeConfig({ ...config, includedTypes: next });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.snow }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Pressable
          onPress={() => {
            playClick();
            router.back();
          }}
          style={styles.backRow}
        >
          <ArrowLeft size={18} color={palette.brandPrimary} />
          <Text
            style={{
              color: palette.brandPrimary,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 13,
            }}
          >
            BACK
          </Text>
        </Pressable>

        <View>
          <Text
            style={{
              color: palette.brandPrimary,
              fontFamily: FONTS.display,
              fontSize: 26,
            }}
          >
            {deck.title}
          </Text>
          {deck.description ? (
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyMedium,
                fontSize: 13,
                marginTop: 4,
              }}
            >
              {deck.description}
            </Text>
          ) : null}
        </View>

        {/* Checking Mode */}
        <View
          style={[
            styles.card,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          <Text style={[styles.label, { color: palette.eel, fontFamily: FONTS.bodyExtraBold }]}>
            Study Mode
          </Text>
          <View style={styles.chipRow}>
            {(
              [
                { value: 'immediate', label: 'Instant' },
                { value: 'end', label: 'Exam' },
                { value: 'gamified', label: 'Lives (3/5)' },
              ] as { value: CheckingMode; label: string }[]
            ).map((m) => {
              const active = config.checkingMode === m.value;
              return (
                <Pressable
                  key={m.value}
                  onPress={() => {
                    playClick();
                    onChangeConfig({ ...config, checkingMode: m.value });
                  }}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? palette.blueTint : palette.polar,
                      borderColor: active ? palette.blue : palette.swan,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? palette.blueDark : palette.wolf,
                      fontFamily: FONTS.bodyExtraBold,
                      fontSize: 12,
                    }}
                  >
                    {m.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {config.checkingMode === 'gamified' && (
            <View style={styles.chipRow}>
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
                      styles.chip,
                      {
                        backgroundColor: active ? palette.redTint : palette.polar,
                        borderColor: active ? palette.red : palette.swan,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? palette.redDark : palette.wolf,
                        fontFamily: FONTS.bodyExtraBold,
                        fontSize: 12,
                      }}
                    >
                      {lives} Hearts
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {/* Format Conversion & Question Types */}
        <View
          style={[
            styles.card,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          <Text style={[styles.label, { color: palette.eel, fontFamily: FONTS.bodyExtraBold }]}>
            Question Types
          </Text>
          <View style={styles.chipRow}>
            {availableTypes.map((t) => {
              const active = config.includedTypes.includes(t);
              return (
                <Pressable
                  key={t}
                  onPress={() => toggleType(t)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? palette.blueTint : palette.polar,
                      borderColor: active ? palette.blue : palette.swan,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? palette.blueDark : palette.wolf,
                      fontFamily: FONTS.bodyExtraBold,
                      fontSize: 12,
                    }}
                  >
                    {t.replace('_', ' ')}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, { color: palette.eel, fontFamily: FONTS.bodyExtraBold }]}>
            Format Conversion
          </Text>
          <View style={styles.chipRow}>
            {(
              [
                { value: 'original', label: 'Original' },
                { value: 'all_mc', label: 'All MC' },
                { value: 'all_id', label: 'All ID' },
                { value: 'random_mix', label: 'Mix' },
              ] as { value: FormatConversion; label: string }[]
            ).map((fc) => {
              const active = config.formatConversion === fc.value;
              return (
                <Pressable
                  key={fc.value}
                  onPress={() => {
                    playClick();
                    onChangeConfig({ ...config, formatConversion: fc.value });
                  }}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? palette.brandAccentTint : palette.polar,
                      borderColor: active ? palette.brandAccent : palette.swan,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? palette.brandAccentDark : palette.wolf,
                      fontFamily: FONTS.bodyExtraBold,
                      fontSize: 12,
                    }}
                  >
                    {fc.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.switchRow}>
            <Text style={{ color: palette.eel, fontFamily: FONTS.bodyBold, fontSize: 14 }}>
              Shuffle Questions
            </Text>
            <Switch
              value={config.shuffleQuestions}
              onValueChange={(v) => onChangeConfig({ ...config, shuffleQuestions: v })}
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={{ color: palette.eel, fontFamily: FONTS.bodyBold, fontSize: 14 }}>
              Strict Typing Mode
            </Text>
            <Switch
              value={config.strictMode}
              onValueChange={(v) => onChangeConfig({ ...config, strictMode: v })}
            />
          </View>
        </View>

        <View style={styles.ctaRow}>
          <TactileButton
            label="Flashcards"
            variant="blue"
            onPress={() => {
              playClick();
              onOpenReview();
            }}
            icon={<BookOpen size={15} color={palette.blueDark} />}
            style={{ flex: 1 }}
          />
          <TactileButton
            label="Start Quiz"
            variant="accent"
            onPress={() => {
              playClick();
              onStart();
            }}
            icon={<Play size={15} color="#FFFFFF" fill="#FFFFFF" />}
            style={{ flex: 1 }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 36, gap: 14 },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  card: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 18,
    padding: 16,
    gap: 10,
  },
  label: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 10,
  },
});
