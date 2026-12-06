import React, { useMemo, useState } from 'react';
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Lock,
  Minus,
  Plus,
  X,
} from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import {
  buildPrompt,
  DEFAULT_MASTER_PROMPT,
  PROMPT_QUESTION_MODE_LABELS,
  PROMPT_TERM_LABELS,
  QUESTION_TYPE_LABELS,
  type PromptQuestionMode,
  type PromptTerm,
} from '@/lib/shared/defaultPrompt';
import { playClick, playCorrect } from '@/lib/soundEffects';
import type { QuestionType } from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';
import { TactileButton } from './TactileButton';

const ALL_TYPES: QuestionType[] = [
  'multiple_choice',
  'identification',
  'enumeration',
  'true_false',
  'modified_true_false',
];
const ALL_TERMS: PromptTerm[] = ['none', 'prelim', 'midterm', 'finals'];
const ALL_MODES: PromptQuestionMode[] = ['terms_definitions', 'situational'];

export function PromptBuilder() {
  const { palette } = useTheme();
  const [topicOrNotes, setTopicOrNotes] = useState('');
  const [questionCount, setQuestionCount] = useState<number | 'max'>('max');
  const [term, setTerm] = useState<PromptTerm>('none');
  const [showTermModal, setShowTermModal] = useState(false);
  const [isCustomCount, setIsCustomCount] = useState(false);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [draftCustomCount, setDraftCustomCount] = useState('25');
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>(ALL_TYPES);
  const [selectedModes, setSelectedModes] = useState<PromptQuestionMode[]>(ALL_MODES);
  const [copied, setCopied] = useState(false);

  const promptText = useMemo(
    () =>
      buildPrompt({
        template: DEFAULT_MASTER_PROMPT,
        count: questionCount,
        term,
        selectedTypes,
        questionModes: selectedModes,
        topicOrNotes,
      }),
    [questionCount, term, selectedTypes, selectedModes, topicOrNotes]
  );

  const handleToggleMode = (mode: PromptQuestionMode) => {
    playClick();
    const exists = selectedModes.includes(mode);
    if (exists && selectedModes.length === 1) return;
    const next = exists
      ? selectedModes.filter((m) => m !== mode)
      : [...selectedModes, mode];
    setSelectedModes(next);
  };

  const chatbots = [
    {
      name: 'Gemini',
      url: 'https://gemini.google.com/app',
      bg: palette.blueTint,
      border: palette.blue,
      text: palette.blueDark,
    },
    {
      name: 'Claude',
      url: 'https://claude.ai/new',
      bg: palette.brandAccentTint,
      border: palette.brandAccent,
      text: palette.brandAccentDark,
    },
    {
      name: 'ChatGPT',
      url: 'https://chatgpt.com/',
      bg: palette.greenTint,
      border: palette.green,
      text: palette.greenDark,
    },
    {
      name: 'DeepSeek',
      url: 'https://chat.deepseek.com/',
      bg: palette.purpleTint,
      border: palette.purple,
      text: palette.purpleDark,
    },
  ];

  const handleToggleType = (type: QuestionType) => {
    playClick();
    const exists = selectedTypes.includes(type);
    if (exists && selectedTypes.length === 1) return;
    const next = exists
      ? selectedTypes.filter((t) => t !== type)
      : [...selectedTypes, type];
    setSelectedTypes(next);
  };

  const handleApplyCustom = () => {
    const parsed = parseInt(draftCustomCount, 10);
    if (Number.isNaN(parsed) || parsed < 1) return;
    const clamped = Math.min(200, parsed);
    playClick();
    setIsCustomCount(true);
    setQuestionCount(clamped);
    setShowCustomModal(false);
  };

  const handleCopy = async () => {
    await Clipboard.setStringAsync(promptText);
    playCorrect();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <View style={{ gap: 14 }}>
      <View
        style={[
          styles.card,
          { backgroundColor: palette.snow, borderColor: palette.swan },
        ]}
      >
        <Text
          style={{
            color: palette.brandPrimary,
            fontFamily: FONTS.display,
            fontSize: 19,
            marginBottom: 8,
          }}
        >
          AI Prompt Builder
        </Text>

        <View
          style={{
            backgroundColor: palette.blueTint,
            borderColor: palette.blue,
            borderWidth: 2,
            borderRadius: 12,
            padding: 12,
            marginBottom: 14,
          }}
        >
          <Text
            style={{
              color: palette.blueDark,
              fontFamily: FONTS.bodyBold,
              fontSize: 12,
              lineHeight: 18,
            }}
          >
            Tip: Upload your PPT, PDF, or study notes directly into your AI chatbot along with
            this prompt!
          </Text>
        </View>

        <Text style={[styles.label, { color: palette.eel, fontFamily: FONTS.bodyExtraBold }]}>
          Number of Questions
        </Text>
        <View style={styles.chipRow}>
          <Pressable
            onPress={() => {
              playClick();
              setIsCustomCount(false);
              setQuestionCount('max');
            }}
            style={[
              styles.chip,
              {
                backgroundColor:
                  !isCustomCount && questionCount === 'max'
                    ? palette.blueTint
                    : palette.polar,
                borderColor:
                  !isCustomCount && questionCount === 'max' ? palette.blue : palette.swan,
              },
            ]}
          >
            <Text
              style={{
                color:
                  !isCustomCount && questionCount === 'max'
                    ? palette.blueDark
                    : palette.wolf,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 12,
              }}
            >
              Max Possible
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              playClick();
              setDraftCustomCount(
                typeof questionCount === 'number' ? String(questionCount) : '25'
              );
              setShowCustomModal(true);
            }}
            style={[
              styles.chip,
              {
                backgroundColor:
                  isCustomCount || questionCount !== 'max'
                    ? palette.blueTint
                    : palette.polar,
                borderColor:
                  isCustomCount || questionCount !== 'max' ? palette.blue : palette.swan,
              },
            ]}
          >
            <Text
              style={{
                color:
                  isCustomCount || questionCount !== 'max'
                    ? palette.blueDark
                    : palette.wolf,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 12,
              }}
            >
              {typeof questionCount === 'number' ? `Custom (${questionCount})` : 'Custom'}
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.label, { color: palette.eel, fontFamily: FONTS.bodyExtraBold }]}>
          Term
        </Text>
        <Pressable
          onPress={() => {
            playClick();
            setShowTermModal(true);
          }}
          style={[
            styles.notesInput,
            {
              minHeight: 44,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: palette.polar,
              borderColor: palette.swan,
              marginBottom: 8,
            },
          ]}
        >
          <Text
            style={{
              color: palette.eel,
              fontFamily: FONTS.bodyBold,
              fontSize: 13,
            }}
          >
            {PROMPT_TERM_LABELS[term]}
          </Text>
          <ChevronDown size={16} color={palette.wolf} strokeWidth={2.5} />
        </Pressable>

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
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    backgroundColor: active ? palette.greenTint : palette.polar,
                    borderColor: active ? palette.green : palette.swan,
                  },
                ]}
              >
                <View
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 4,
                    borderWidth: 1.5,
                    borderColor: active ? palette.greenDark : palette.hare,
                    backgroundColor: active ? palette.green : palette.snow,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {active && <Check size={11} color="#FFFFFF" strokeWidth={3} />}
                </View>
                <Text
                  style={{
                    color: active ? palette.greenDark : palette.wolf,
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
          Question Mode
        </Text>
        <View style={styles.chipRow}>
          {ALL_MODES.map((m) => {
            const active = selectedModes.includes(m);
            return (
              <Pressable
                key={m}
                onPress={() => handleToggleMode(m)}
                style={[
                  styles.chip,
                  {
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    backgroundColor: active ? palette.blueTint : palette.polar,
                    borderColor: active ? palette.blue : palette.swan,
                  },
                ]}
              >
                <View
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 4,
                    borderWidth: 1.5,
                    borderColor: active ? palette.blueDark : palette.hare,
                    backgroundColor: active ? palette.blue : palette.snow,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {active && <Check size={11} color="#FFFFFF" strokeWidth={3} />}
                </View>
                <Text
                  style={{
                    color: active ? palette.blueDark : palette.wolf,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 11,
                  }}
                >
                  {PROMPT_QUESTION_MODE_LABELS[m]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: palette.eel, fontFamily: FONTS.bodyExtraBold }]}>
          Additional Topic or Notes (Optional if uploading PPT / Lecture Notes)
        </Text>
        <TextInput
          value={topicOrNotes}
          onChangeText={(next) => {
            setTopicOrNotes(next);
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
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Text
            style={{
              color: palette.eel,
              fontFamily: FONTS.display,
              fontSize: 18,
            }}
          >
            Master Prompt
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: palette.polar,
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 8,
            }}
          >
            <Lock size={11} color={palette.wolf} strokeWidth={2.5} />
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 10,
                textTransform: 'uppercase',
              }}
            >
              Read-only
            </Text>
          </View>
        </View>
        <Text
          style={{
            color: palette.wolf,
            fontFamily: FONTS.bodyMedium,
            fontSize: 12,
            marginBottom: 10,
          }}
        >
          Automatically updates from your choices above.
        </Text>

        <View style={{ marginBottom: 10 }}>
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
          />
        </View>

        <ScrollView
          nestedScrollEnabled
          style={[
            styles.promptBox,
            {
              backgroundColor: palette.polar,
              borderColor: palette.swan,
              maxHeight: 240,
            },
          ]}
        >
          <Text
            selectable
            style={{
              color: palette.eel,
              fontFamily: FONTS.bodyMedium,
              fontSize: 12,
              lineHeight: 18,
            }}
          >
            {promptText}
          </Text>
        </ScrollView>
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
        <Text
          style={{
            color: palette.wolf,
            fontFamily: FONTS.bodyMedium,
            fontSize: 12,
            marginBottom: 10,
          }}
        >
          Click any AI assistant below — it opens ready for your pasted prompt.
        </Text>
        <View style={styles.botGrid}>
          {chatbots.map((bot) => (
            <TactileButton
              key={bot.name}
              onPress={() => {
                playClick();
                void Linking.openURL(bot.url);
              }}
              style={{
                width: '48%',
                backgroundColor: bot.bg,
                borderColor: bot.border,
              }}
            >
              <View style={styles.botInner}>
                <Text
                  style={{
                    color: bot.text,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 12,
                    textTransform: 'uppercase',
                  }}
                >
                  {bot.name}
                </Text>
                <ExternalLink size={13} color={bot.text} />
              </View>
            </TactileButton>
          ))}
        </View>
      </View>

      {/* Custom Question Count Modal */}
      <Modal
        visible={showTermModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTermModal(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setShowTermModal(false)}>
          <Pressable
            style={[
              styles.modalCard,
              { backgroundColor: palette.snow, borderColor: palette.swan },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 19 }}>
                Select Term
              </Text>
              <Pressable onPress={() => setShowTermModal(false)}>
                <X size={20} color={palette.wolf} />
              </Pressable>
            </View>
            <View style={{ gap: 8 }}>
              {ALL_TERMS.map((t) => {
                const selected = term === t;
                return (
                  <Pressable
                    key={t}
                    onPress={() => {
                      playClick();
                      setTerm(t);
                      setShowTermModal(false);
                    }}
                    style={[
                      styles.chip,
                      {
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingVertical: 12,
                        backgroundColor: selected ? palette.blueTint : palette.polar,
                        borderColor: selected ? palette.blue : palette.swan,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: selected ? palette.blueDark : palette.eel,
                        fontFamily: FONTS.bodyExtraBold,
                        fontSize: 14,
                      }}
                    >
                      {PROMPT_TERM_LABELS[t]}
                    </Text>
                    {selected && <Check size={16} color={palette.blueDark} strokeWidth={3} />}
                  </Pressable>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={showCustomModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCustomModal(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setShowCustomModal(false)}>
          <Pressable
            style={[
              styles.modalCard,
              { backgroundColor: palette.snow, borderColor: palette.swan },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text
                style={{
                  color: palette.brandPrimary,
                  fontFamily: FONTS.display,
                  fontSize: 18,
                }}
              >
                Custom Questions (1–200)
              </Text>
              <Pressable onPress={() => setShowCustomModal(false)}>
                <X size={20} color={palette.wolf} />
              </Pressable>
            </View>

            <View style={styles.stepperRow}>
              <TactileButton
                onPress={() => {
                  playClick();
                  const cur = parseInt(draftCustomCount, 10) || 1;
                  setDraftCustomCount(String(Math.max(1, cur - 1)));
                }}
                icon={<Minus size={18} color={palette.eel} />}
                style={{ width: 48, paddingHorizontal: 0 }}
              />
              <TextInput
                value={draftCustomCount}
                onChangeText={setDraftCustomCount}
                keyboardType="number-pad"
                style={[
                  styles.countInput,
                  {
                    backgroundColor: palette.polar,
                    borderColor: palette.swan,
                    color: palette.eel,
                    fontFamily: FONTS.display,
                  },
                ]}
              />
              <TactileButton
                onPress={() => {
                  playClick();
                  const cur = parseInt(draftCustomCount, 10) || 0;
                  setDraftCustomCount(String(Math.min(200, cur + 1)));
                }}
                icon={<Plus size={18} color={palette.eel} />}
                style={{ width: 48, paddingHorizontal: 0 }}
              />
            </View>

            <View style={styles.btnRow}>
              <TactileButton
                label="Cancel"
                onPress={() => setShowCustomModal(false)}
                style={{ flex: 1 }}
              />
              <TactileButton
                label="Apply"
                variant="green"
                onPress={handleApplyCustom}
                style={{ flex: 1 }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
  botInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 44, 96, 0.55)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    borderWidth: 2,
    borderBottomWidth: 6,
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
  countInput: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 12,
    paddingVertical: 10,
    textAlign: 'center',
    fontSize: 20,
  },
});
