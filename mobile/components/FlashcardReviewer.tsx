import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  RotateCw,
  Shuffle,
  X,
} from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import type { Question, QuizDeck } from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';
import { TactileButton } from './TactileButton';

interface FlashcardReviewerProps {
  deck: QuizDeck;
  onExit: () => void;
  onStartQuiz: () => void;
}

function shuffleList<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function FlashcardReviewer({
  deck,
  onExit,
  onStartQuiz,
}: FlashcardReviewerProps) {
  const { palette, resolvedTheme } = useTheme();
  const [cards, setCards] = useState<Question[]>(deck.questions);
  const [shuffled, setShuffled] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const current = cards[index];
  const progressPercent =
    cards.length > 0 ? Math.round(((index + 1) / cards.length) * 100) : 0;

  const typeLabel =
    current?.type === 'multiple_choice'
      ? 'Multiple Choice'
      : current?.type === 'true_false'
      ? 'True / False'
      : current?.type === 'modified_true_false'
      ? 'Modified True / False'
      : current?.type === 'identification'
      ? 'Identification'
      : 'Enumeration';

  const answerItems = current
    ? current.answer
        .split('|')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const enumItems = current?.type === 'enumeration' ? answerItems : [];

  const renderQuestionFront = (text: string) => {
    if (current?.type !== 'modified_true_false') return text;
    return text.split(/(__[^_]+__)/g).map((part, idx) =>
      part.startsWith('__') && part.endsWith('__') ? (
        <Text
          key={idx}
          style={{
            textDecorationLine: 'underline',
            color: resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6',
          }}
        >
          {part.slice(2, -2)}
        </Text>
      ) : (
        part
      )
    );
  };

  const formatBackAnswer = () => {
    if (!current) return '';
    if (current.type === 'true_false') {
      return answerItems[0]?.toLowerCase() === 'false' ? 'False' : 'True';
    }
    if (current.type === 'modified_true_false') {
      const isFalse = answerItems[0]?.toLowerCase() === 'false';
      const replacement = answerItems[1];
      if (!isFalse) return 'True';
      return replacement ? `False — Correction: ${replacement}` : 'False';
    }
    return answerItems.join(' / ');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.snow }}>
      <View style={styles.container}>
        {/* Top Bar with Blue Progress Bar */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => {
              playClick();
              onExit();
            }}
            style={styles.iconBtn}
          >
            <X size={22} color={palette.wolf} strokeWidth={2.5} />
          </Pressable>

          <View style={[styles.progressTrack, { backgroundColor: palette.swan }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progressPercent}%`,
                  backgroundColor: palette.blue,
                },
              ]}
            />
          </View>

          <Pressable
            onPress={() => {
              playClick();
              if (shuffled) {
                setCards(deck.questions);
                setShuffled(false);
              } else {
                setCards(shuffleList(deck.questions));
                setShuffled(true);
              }
              setIndex(0);
              setFlipped(false);
            }}
            style={[
              styles.shuffleBtn,
              {
                backgroundColor: shuffled ? palette.blueTint : palette.snow,
                borderColor: shuffled ? palette.blue : palette.swan,
              },
            ]}
          >
            <Shuffle
              size={16}
              color={
                shuffled
                  ? resolvedTheme === 'dark'
                    ? '#84D8FF'
                    : '#1899D6'
                  : palette.wolf
              }
              strokeWidth={2.5}
            />
          </Pressable>
        </View>

        {/* Deck Title + Card X of Y Subheader */}
        <View style={styles.subHeader}>
          <Text
            numberOfLines={1}
            style={{
              color: palette.brandPrimary,
              fontFamily: FONTS.display,
              fontSize: 16,
              flex: 1,
            }}
          >
            {deck.title}
          </Text>
          <Text
            style={{
              color: palette.wolf,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 12,
              textTransform: 'uppercase',
            }}
          >
            Card {index + 1} of {cards.length}
          </Text>
        </View>

        {/* Flashcard */}
        {current && (
          <Pressable
            onPress={() => {
              playClick();
              setFlipped((f) => !f);
            }}
            style={[
              styles.flashcard,
              {
                backgroundColor: flipped ? palette.blueTint : palette.snow,
                borderColor: flipped ? palette.blue : palette.swan,
              },
            ]}
          >
            <View
              style={[
                styles.typeBadge,
                {
                  backgroundColor: flipped ? palette.snow : palette.brandPrimaryTint,
                },
              ]}
            >
              <Text
                style={{
                  color: flipped
                    ? resolvedTheme === 'dark'
                      ? '#84D8FF'
                      : '#1899D6'
                    : palette.brandPrimary,
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                }}
              >
                {flipped ? 'Answer' : typeLabel}
              </Text>
            </View>

            <ScrollView
              style={{ width: '100%', flex: 1 }}
              contentContainerStyle={styles.cardBodyScroll}
              showsVerticalScrollIndicator={false}
            >
              {flipped && enumItems.length > 0 ? (
                <View style={styles.enumList}>
                  {enumItems.map((item, idx) => (
                    <View
                      key={`${item}-${idx}`}
                      style={[
                        styles.enumRow,
                        { backgroundColor: palette.snow, borderColor: palette.swan },
                      ]}
                    >
                      <View style={[styles.enumNum, { backgroundColor: palette.blue }]}>
                        <Text
                          style={{
                            color: '#FFFFFF',
                            fontFamily: FONTS.bodyExtraBold,
                            fontSize: 11,
                          }}
                        >
                          {idx + 1}
                        </Text>
                      </View>
                      <Text
                        style={{
                          color: palette.eel,
                          fontFamily: FONTS.bodyExtraBold,
                          fontSize: 15,
                          flex: 1,
                        }}
                      >
                        {item}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text
                  style={{
                    color: flipped
                      ? current.type === 'true_false' || current.type === 'modified_true_false'
                        ? answerItems[0]?.toLowerCase() === 'false'
                          ? resolvedTheme === 'dark'
                            ? '#FF7A7A'
                            : '#D92626'
                          : resolvedTheme === 'dark'
                          ? '#89E219'
                          : '#3C7600'
                        : palette.eel
                      : palette.eel,
                    fontFamily: FONTS.display,
                    fontSize: 22,
                    textAlign: 'center',
                    lineHeight: 30,
                  }}
                >
                  {flipped ? formatBackAnswer() : renderQuestionFront(current.question)}
                </Text>
              )}

              {flipped && current.explanation ? (
                <View
                  style={[
                    styles.explanationBox,
                    { backgroundColor: palette.snow, borderColor: palette.swan },
                  ]}
                >
                  <Text
                    style={{
                      color: palette.wolf,
                      fontFamily: FONTS.bodyMedium,
                      fontSize: 13,
                      textAlign: 'center',
                      lineHeight: 19,
                    }}
                  >
                    {current.explanation}
                  </Text>
                </View>
              ) : null}
            </ScrollView>

            <View style={styles.flipHint}>
              <RotateCw size={14} color={palette.wolf} />
              <Text style={{ color: palette.wolf, fontSize: 11, fontFamily: FONTS.bodyBold }}>
                Tap card to flip
              </Text>
            </View>
          </Pressable>
        )}

        {/* 3-Button Bottom Bar (Prev, Flip, Next / Start Quiz) */}
        <View style={styles.bottomBar}>
          <TactileButton
            label="Prev"
            disabled={index <= 0}
            onPress={() => {
              playClick();
              setFlipped(false);
              setIndex((i) => i - 1);
            }}
            icon={<ChevronLeft size={16} color={index <= 0 ? palette.hare : palette.eel} />}
            style={{ flex: 1 }}
            textStyle={{ fontSize: 12 }}
          />
          <TactileButton
            label="Flip"
            variant="blue"
            onPress={() => {
              playClick();
              setFlipped((f) => !f);
            }}
            icon={
              <RotateCw
                size={15}
                color={resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6'}
              />
            }
            style={{ flex: 1 }}
            textStyle={{ fontSize: 12 }}
          />
          {index >= cards.length - 1 ? (
            <TactileButton
              label="Quiz"
              variant="accent"
              onPress={() => {
                playClick();
                onStartQuiz();
              }}
              icon={<Play size={14} color="#FFFFFF" fill="#FFFFFF" />}
              style={{ flex: 1.2 }}
              textStyle={{ fontSize: 12 }}
            />
          ) : (
            <TactileButton
              label="Next"
              variant="primary"
              onPress={() => {
                playClick();
                setFlipped(false);
                setIndex((i) => i + 1);
              }}
              rightIcon={<ChevronRight size={16} color="#FFFFFF" />}
              style={{ flex: 1 }}
              textStyle={{ fontSize: 12 }}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 14 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    flex: 1,
    height: 14,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  shuffleBtn: {
    width: 40,
    height: 40,
    borderWidth: 2,
    borderBottomWidth: 3,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  flashcard: {
    flex: 1,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  typeBadge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  cardBodyScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
    width: '100%',
  },
  enumList: {
    width: '100%',
    gap: 8,
  },
  enumRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  enumNum: {
    width: 24,
    height: 24,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  explanationBox: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
    width: '100%',
  },
  flipHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bottomBar: {
    flexDirection: 'row',
    gap: 8,
  },
});
