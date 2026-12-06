import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  X,
} from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { playClick, playCorrect } from '@/lib/soundEffects';
import { saveDeck } from '@/lib/storage';
import type { Question, QuestionType, QuizDeck } from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';
import { TactileButton } from './TactileButton';

export function createBlankQuestion(): Question {
  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'multiple_choice',
    question: '',
    answer: '',
    distractor_1: '',
    distractor_2: '',
    distractor_3: '',
    explanation: '',
    canConvertToMc: false,
  };
}

export function isQuestionValid(q: Question): boolean {
  if (!q.question.trim()) return false;
  if (q.type === 'enumeration') {
    return q.answer.split('|').some((s) => s.trim().length > 0);
  }
  if (q.type === 'modified_true_false') {
    const [verdict, replacement] = q.answer.split('|').map((s) => s.trim());
    if (verdict?.toLowerCase() === 'false') {
      return Boolean(replacement);
    }
    return Boolean(verdict);
  }
  return Boolean(q.answer.trim());
}

const QUESTION_TYPES: { value: QuestionType; short: string; label: string; hint: string }[] = [
  {
    value: 'multiple_choice',
    short: 'MC',
    label: 'Multiple Choice',
    hint: '1 correct answer + 3 wrong choices',
  },
  {
    value: 'identification',
    short: 'ID',
    label: 'Identification',
    hint: 'Short recall answer (wrong choices enable MC mode)',
  },
  {
    value: 'enumeration',
    short: 'ENUM',
    label: 'Enumeration',
    hint: 'List multiple required items below',
  },
  {
    value: 'true_false',
    short: 'TF',
    label: 'True / False',
    hint: 'Declarative statement answered True or False',
  },
  {
    value: 'modified_true_false',
    short: 'MTF',
    label: 'Modified T/F',
    hint: 'Wrap the underlined phrase in __double underscores__',
  },
];

interface MobileQuestionListEditorProps {
  questions: Question[];
  onChange: (questions: Question[]) => void;
}

export function MobileQuestionListEditor({
  questions,
  onChange,
}: MobileQuestionListEditorProps) {
  const { palette, resolvedTheme } = useTheme();
  const [activeIndex, setActiveIndex] = useState(0);

  const safeIndex = Math.min(activeIndex, Math.max(0, questions.length - 1));
  const activeQuestion = questions[safeIndex];
  const validCount = questions.filter(isQuestionValid).length;

  const updateQuestion = (index: number, patch: Partial<Question>) => {
    onChange(
      questions.map((q, i) => {
        if (i !== index) return q;
        const next = { ...q, ...patch };
        next.canConvertToMc = Boolean(
          next.distractor_1.trim() && next.distractor_2.trim() && next.distractor_3.trim()
        );
        return next;
      })
    );
  };

  const handleAddQuestion = () => {
    playClick();
    const next = [...questions, createBlankQuestion()];
    onChange(next);
    setActiveIndex(next.length - 1);
  };

  const handleDeleteQuestion = (index: number) => {
    if (questions.length <= 1) return;
    playClick();
    const next = questions.filter((_, i) => i !== index);
    onChange(next);
    setActiveIndex((prev) => Math.max(0, Math.min(prev, next.length - 1)));
  };

  const handleTypeChange = (type: QuestionType) => {
    if (!activeQuestion) return;
    playClick();
    if (type === 'true_false') {
      updateQuestion(safeIndex, {
        type,
        answer: activeQuestion.answer === 'False' ? 'False' : 'True',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
      });
    } else if (type === 'modified_true_false') {
      const currentVerdict = activeQuestion.answer.split('|')[0]?.trim();
      updateQuestion(safeIndex, {
        type,
        answer: currentVerdict?.toLowerCase() === 'false' ? activeQuestion.answer : 'True',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
      });
    } else if (type === 'enumeration') {
      const existing = activeQuestion.answer
        ? activeQuestion.answer.split('|').map((s) => s.trim()).filter(Boolean)
        : [];
      const seeded = existing.length >= 2 ? existing : existing.length === 1 ? [existing[0], ''] : ['', ''];
      updateQuestion(safeIndex, {
        type,
        answer: seeded.join(' | '),
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
      });
    } else {
      updateQuestion(safeIndex, { type });
    }
  };

  if (!activeQuestion) return null;

  const activeTypeMeta = QUESTION_TYPES.find((o) => o.value === activeQuestion.type);
  const enumItems =
    activeQuestion.type === 'enumeration'
      ? activeQuestion.answer
        ? activeQuestion.answer.split('|').map((s) => s.trimStart())
        : ['', '']
      : [];
  const mtfParts = activeQuestion.answer.split('|');
  const mtfVerdict = mtfParts[0]?.trim().toLowerCase() === 'false' ? 'False' : 'True';
  const mtfReplacement = (mtfParts[1] ?? '').trimStart();

  const answerPlaceholder =
    activeQuestion.type === 'identification'
      ? 'Correct answer (use | for aliases)'
      : 'Correct answer';

  return (
    <View style={{ gap: 10 }}>
      <View style={styles.qHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={[styles.label, { color: palette.eel }]}>
            Questions ({questions.length})
          </Text>
          <View
            style={[
              styles.readyBadge,
              {
                backgroundColor:
                  validCount === questions.length ? palette.greenTint : palette.yellowTint,
              },
            ]}
          >
            <Text
              style={{
                color:
                  validCount === questions.length ? palette.greenDark : palette.yellowDark,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 10,
              }}
            >
              {validCount}/{questions.length} READY
            </Text>
          </View>
        </View>
        <Pressable onPress={handleAddQuestion} style={styles.addBtn}>
          <Plus size={14} color={palette.blueDark} strokeWidth={2.5} />
          <Text
            style={{
              color: palette.blueDark,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 11,
            }}
          >
            ADD QUESTION
          </Text>
        </Pressable>
      </View>

      {/* Numbered Jump Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pillStrip}
      >
        {questions.map((q, idx) => {
          const isActive = idx === safeIndex;
          const valid = isQuestionValid(q);
          return (
            <Pressable
              key={q.id}
              onPress={() => {
                playClick();
                setActiveIndex(idx);
              }}
              style={[
                styles.jumpPill,
                {
                  backgroundColor: isActive
                    ? palette.blue
                    : valid
                    ? palette.greenTint
                    : palette.yellowTint,
                  borderColor: isActive
                    ? palette.blueDark
                    : valid
                    ? palette.green
                    : palette.yellow,
                },
              ]}
            >
              <Text
                style={{
                  color: isActive
                    ? '#FFFFFF'
                    : valid
                    ? palette.greenDark
                    : palette.yellowDark,
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 12,
                }}
              >
                {idx + 1}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          onPress={handleAddQuestion}
          style={[
            styles.jumpPill,
            {
              backgroundColor: palette.blueTint,
              borderColor: palette.blue,
              borderStyle: 'dashed',
            },
          ]}
        >
          <Plus size={14} color={palette.blueDark} strokeWidth={2.5} />
        </Pressable>
      </ScrollView>

      {/* Active Question Card */}
      <View
        style={[
          styles.qBox,
          { backgroundColor: palette.polar, borderColor: palette.swan },
        ]}
      >
        <View style={styles.qTop}>
          <View style={styles.typeRow}>
            {QUESTION_TYPES.map((t) => {
              const selected = activeQuestion.type === t.value;
              return (
                <Pressable
                  key={t.value}
                  onPress={() => handleTypeChange(t.value)}
                  style={[
                    styles.typePill,
                    {
                      backgroundColor: selected ? palette.blueTint : palette.snow,
                      borderColor: selected ? palette.blue : palette.swan,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: selected ? palette.blueDark : palette.wolf,
                      fontFamily: FONTS.bodyExtraBold,
                      fontSize: 10,
                    }}
                  >
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {questions.length > 1 && (
            <Pressable
              onPress={() => handleDeleteQuestion(safeIndex)}
              hitSlop={8}
            >
              <Trash2 size={16} color={palette.redDark} />
            </Pressable>
          )}
        </View>
        {activeTypeMeta && (
          <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyMedium, fontSize: 11 }}>
            {activeTypeMeta.hint}
          </Text>
        )}

        <Text style={[styles.label, { color: palette.wolf }]}>
          Question {safeIndex + 1}
        </Text>
        <TextInput
          value={activeQuestion.question}
          onChangeText={(val) => updateQuestion(safeIndex, { question: val })}
          placeholder={`Enter question ${safeIndex + 1}...`}
          placeholderTextColor={palette.hare}
          multiline
          style={[
            styles.smallInput,
            {
              backgroundColor: palette.snow,
              borderColor: palette.swan,
              color: palette.eel,
            },
          ]}
        />

        {activeQuestion.type === 'modified_true_false' && (
          <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyMedium, fontSize: 11 }}>
            Tip: Wrap the underlined phrase in __double underscores__.
          </Text>
        )}

        <Text style={[styles.label, { color: palette.wolf }]}>
          {activeQuestion.type === 'enumeration'
            ? `Answer Items (${enumItems.length})`
            : 'Answer'}
        </Text>
        {activeQuestion.type === 'true_false' ? (
          <View style={styles.typeRow}>
            {(['True', 'False'] as const).map((tf) => {
              const selected = activeQuestion.answer === tf;
              return (
                <Pressable
                  key={tf}
                  onPress={() => {
                    playClick();
                    updateQuestion(safeIndex, { answer: tf });
                  }}
                  style={[
                    styles.typePill,
                    {
                      flex: 1,
                      alignItems: 'center',
                      paddingVertical: 8,
                      backgroundColor: selected ? palette.greenTint : palette.snow,
                      borderColor: selected ? palette.green : palette.swan,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: selected ? palette.greenDark : palette.wolf,
                      fontFamily: FONTS.bodyExtraBold,
                      fontSize: 12,
                    }}
                  >
                    {tf}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : activeQuestion.type === 'modified_true_false' ? (
          <View style={{ gap: 8 }}>
            <View style={styles.typeRow}>
              {(['True', 'False'] as const).map((tf) => {
                const selected = mtfVerdict === tf;
                return (
                  <Pressable
                    key={tf}
                    onPress={() => {
                      playClick();
                      updateQuestion(safeIndex, {
                        answer: tf === 'True' ? 'True' : `False | ${mtfReplacement}`,
                      });
                    }}
                    style={[
                      styles.typePill,
                      {
                        flex: 1,
                        alignItems: 'center',
                        paddingVertical: 8,
                        backgroundColor: selected ? palette.greenTint : palette.snow,
                        borderColor: selected ? palette.green : palette.swan,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: selected ? palette.greenDark : palette.wolf,
                        fontFamily: FONTS.bodyExtraBold,
                        fontSize: 12,
                      }}
                    >
                      {tf}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {mtfVerdict === 'False' && (
              <View style={{ gap: 4 }}>
                <Text style={[styles.label, { color: palette.wolf }]}>
                  Correct Replacement Term
                </Text>
                <TextInput
                  value={mtfReplacement}
                  onChangeText={(val) =>
                    updateQuestion(safeIndex, { answer: `False | ${val}` })
                  }
                  placeholder="Correct replacement term (e.g. Mitochondria)"
                  placeholderTextColor={palette.hare}
                  style={[
                    styles.smallInput,
                    {
                      backgroundColor: palette.snow,
                      borderColor: palette.swan,
                      color: palette.eel,
                    },
                  ]}
                />
              </View>
            )}
          </View>
        ) : activeQuestion.type === 'enumeration' ? (
          <View style={{ gap: 8 }}>
            {enumItems.map((item, idx) => (
              <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 8,
                    backgroundColor: palette.blueTint,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text
                    style={{
                      color: palette.blueDark,
                      fontFamily: FONTS.bodyExtraBold,
                      fontSize: 11,
                    }}
                  >
                    {idx + 1}
                  </Text>
                </View>
                <TextInput
                  value={item}
                  onChangeText={(val) => {
                    const next = [...enumItems];
                    next[idx] = val;
                    updateQuestion(safeIndex, { answer: next.join(' | ') });
                  }}
                  placeholder={`Item ${idx + 1}`}
                  placeholderTextColor={palette.hare}
                  style={[
                    styles.smallInput,
                    {
                      flex: 1,
                      backgroundColor: palette.snow,
                      borderColor: palette.swan,
                      color: palette.eel,
                    },
                  ]}
                />
                {enumItems.length > 1 && (
                  <Pressable
                    onPress={() => {
                      playClick();
                      const next = enumItems.filter((_, i) => i !== idx);
                      updateQuestion(safeIndex, { answer: next.join(' | ') });
                    }}
                    hitSlop={6}
                    style={{ padding: 6 }}
                  >
                    <X size={16} color={palette.redDark} />
                  </Pressable>
                )}
              </View>
            ))}
            <Pressable
              onPress={() => {
                playClick();
                updateQuestion(safeIndex, { answer: [...enumItems, ''].join(' | ') });
              }}
              style={[
                styles.addBtn,
                {
                  alignSelf: 'flex-start',
                  borderStyle: 'dashed',
                },
              ]}
            >
              <Plus size={14} color={palette.blueDark} strokeWidth={2.5} />
              <Text
                style={{
                  color: palette.blueDark,
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 11,
                }}
              >
                ADD ITEM
              </Text>
            </Pressable>
          </View>
        ) : (
          <TextInput
            value={activeQuestion.answer}
            onChangeText={(val) => updateQuestion(safeIndex, { answer: val })}
            placeholder={answerPlaceholder}
            placeholderTextColor={palette.hare}
            style={[
              styles.smallInput,
              {
                backgroundColor: palette.snow,
                borderColor: palette.swan,
                color: palette.eel,
              },
            ]}
          />
        )}

        {(activeQuestion.type === 'multiple_choice' ||
          activeQuestion.type === 'identification') && (
          <View style={{ gap: 6 }}>
            <Text style={[styles.label, { color: palette.wolf }]}>
              Wrong Choices{' '}
              {activeQuestion.type === 'identification'
                ? '(Optional, enables MC mode)'
                : ''}
            </Text>
            {(['distractor_1', 'distractor_2', 'distractor_3'] as const).map(
              (key, dIdx) => (
                <TextInput
                  key={key}
                  value={activeQuestion[key]}
                  onChangeText={(val) => updateQuestion(safeIndex, { [key]: val })}
                  placeholder={`Wrong choice ${dIdx + 1}`}
                  placeholderTextColor={palette.hare}
                  style={[
                    styles.smallInput,
                    {
                      backgroundColor: palette.snow,
                      borderColor: palette.swan,
                      color: palette.eel,
                    },
                  ]}
                />
              )
            )}
          </View>
        )}

        <Text style={[styles.label, { color: palette.wolf }]}>
          Explanation (Optional)
        </Text>
        <TextInput
          value={activeQuestion.explanation}
          onChangeText={(val) => updateQuestion(safeIndex, { explanation: val })}
          placeholder="Why is this the answer?"
          placeholderTextColor={palette.hare}
          style={[
            styles.smallInput,
            {
              backgroundColor: palette.snow,
              borderColor: palette.swan,
              color: palette.eel,
            },
          ]}
        />
      </View>

      {/* Prev / Next Navigation */}
      <View style={styles.navRow}>
        <Pressable
          disabled={safeIndex === 0}
          onPress={() => {
            playClick();
            setActiveIndex((i) => Math.max(0, i - 1));
          }}
          style={[
            styles.navBtn,
            {
              backgroundColor: palette.snow,
              borderColor: palette.swan,
              opacity: safeIndex === 0 ? 0.4 : 1,
            },
          ]}
        >
          <ChevronLeft size={16} color={palette.eel} strokeWidth={2.5} />
          <Text
            style={{
              color: resolvedTheme === 'dark' ? '#F1F5F9' : palette.eel,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 12,
            }}
          >
            PREV
          </Text>
        </Pressable>

        <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 12 }}>
          {safeIndex + 1} / {questions.length}
        </Text>

        <Pressable
          disabled={safeIndex >= questions.length - 1}
          onPress={() => {
            playClick();
            setActiveIndex((i) => Math.min(questions.length - 1, i + 1));
          }}
          style={[
            styles.navBtn,
            {
              backgroundColor: palette.snow,
              borderColor: palette.swan,
              opacity: safeIndex >= questions.length - 1 ? 0.4 : 1,
            },
          ]}
        >
          <Text
            style={{
              color: resolvedTheme === 'dark' ? '#F1F5F9' : palette.eel,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 12,
            }}
          >
            NEXT
          </Text>
          <ChevronRight size={16} color={palette.eel} strokeWidth={2.5} />
        </Pressable>
      </View>
    </View>
  );
}

interface EditDeckModalProps {
  deck: QuizDeck;
  onClose: () => void;
  onSaved: () => void;
}

export function EditDeckModal({ deck, onClose, onSaved }: EditDeckModalProps) {
  const { palette } = useTheme();
  const [title, setTitle] = useState(deck.title);
  const [description, setDescription] = useState(deck.description ?? '');
  const [questions, setQuestions] = useState<Question[]>(() =>
    deck.questions.length > 0 ? deck.questions.map((q) => ({ ...q })) : [createBlankQuestion()]
  );
  const [saving, setSaving] = useState(false);

  const valid = questions.filter(isQuestionValid);
  const canSave = Boolean(title.trim() && valid.length > 0 && !saving);

  const handleSave = async () => {
    if (!title.trim() || valid.length === 0 || saving) return;
    setSaving(true);
    try {
      await saveDeck({
        ...deck,
        title: title.trim(),
        description: description.trim() || undefined,
        questions: valid,
        updatedAt: new Date().toISOString(),
      });
      playCorrect();
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.card,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.header}>
            <Text
              style={{
                color: palette.brandPrimary,
                fontFamily: FONTS.display,
                fontSize: 20,
              }}
            >
              Edit Deck
            </Text>
            <Pressable
              onPress={() => {
                playClick();
                onClose();
              }}
            >
              <X size={20} color={palette.wolf} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={{ gap: 10 }}>
              <Text style={[styles.label, { color: palette.eel }]}>Title</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Deck title"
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
                placeholder="Short description"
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

              <MobileQuestionListEditor questions={questions} onChange={setQuestions} />
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TactileButton
              label="Cancel"
              icon={<X size={15} color={palette.eel} strokeWidth={2.5} />}
              onPress={() => {
                playClick();
                onClose();
              }}
              style={{ flex: 1 }}
            />
            <TactileButton
              label="Save"
              variant="green"
              icon={<Check size={15} color="#FFFFFF" strokeWidth={2.5} />}
              disabled={!canSave}
              loading={saving}
              onPress={() => void handleSave()}
              style={{ flex: 1 }}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 44, 96, 0.55)',
    justifyContent: 'center',
    padding: 14,
  },
  card: {
    borderRadius: 20,
    borderWidth: 2,
    borderBottomWidth: 6,
    padding: 16,
    maxHeight: '90%',
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 11,
    fontFamily: FONTS.bodyExtraBold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
  qHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  readyBadge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pillStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 2,
  },
  jumpPill: {
    minWidth: 32,
    height: 32,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  qBox: {
    borderWidth: 2,
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  qTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  typePill: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  smallInput: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 13,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
  },
});
