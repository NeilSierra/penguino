import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BookmarkPlus, PenLine, Play, RotateCcw } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { playClick, playCorrect } from '@/lib/soundEffects';
import { saveDeck } from '@/lib/storage';
import type { Question, QuizDeck } from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';
import {
  createBlankQuestion,
  isQuestionValid,
  MobileQuestionListEditor,
} from './EditDeckModal';
import { TactileButton } from './TactileButton';

interface QuizMakerProps {
  onSaved?: (deck: QuizDeck) => void;
}

export function QuizMaker({ onSaved }: QuizMakerProps) {
  const router = useRouter();
  const { palette } = useTheme();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState<Question[]>(() => [createBlankQuestion()]);
  const [saving, setSaving] = useState(false);

  const validQuestions = questions.filter(isQuestionValid);
  const canSave = Boolean(title.trim() && validQuestions.length > 0 && !saving);
  const hasDraft = Boolean(
    title.trim() ||
      description.trim() ||
      questions.length > 1 ||
      questions[0]?.question.trim() ||
      questions[0]?.answer.trim()
  );

  const handleReset = () => {
    playClick();
    setTitle('');
    setDescription('');
    setQuestions([createBlankQuestion()]);
  };

  const handleSave = async (andPlay: boolean) => {
    if (!title.trim() || validQuestions.length === 0 || saving) return;
    setSaving(true);
    try {
      const deck: QuizDeck = {
        id: `deck-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: title.trim(),
        description: description.trim() || undefined,
        questions: validQuestions,
        createdAt: new Date().toISOString(),
      };
      await saveDeck(deck);
      playCorrect();
      onSaved?.(deck);
      if (andPlay) {
        router.push(`/quiz/${deck.id}`);
      } else {
        setTitle('');
        setDescription('');
        setQuestions([createBlankQuestion()]);
        router.push('/library');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.snow, borderColor: palette.swan },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
          <View style={[styles.iconBadge, { backgroundColor: palette.greenTint }]}>
            <PenLine size={20} color={palette.greenDark} strokeWidth={2.5} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.heading,
                { color: palette.brandPrimary, fontFamily: FONTS.display },
              ]}
            >
              Quiz Maker
            </Text>
            <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyMedium, fontSize: 12 }}>
              Build a custom deck question by question.
            </Text>
          </View>
        </View>

        {hasDraft && (
          <Pressable
            onPress={handleReset}
            style={[
              styles.resetBtn,
              { backgroundColor: palette.polar, borderColor: palette.swan },
            ]}
          >
            <RotateCcw size={13} color={palette.wolf} strokeWidth={2.5} />
            <Text
              style={{
                color: palette.wolf,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 11,
              }}
            >
              RESET
            </Text>
          </Pressable>
        )}
      </View>

      <Text style={[styles.label, { color: palette.eel }]}>Quiz Title</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="e.g., Biology 101 - Cell Structure"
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

      <Text style={[styles.label, { color: palette.eel }]}>
        Description (Optional)
      </Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Short summary of topics covered"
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

      <View style={{ marginTop: 8 }}>
        <MobileQuestionListEditor questions={questions} onChange={setQuestions} />
      </View>

      {!canSave ? (
        <Text style={{ color: palette.yellowDark, fontFamily: FONTS.bodyBold, fontSize: 12 }}>
          {!title.trim()
            ? 'Enter a quiz title to save.'
            : 'Complete at least 1 question (prompt & answer) to save.'}
        </Text>
      ) : (
        <Text style={{ color: palette.greenDark, fontFamily: FONTS.bodyBold, fontSize: 12 }}>
          {validQuestions.length} {validQuestions.length === 1 ? 'question' : 'questions'} ready
        </Text>
      )}

      <View style={styles.footer}>
        <TactileButton
          label="Save"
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
          variant="green"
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
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    fontSize: 20,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  label: {
    fontSize: 11,
    fontFamily: FONTS.bodyExtraBold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 4,
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
});
