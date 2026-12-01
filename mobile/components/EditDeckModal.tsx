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
import { Plus, Trash2, X } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { playClick, playCorrect } from '@/lib/soundEffects';
import { saveDeck } from '@/lib/storage';
import type { Question, QuestionType, QuizDeck } from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';
import { TactileButton } from './TactileButton';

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
    deck.questions.map((q) => ({ ...q }))
  );
  const [saving, setSaving] = useState(false);

  const updateQuestion = (index: number, patch: Partial<Question>) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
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
    setQuestions((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'multiple_choice',
        question: '',
        answer: '',
        distractor_1: '',
        distractor_2: '',
        distractor_3: '',
        explanation: '',
        canConvertToMc: false,
      },
    ]);
  };

  const handleSave = async () => {
    const valid = questions.filter((q) => q.question.trim() && q.answer.trim());
    if (!title.trim() || valid.length === 0 || saving) return;
    setSaving(true);
    try {
      await saveDeck({
        ...deck,
        title: title.trim(),
        description: description.trim() || undefined,
        questions: valid,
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

              <View style={styles.qHeader}>
                <Text style={[styles.label, { color: palette.eel, marginTop: 6 }]}>
                  Questions ({questions.length})
                </Text>
                <Pressable onPress={handleAddQuestion} style={styles.addBtn}>
                  <Plus size={14} color={palette.blueDark} />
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

              {questions.map((q, idx) => (
                <View
                  key={q.id}
                  style={[
                    styles.qBox,
                    { backgroundColor: palette.polar, borderColor: palette.swan },
                  ]}
                >
                  <View style={styles.qTop}>
                    <View style={styles.typeRow}>
                      {(
                        [
                          'multiple_choice',
                          'identification',
                          'enumeration',
                          'true_false',
                          'modified_true_false',
                        ] as QuestionType[]
                      ).map(
                        (t) => (
                          <Pressable
                            key={t}
                            onPress={() => {
                              playClick();
                              if (t === 'true_false') {
                                updateQuestion(idx, {
                                  type: t,
                                  answer: q.answer === 'False' ? 'False' : 'True',
                                  distractor_1: '',
                                  distractor_2: '',
                                  distractor_3: '',
                                  canConvertToMc: false,
                                });
                              } else if (t === 'modified_true_false') {
                                updateQuestion(idx, {
                                  type: t,
                                  answer: q.answer || 'True',
                                  distractor_1: '',
                                  distractor_2: '',
                                  distractor_3: '',
                                  canConvertToMc: false,
                                });
                              } else {
                                updateQuestion(idx, { type: t });
                              }
                            }}
                            style={[
                              styles.typePill,
                              {
                                backgroundColor:
                                  q.type === t ? palette.blueTint : palette.snow,
                                borderColor: q.type === t ? palette.blue : palette.swan,
                              },
                            ]}
                          >
                            <Text
                              style={{
                                color: q.type === t ? palette.blueDark : palette.wolf,
                                fontFamily: FONTS.bodyExtraBold,
                                fontSize: 10,
                              }}
                            >
                              {t === 'multiple_choice'
                                ? 'MC'
                                : t === 'identification'
                                ? 'ID'
                                : t === 'enumeration'
                                ? 'ENUM'
                                : t === 'true_false'
                                ? 'TF'
                                : 'MTF'}
                            </Text>
                          </Pressable>
                        )
                      )}
                    </View>
                    {questions.length > 1 && (
                      <Pressable
                        onPress={() => {
                          playClick();
                          setQuestions((prev) => prev.filter((_, i) => i !== idx));
                        }}
                      >
                        <Trash2 size={16} color={palette.redDark} />
                      </Pressable>
                    )}
                  </View>

                  <TextInput
                    value={q.question}
                    onChangeText={(val) => updateQuestion(idx, { question: val })}
                    placeholder={`Question ${idx + 1}`}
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

                  {q.type === 'true_false' ? (
                    <View style={styles.typeRow}>
                      {(['True', 'False'] as const).map((tf) => {
                        const selected = q.answer === tf;
                        return (
                          <Pressable
                            key={tf}
                            onPress={() => {
                              playClick();
                              updateQuestion(idx, { answer: tf });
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
                  ) : (
                    <TextInput
                      value={q.answer}
                      onChangeText={(val) => updateQuestion(idx, { answer: val })}
                      placeholder="Correct answer (use | for multiple)"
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

                  {q.type !== 'enumeration' &&
                    q.type !== 'true_false' &&
                    q.type !== 'modified_true_false' && (
                    <View style={{ gap: 6 }}>
                      {(['distractor_1', 'distractor_2', 'distractor_3'] as const).map(
                        (key, dIdx) => (
                          <TextInput
                            key={key}
                            value={q[key]}
                            onChangeText={(val) => updateQuestion(idx, { [key]: val })}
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

                  <TextInput
                    value={q.explanation}
                    onChangeText={(val) => updateQuestion(idx, { explanation: val })}
                    placeholder="Explanation (optional)"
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
              ))}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TactileButton label="Cancel" onPress={onClose} style={{ flex: 1 }} />
            <TactileButton
              label="Save"
              variant="green"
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
    maxHeight: '88%',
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
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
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
  typeRow: { flexDirection: 'row', gap: 6 },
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
  footer: {
    flexDirection: 'row',
    gap: 10,
  },
});
