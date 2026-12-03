import React, { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File as ExpoFile } from 'expo-file-system';
import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  ClipboardPaste,
  FileJson,
  Play,
  Upload,
} from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { parseQuizInput } from '@/lib/shared/csvParser';
import { playClick, playCorrect } from '@/lib/soundEffects';
import { saveDeck } from '@/lib/storage';
import type { QuizDeck } from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';
import { TactileButton } from './TactileButton';

const EXAMPLE_JSON = JSON.stringify(
  {
    title: 'Sample Imported Quiz',
    description:
      'Covers cell organelles, photosynthesis, RGB colors, and science facts across all 5 question types.',
    questions: [
      {
        type: 'multiple_choice',
        question: 'Which organelle is known as the powerhouse of the cell?',
        answer: 'Mitochondria',
        distractor_1: 'Nucleus',
        distractor_2: 'Ribosome',
        distractor_3: 'Golgi Apparatus',
        explanation: "Mitochondria generate most of the cell's supply of ATP energy.",
      },
      {
        type: 'identification',
        question:
          '_____ is the process by which green plants convert sunlight into chemical energy.',
        answer: 'Photosynthesis',
        distractor_1: 'Respiration',
        distractor_2: 'Fermentation',
        distractor_3: 'Transpiration',
        explanation:
          'Photosynthesis uses light energy to synthesize glucose from carbon dioxide and water.',
      },
      {
        type: 'enumeration',
        question: 'List the three primary colors in the RGB additive color model.',
        answer: 'Red | Green | Blue',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: 'RGB stands for Red, Green, and Blue.',
      },
      {
        type: 'true_false',
        question: 'DNA stands for Deoxyribonucleic Acid.',
        answer: 'True',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: 'DNA is the molecule that carries genetic instructions in living organisms.',
      },
      {
        type: 'modified_true_false',
        question:
          'The __nucleus__ is the plant cell organelle that converts sunlight into glucose during photosynthesis.',
        answer: 'False | Chloroplast',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: 'Chloroplasts contain chlorophyll and carry out photosynthesis in plant cells.',
      },
    ],
  },
  null,
  2
);

export function CsvImporter({ onSaved }: { onSaved?: (deck: QuizDeck) => void }) {
  const router = useRouter();
  const { palette } = useTheme();

  const [tab, setTab] = useState<'upload' | 'paste'>('upload');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [rawInput, setRawInput] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const parseResult = useMemo(() => {
    if (!rawInput.trim()) return null;
    return parseQuizInput(rawInput);
  }, [rawInput]);

  const applyMetadata = (text: string, fallbackName?: string) => {
    const res = parseQuizInput(text);
    if (!title.trim()) {
      const autoTitle = res.title || fallbackName?.replace(/\.(json|csv)$/i, '');
      if (autoTitle) setTitle(autoTitle);
    }
    if (!description.trim() && res.description) {
      setDescription(res.description);
    }
  };

  const handlePickFile = async () => {
    playClick();
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/json', 'text/csv', 'text/comma-separated-values', '*/*'],
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      const file = new ExpoFile(asset.uri);
      const text = await file.text();
      setRawInput(text);
      setFileName(asset.name);
      applyMetadata(text, asset.name);
      setTab('paste');
    } catch {
      // Ignore canceled/unreadable picker errors
    }
  };

  const handleSave = async (andPlay: boolean) => {
    if (!parseResult || parseResult.validQuestions.length === 0 || saving) return;
    setSaving(true);
    try {
      const deck: QuizDeck = {
        id: `deck-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title:
          title.trim() ||
          parseResult.title ||
          fileName?.replace(/\.(json|csv)$/i, '') ||
          'Imported Study Deck',
        description: description.trim() || parseResult.description || undefined,
        questions: parseResult.validQuestions,
        createdAt: new Date().toISOString(),
      };
      await saveDeck(deck);
      playCorrect();
      onSaved?.(deck);
      if (andPlay) {
        router.push(`/quiz/${deck.id}`);
      } else {
        setRawInput('');
        setTitle('');
        setDescription('');
        setFileName(null);
        router.push('/library');
      }
    } finally {
      setSaving(false);
    }
  };

  const canSave = Boolean(parseResult && parseResult.validQuestions.length > 0);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.snow, borderColor: palette.swan },
      ]}
    >
      <Text
        style={[
          styles.heading,
          { color: palette.brandPrimary, fontFamily: FONTS.display },
        ]}
      >
        Import Quiz
      </Text>
      <Text
        style={{
          color: palette.wolf,
          fontFamily: FONTS.bodyMedium,
          fontSize: 12,
          marginBottom: 12,
        }}
      >
        Pick a .json or .csv file, or paste AI output directly.
      </Text>

      <Text style={[styles.label, { color: palette.eel, fontFamily: FONTS.bodyExtraBold }]}>
        Deck Title
      </Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="e.g., Biology - Cell Structure - Midterm"
        placeholderTextColor={palette.hare}
        style={[
          styles.input,
          {
            backgroundColor: palette.polar,
            borderColor: palette.swan,
            color: palette.eel,
            fontFamily: FONTS.bodyBold,
          },
        ]}
      />

      <Text style={[styles.label, { color: palette.eel, fontFamily: FONTS.bodyExtraBold }]}>
        Description (Optional)
      </Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="e.g., Covers cell organelles and respiration."
        placeholderTextColor={palette.hare}
        style={[
          styles.input,
          {
            backgroundColor: palette.polar,
            borderColor: palette.swan,
            color: palette.eel,
            fontFamily: FONTS.bodyMedium,
          },
        ]}
      />

      <View style={styles.tabRow}>
        <Pressable
          onPress={() => {
            playClick();
            setTab('upload');
          }}
          style={[
            styles.modeTab,
            {
              backgroundColor: tab === 'upload' ? palette.blueTint : palette.snow,
              borderColor: tab === 'upload' ? palette.blue : palette.swan,
            },
          ]}
        >
          <Upload size={15} color={tab === 'upload' ? palette.blueDark : palette.wolf} />
          <Text
            style={{
              color: tab === 'upload' ? palette.blueDark : palette.wolf,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 12,
              textTransform: 'uppercase',
            }}
          >
            Upload File
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            playClick();
            setTab('paste');
          }}
          style={[
            styles.modeTab,
            {
              backgroundColor: tab === 'paste' ? palette.blueTint : palette.snow,
              borderColor: tab === 'paste' ? palette.blue : palette.swan,
            },
          ]}
        >
          <ClipboardPaste size={15} color={tab === 'paste' ? palette.blueDark : palette.wolf} />
          <Text
            style={{
              color: tab === 'paste' ? palette.blueDark : palette.wolf,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 12,
              textTransform: 'uppercase',
            }}
          >
            Paste Raw
          </Text>
        </Pressable>
      </View>

      {tab === 'upload' ? (
        <Pressable
          onPress={() => void handlePickFile()}
          style={[
            styles.dropzone,
            { backgroundColor: palette.polar, borderColor: palette.hare },
          ]}
        >
          <Upload size={28} color={palette.brandPrimary} />
          <Text
            style={{
              color: palette.eel,
              fontFamily: FONTS.display,
              fontSize: 16,
              textAlign: 'center',
            }}
          >
            Drop your .json or .csv file here, or tap to browse
          </Text>
          <Text
            style={{
              color: palette.wolf,
              fontFamily: FONTS.bodyMedium,
              fontSize: 12,
              textAlign: 'center',
            }}
          >
            Automatically detects JSON or CSV format
          </Text>
        </Pressable>
      ) : (
        <View style={{ gap: 8 }}>
          <View style={styles.pasteHeader}>
            <Text style={[styles.label, { color: palette.eel, marginBottom: 0 }]}>
              Raw JSON / CSV {fileName ? `(${fileName})` : ''}
            </Text>
            <Pressable
              onPress={() => {
                playClick();
                setRawInput(EXAMPLE_JSON);
                applyMetadata(EXAMPLE_JSON);
              }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
            >
              <FileJson size={13} color={palette.blue} strokeWidth={2.5} />
              <Text
                style={{
                  color: palette.blue,
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 11,
                }}
              >
                LOAD EXAMPLE JSON
              </Text>
            </Pressable>
          </View>
          <TextInput
            value={rawInput}
            onChangeText={(next) => {
              setRawInput(next);
              if (next.trim().startsWith('{')) applyMetadata(next);
            }}
            placeholder='{ "title": "...", "questions": [...] }'
            placeholderTextColor={palette.hare}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            style={[
              styles.textarea,
              {
                backgroundColor: palette.polar,
                borderColor: palette.swan,
                color: palette.eel,
              },
            ]}
          />
        </View>
      )}

      {parseResult && (
        <View
          style={[
            styles.previewBox,
            { backgroundColor: palette.polar, borderColor: palette.swan },
          ]}
        >
          <View style={styles.previewHeader}>
            {canSave ? (
              <CheckCircle2 size={18} color={palette.greenDark} />
            ) : (
              <AlertTriangle size={18} color={palette.redDark} />
            )}
            <Text
              style={{
                color: palette.eel,
                fontFamily: FONTS.display,
                fontSize: 15,
                flex: 1,
              }}
            >
              {parseResult.validQuestions.length} Valid Question
              {parseResult.validQuestions.length === 1 ? '' : 's'} Found
            </Text>
            {parseResult.format && (
              <View style={[styles.formatBadge, { backgroundColor: palette.swan }]}>
                <Text
                  style={{
                    color: palette.eel,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 10,
                    textTransform: 'uppercase',
                  }}
                >
                  {parseResult.format}
                </Text>
              </View>
            )}
          </View>

          {parseResult.validQuestions.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              <View style={[styles.formatBadge, { backgroundColor: palette.blueTint }]}>
                <Text style={{ color: palette.blueDark, fontFamily: FONTS.bodyExtraBold, fontSize: 10 }}>
                  {parseResult.validQuestions.filter((q) => q.type === 'multiple_choice').length} MC
                </Text>
              </View>
              <View style={[styles.formatBadge, { backgroundColor: palette.yellowTint }]}>
                <Text style={{ color: palette.yellowDark, fontFamily: FONTS.bodyExtraBold, fontSize: 10 }}>
                  {parseResult.validQuestions.filter((q) => q.type === 'identification').length} ID
                </Text>
              </View>
              <View style={[styles.formatBadge, { backgroundColor: palette.purpleTint }]}>
                <Text style={{ color: palette.purpleDark, fontFamily: FONTS.bodyExtraBold, fontSize: 10 }}>
                  {parseResult.validQuestions.filter((q) => q.type === 'enumeration').length} Enum
                </Text>
              </View>
              <View style={[styles.formatBadge, { backgroundColor: palette.greenTint }]}>
                <Text style={{ color: palette.greenDark, fontFamily: FONTS.bodyExtraBold, fontSize: 10 }}>
                  {parseResult.validQuestions.filter((q) => q.type === 'true_false').length} T/F
                </Text>
              </View>
              <View style={[styles.formatBadge, { backgroundColor: palette.redTint }]}>
                <Text style={{ color: palette.redDark, fontFamily: FONTS.bodyExtraBold, fontSize: 10 }}>
                  {parseResult.validQuestions.filter((q) => q.type === 'modified_true_false').length} Mod T/F
                </Text>
              </View>
            </View>
          )}

          {parseResult.errors.length > 0 && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'flex-start',
                gap: 10,
                backgroundColor: palette.redTint,
                borderColor: palette.red,
                borderWidth: 1.5,
                borderRadius: 12,
                padding: 10,
              }}
            >
              <Image
                source={require('../assets/images/penguin-confused.png')}
                style={{ width: 38, height: 38 }}
                resizeMode="contain"
              />
              <View style={{ flex: 1, gap: 2 }}>
                {parseResult.errors.slice(0, 5).map((err, i) => (
                  <Text key={i} style={{ color: palette.redDark, fontSize: 12, fontFamily: FONTS.bodyBold }}>
                    • {err}
                  </Text>
                ))}
              </View>
            </View>
          )}

          {parseResult.warnings.length > 0 && (
            <View
              style={{
                backgroundColor: palette.yellowTint,
                borderColor: palette.yellow,
                borderWidth: 1.5,
                borderRadius: 12,
                padding: 10,
                gap: 2,
              }}
            >
              {parseResult.warnings.slice(0, 3).map((w, i) => (
                <Text key={i} style={{ color: palette.yellowDark, fontSize: 12, fontFamily: FONTS.bodyBold }}>
                  • {w}
                </Text>
              ))}
            </View>
          )}
        </View>
      )}

      <View style={styles.footer}>
        <TactileButton
          label="Save to Library"
          icon={
            <BookmarkPlus
              size={15}
              color={canSave ? palette.eel : palette.hare}
              strokeWidth={2.5}
            />
          }
          disabled={!canSave}
          loading={saving}
          onPress={() => void handleSave(false)}
          style={{ flex: 1 }}
        />
        <TactileButton
          label="Save & Play"
          variant="accent"
          icon={
            <Play
              size={15}
              color={canSave ? '#FFFFFF' : palette.hare}
              fill={canSave ? '#FFFFFF' : 'transparent'}
              strokeWidth={2.5}
            />
          }
          disabled={!canSave}
          loading={saving}
          onPress={() => void handleSave(true)}
          style={{ flex: 1 }}
        />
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
  heading: { fontSize: 20 },
  label: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  tabRow: { flexDirection: 'row', gap: 8, marginTop: 14, marginBottom: 12 },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 42,
    borderWidth: 2,
    borderRadius: 12,
  },
  dropzone: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 6,
  },
  pasteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textarea: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
    minHeight: 130,
    fontSize: 12,
  },
  previewBox: {
    borderWidth: 2,
    borderRadius: 14,
    padding: 12,
    marginTop: 12,
    gap: 4,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  formatBadge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
});
