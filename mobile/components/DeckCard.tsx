import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BookOpen, Check, Play, Trash2 } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import type { QuizDeck } from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';
import { TactileButton } from './TactileButton';

interface DeckCardProps {
  deck: QuizDeck;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
  onDelete?: (id: string, title: string) => void;
}

export function DeckCard({
  deck,
  selectable = false,
  selected = false,
  onToggleSelect,
  onDelete,
}: DeckCardProps) {
  const router = useRouter();
  const { palette } = useTheme();

  const cardBody = (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.snow,
          borderColor: selectable && selected ? palette.blue : palette.swan,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.title,
              { color: palette.brandPrimary, fontFamily: FONTS.display },
            ]}
            numberOfLines={2}
          >
            {deck.title}
          </Text>
          {deck.description ? (
            <Text
              style={[
                styles.desc,
                { color: palette.wolf, fontFamily: FONTS.bodyMedium },
              ]}
              numberOfLines={2}
            >
              {deck.description}
            </Text>
          ) : null}
        </View>

        {selectable ? (
          <View
            style={[
              styles.checkbox,
              {
                backgroundColor: selected ? palette.blue : palette.snow,
                borderColor: selected ? palette.blue : palette.swan,
              },
            ]}
          >
            {selected && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
          </View>
        ) : onDelete ? (
          <Pressable
            onPress={() => {
              playClick();
              onDelete(deck.id, deck.title);
            }}
            style={styles.deleteIconBtn}
          >
            <Trash2 size={16} color={palette.redDark} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.metaRow}>
        <View style={[styles.pill, { backgroundColor: palette.blueTint }]}>
          <Text
            style={{
              color: palette.blueDark,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 11,
            }}
          >
            {deck.questions.length} Qs
          </Text>
        </View>
        {deck.bestScore !== undefined && (
          <View style={[styles.pill, { backgroundColor: palette.greenTint }]}>
            <Text
              style={{
                color: palette.greenDark,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 11,
              }}
            >
              Best {deck.bestScore}%
            </Text>
          </View>
        )}
      </View>

      {!selectable && (
        <View style={styles.actions}>
          <TactileButton
            label="Review"
            variant="blue"
            onPress={() => {
              playClick();
              router.push(`/quiz/${deck.id}?mode=review`);
            }}
            icon={<BookOpen size={14} color={palette.blueDark} />}
            style={{ flex: 1 }}
          />
          <TactileButton
            label="Play"
            variant="accent"
            onPress={() => {
              playClick();
              router.push(`/quiz/${deck.id}`);
            }}
            icon={<Play size={14} color="#FFFFFF" fill="#FFFFFF" />}
            style={{ flex: 1 }}
          />
        </View>
      )}
    </View>
  );

  if (selectable && onToggleSelect) {
    return (
      <Pressable
        onPress={() => {
          playClick();
          onToggleSelect(deck.id);
        }}
      >
        {cardBody}
      </Pressable>
    );
  }

  return cardBody;
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: {
    fontSize: 17,
  },
  desc: {
    fontSize: 12,
    marginTop: 3,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteIconBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
});
