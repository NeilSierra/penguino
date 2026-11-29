import React, { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Check, Copy, ExternalLink, RotateCcw } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import {
  buildPrompt,
  DEFAULT_MASTER_PROMPT,
  QUESTION_TYPE_LABELS,
} from '@/lib/shared/defaultPrompt';
import { playClick, playCorrect } from '@/lib/soundEffects';
import { getSavedPrompt, resetPrompt, savePrompt } from '@/lib/storage';
import type { QuestionType } from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';
import { TactileButton } from './TactileButton';

const ALL_TYPES: QuestionType[] = ['multiple_choice', 'identification', 'enumeration'];
const COUNT_PRESETS: Array<number | 'max'> = [10, 20, 30, 'max'];

const CHATBOTS = [
  { name: 'Gemini', url: 'https://gemini.google.com/app' },
  { name: 'Claude', url: 'https://claude.ai/new' },
  { name: 'ChatGPT', url: 'https://chatgpt.com/' },
  { name: 'DeepSeek', url: 'https://chat.deepseek.com/' },
];

export function PromptBuilder() {
  const { palette } = useTheme();
  const [topicOrNotes, setTopicOrNotes] = useState('');
  const [questionCount, setQuestionCount] = useState<number | 'max'>('max');
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>(ALL_TYPES);
  const [promptText, setPromptText] = useState(DEFAULT_MASTER_PROMPT);
  const [customEdited, setCustomEdited] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    void getSavedPrompt().then((saved) => {
      if (saved !== DEFAULT_MASTER_PROMPT) {
        setPromptText(saved);
        setCustomEdited(true);
      } else {
        setPromptText(
          buildPrompt({
            template: DEFAULT_MASTER_PROMPT,
            count: 'max',
            selectedTypes: ALL_TYPES,
            topicOrNotes: '',
          })
        );
      }
    });
  }, []);

  const syncPrompt = (
    nextTopic: string,
    nextCount: number | 'max',
    nextTypes: QuestionType[]
  ) => {
    if (!customEdited) {
      const updated = buildPrompt({
        template: DEFAULT_MASTER_PROMPT,
        count: nextCount,
        selectedTypes: nextTypes,
        topicOrNotes: nextTopic,
      });
      setPromptText(updated);
      void savePrompt(updated);
    }
  };

  const handleToggleType = (type: QuestionType) => {
    playClick();
    const exists = selectedTypes.includes(type);
    if (exists && selectedTypes.length === 1) return;
    const next = exists
      ? selectedTypes.filter((t) => t !== type)
      : [...selectedTypes, type];
    setSelectedTypes(next);
    syncPrompt(topicOrNotes, questionCount, next);
  };

  const handleCopy = async () => {
    await Clipboard.setStringAsync(promptText);
    playCorrect();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = async () => {
    playClick();
    await resetPrompt();
    setCustomEdited(false);
    setPromptText(
      buildPrompt({
        template: DEFAULT_MASTER_PROMPT,
        count: questionCount,
        selectedTypes,
        topicOrNotes,
      })
    );
  };

  return (
    <View style={{ gap: 14 }}>
      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <Text style={[styles.label, { color: palette.eel, fontFamily: FONTS.bodyExtraBold }]}>
          Question Type Mix
        </Text>
        <View style={styles.chipRow}>
          {ALL_TYPES.map((t) => {
            const active = selectedTypes.includes(t);
            return (
              <Pressable
                key={t}
                onPress={() => handleToggleType(t)}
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
                    fontSize: 11,
                  }}
                >
                  {QUESTION_TYPE_LABELS[t]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: palette.eel, fontFamily: FONTS.bodyExtraBold }]}>
          Number of Questions
        </Text>
        <View style={styles.chipRow}>
          {COUNT_PRESETS.map((c) => {
            const active = questionCount === c;
            return (
              <Pressable
                key={String(c)}
                onPress={() => {
                  playClick();
                  setQuestionCount(c);
                  syncPrompt(topicOrNotes, c, selectedTypes);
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
                    fontSize: 11,
                  }}
                >
                  {c === 'max' ? 'MAX' : `${c} Qs`}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: palette.eel, fontFamily: FONTS.bodyExtraBold }]}>
          Topic or Notes (Optional)
        </Text>
        <TextInput
          value={topicOrNotes}
          onChangeText={(next) => {
            setTopicOrNotes(next);
            syncPrompt(next, questionCount, selectedTypes);
          }}
          placeholder="Paste notes or leave blank if uploading slides..."
          placeholderTextColor={palette.hare}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          style={[
            styles.notesInput,
            {
              backgroundColor: palette.polar,
              borderColor: palette.swan,
              color: palette.eel,
              fontFamily: FONTS.bodyMedium,
            },
          ]}
        />
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <Text
          style={{
            color: palette.eel,
            fontFamily: FONTS.display,
            fontSize: 18,
          }}
        >
          Master Prompt
        </Text>
        <Text
          style={{
            color: palette.wolf,
            fontFamily: FONTS.bodyMedium,
            fontSize: 12,
            marginBottom: 10,
          }}
        >
          {customEdited
            ? 'Custom edits active. Tap Reset to re-sync.'
            : 'Auto-synced with your parameters above.'}
        </Text>

        <View style={styles.btnRow}>
          <TactileButton
            label="Reset"
            onPress={() => void handleReset()}
            icon={<RotateCcw size={14} color={palette.eel} />}
            style={{ flex: 1 }}
          />
          <TactileButton
            label={copied ? 'Copied!' : 'Copy Prompt'}
            variant={copied ? 'green' : 'accent'}
            onPress={() => void handleCopy()}
            icon={
              copied ? (
                <Check size={14} color="#FFFFFF" />
              ) : (
                <Copy size={14} color="#FFFFFF" />
              )
            }
            style={{ flex: 1 }}
          />
        </View>

        <TextInput
          value={promptText}
          onChangeText={(val) => {
            setCustomEdited(true);
            setPromptText(val);
            void savePrompt(val);
          }}
          multiline
          numberOfLines={10}
          textAlignVertical="top"
          style={[
            styles.promptBox,
            {
              backgroundColor: palette.polar,
              borderColor: palette.swan,
              color: palette.eel,
            },
          ]}
        />
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 17 }}>
          Open in AI Chatbot
        </Text>
        <View style={styles.botGrid}>
          {CHATBOTS.map((bot) => (
            <TactileButton
              key={bot.name}
              label={bot.name}
              variant="blue"
              onPress={() => {
                playClick();
                void Linking.openURL(bot.url);
              }}
              rightIcon={<ExternalLink size={13} color={palette.blueDark} />}
              style={{ width: '48%' }}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 18,
    padding: 16,
  },
  label: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 6,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  chip: {
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  notesInput: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
    minHeight: 74,
    fontSize: 13,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  promptBox: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
    minHeight: 180,
    fontSize: 12,
  },
  botGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
    justifyContent: 'space-between',
  },
});
