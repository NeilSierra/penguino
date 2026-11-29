import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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
  const { palette } = useTheme();
  const [cards, setCards] = useState<Question[]>(deck.questions);
  const [shuffled, setShuffled] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const current = cards[index];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.snow }}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => {
              playClick();
              onExit();
            }}
            style={styles.iconBtn}
          >
            <X size={22} color={palette.wolf} />
          </Pressable>
          <Text
            style={{ color: palette.eel, fontFamily: FONTS.bodyExtraBold, fontSize: 13 }}
          >
            {index + 1} / {cards.length}
          </Text>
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
            style={styles.iconBtn}
          >
            <Shuffle size={18} color={shuffled ? palette.blueDark : palette.wolf} />
          </Pressable>
        </View>

        {current && (
          <Pressable
            onPress={() => {
              playClick();
              setFlipped((f) => !f);
            }}
            style={[
              styles.flashcard,
              {
                backgroundColor: flipped ? palette.blueTint : palette.polar,
                borderColor: flipped ? palette.blue : palette.swan,
              },
            ]}
          >
            <Text
              style={{
                color: flipped ? palette.blueDark : palette.wolf,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 11,
                textTransform: 'uppercase',
              }}
            >
              {flipped ? 'Answer' : 'Question · Tap to flip'}
            </Text>

            <Text
              style={{
                color: palette.eel,
                fontFamily: FONTS.display,
                fontSize: 22,
                textAlign: 'center',
                lineHeight: 30,
              }}
            >
              {flipped ? current.answer.replace(/\s*\|\s*/g, ' • ') : current.question}
            </Text>

            {flipped && current.explanation ? (
              <Text
                style={{
                  color: palette.wolf,
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 13,
                  textAlign: 'center',
                }}
              >
                {current.explanation}
              </Text>
            ) : null}

            <View style={styles.flipHint}>
              <RotateCw size={14} color={palette.wolf} />
              <Text style={{ color: palette.wolf, fontSize: 11, fontFamily: FONTS.bodyBold }}>
                Tap card to flip
              </Text>
            </View>
          </Pressable>
        )}

        <View style={styles.navRow}>
          <TactileButton
            label="Prev"
            disabled={index <= 0}
            onPress={() => {
              playClick();
              setFlipped(false);
              setIndex((i) => i - 1);
            }}
            icon={<ChevronLeft size={16} color={palette.eel} />}
            style={{ flex: 1 }}
          />
          <TactileButton
            label="Next"
            disabled={index >= cards.length - 1}
            onPress={() => {
              playClick();
              setFlipped(false);
              setIndex((i) => i + 1);
            }}
            rightIcon={<ChevronRight size={16} color={palette.eel} />}
            style={{ flex: 1 }}
          />
        </View>

        <TactileButton
          label="Start Quiz"
          variant="accent"
          onPress={() => {
            playClick();
            onStartQuiz();
          }}
          icon={<Play size={15} color="#FFFFFF" fill="#FFFFFF" />}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 16 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flashcard: {
    flex: 1,
    borderWidth: 2,
    borderBottomWidth: 6,
    borderRadius: 24,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  flipHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  navRow: { flexDirection: 'row', gap: 10 },
});
