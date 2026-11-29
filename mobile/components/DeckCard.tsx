import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  BookOpen,
  Check,
  Folder,
  MoreVertical,
  Pencil,
  Play,
  Trash2,
  X,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import type { QuizDeck, QuizFolder } from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';
import { EditDeckModal } from './EditDeckModal';
import { TactileButton } from './TactileButton';

interface DeckCardProps {
  deck: QuizDeck;
  compact?: boolean;
  folders?: QuizFolder[];
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
  onMoveToFolder?: (deckId: string, folderId?: string) => void;
  onDelete?: (id: string, title: string) => void;
  onUpdated?: () => void;
}

export function DeckCard({
  deck,
  compact = false,
  folders = [],
  selectable = false,
  selected = false,
  onToggleSelect,
  onMoveToFolder,
  onDelete,
  onUpdated,
}: DeckCardProps) {
  const router = useRouter();
  const { palette } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);

  const mcCount = deck.questions.filter((q) => q.type === 'multiple_choice').length;
  const idCount = deck.questions.filter((q) => q.type === 'identification').length;
  const enCount = deck.questions.filter((q) => q.type === 'enumeration').length;

  const cardBody = (
    <View
      style={[
        styles.card,
        compact && styles.compactCard,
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
            numberOfLines={compact ? 1 : 2}
          >
            {deck.title}
          </Text>
          {!compact && deck.description ? (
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
        ) : (
          <Pressable
            onPress={() => {
              playClick();
              setMenuOpen(true);
            }}
            style={styles.menuBtn}
          >
            <MoreVertical size={18} color={palette.wolf} />
          </Pressable>
        )}
      </View>

      <View style={styles.metaRow}>
        <View style={[styles.pill, { backgroundColor: palette.blueTint }]}>
          <Text style={{ color: palette.blueDark, fontFamily: FONTS.bodyExtraBold, fontSize: 11 }}>
            {deck.questions.length} Qs
          </Text>
        </View>
        {!compact && mcCount > 0 && (
          <View style={[styles.pill, { backgroundColor: palette.polar }]}>
            <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyExtraBold, fontSize: 10 }}>
              {mcCount} MC
            </Text>
          </View>
        )}
        {!compact && idCount > 0 && (
          <View style={[styles.pill, { backgroundColor: palette.yellowTint }]}>
            <Text style={{ color: palette.yellowDark, fontFamily: FONTS.bodyExtraBold, fontSize: 10 }}>
              {idCount} ID
            </Text>
          </View>
        )}
        {!compact && enCount > 0 && (
          <View style={[styles.pill, { backgroundColor: palette.purpleTint }]}>
            <Text style={{ color: palette.purpleDark, fontFamily: FONTS.bodyExtraBold, fontSize: 10 }}>
              {enCount} ENUM
            </Text>
          </View>
        )}
        {deck.bestScore !== undefined && (
          <View style={[styles.pill, { backgroundColor: palette.greenTint }]}>
            <Text style={{ color: palette.greenDark, fontFamily: FONTS.bodyExtraBold, fontSize: 11 }}>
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

      {/* Action Sheet Modal */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setMenuOpen(false)}>
          <Pressable
            style={[
              styles.sheet,
              { backgroundColor: palette.snow, borderColor: palette.swan },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.sheetHeader}>
              <Text
                numberOfLines={1}
                style={{
                  color: palette.brandPrimary,
                  fontFamily: FONTS.display,
                  fontSize: 18,
                  flex: 1,
                }}
              >
                {deck.title}
              </Text>
              <Pressable onPress={() => setMenuOpen(false)}>
                <X size={20} color={palette.wolf} />
              </Pressable>
            </View>

            <Pressable
              onPress={() => {
                playClick();
                setMenuOpen(false);
                setEditing(true);
              }}
              style={[styles.sheetItem, { borderColor: palette.swan }]}
            >
              <Pencil size={16} color={palette.blueDark} />
              <Text style={{ color: palette.eel, fontFamily: FONTS.bodyBold, fontSize: 14 }}>
                Edit Deck
              </Text>
            </Pressable>

            {onMoveToFolder && folders.length > 0 && (
              <View style={{ gap: 6, marginTop: 4 }}>
                <Text
                  style={{
                    color: palette.wolf,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 11,
                    textTransform: 'uppercase',
                  }}
                >
                  Move to Folder
                </Text>
                {folders.map((f) => {
                  const inFolder = deck.folderId === f.id;
                  return (
                    <Pressable
                      key={f.id}
                      onPress={() => {
                        playClick();
                        setMenuOpen(false);
                        onMoveToFolder(deck.id, inFolder ? undefined : f.id);
                      }}
                      style={[
                        styles.sheetItem,
                        {
                          borderColor: inFolder ? palette.blue : palette.swan,
                          backgroundColor: inFolder ? palette.blueTint : palette.snow,
                        },
                      ]}
                    >
                      <Folder
                        size={16}
                        color={inFolder ? palette.blueDark : palette.wolf}
                      />
                      <Text
                        style={{
                          color: inFolder ? palette.blueDark : palette.eel,
                          fontFamily: FONTS.bodyBold,
                          fontSize: 14,
                          flex: 1,
                        }}
                      >
                        {f.name}
                      </Text>
                      {inFolder && <Check size={16} color={palette.blueDark} />}
                    </Pressable>
                  );
                })}
              </View>
            )}

            {onDelete && (
              <Pressable
                onPress={() => {
                  playClick();
                  setMenuOpen(false);
                  onDelete(deck.id, deck.title);
                }}
                style={[
                  styles.sheetItem,
                  { borderColor: palette.red, backgroundColor: palette.redTint },
                ]}
              >
                <Trash2 size={16} color={palette.redDark} />
                <Text
                  style={{ color: palette.redDark, fontFamily: FONTS.bodyExtraBold, fontSize: 14 }}
                >
                  Delete Deck
                </Text>
              </Pressable>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      {editing && (
        <EditDeckModal
          deck={deck}
          onClose={() => setEditing(false)}
          onSaved={() => onUpdated?.()}
        />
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
  compactCard: {
    padding: 12,
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: { fontSize: 17 },
  desc: { fontSize: 12, marginTop: 3 },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 44, 96, 0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    borderWidth: 2,
    borderBottomWidth: 5,
    borderRadius: 20,
    padding: 16,
    gap: 8,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sheetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 12,
  },
});
