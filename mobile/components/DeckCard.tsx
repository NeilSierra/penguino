import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Check,
  Folder,
  Layers,
  Pencil,
  Play,
  Settings,
  Trash2,
  X,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import type { QuizDeck, QuizFolder } from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';
import { EditDeckModal } from './EditDeckModal';

interface DeckCardProps {
  deck: QuizDeck;
  compact?: boolean;
  layout?: 'grid' | 'list';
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
  layout,
  folders = [],
  selectable = false,
  selected = false,
  onToggleSelect,
  onMoveToFolder,
  onDelete,
  onUpdated,
}: DeckCardProps) {
  const router = useRouter();
  const { palette, resolvedTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);

  const isList = layout ? layout === 'list' : compact;
  const hasSettings = Boolean(onDelete || onUpdated);

  const badges = (
    <View style={styles.metaRow}>
      <View style={[styles.pill, { backgroundColor: palette.polar }]}>
        <Text
          style={{
            color: resolvedTheme === 'dark' ? '#CBD5E1' : '#4B4B4B',
            fontFamily: FONTS.bodyExtraBold,
            fontSize: 11,
            textTransform: 'uppercase',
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
              textTransform: 'uppercase',
            }}
          >
            Best: {deck.bestScore}%
          </Text>
        </View>
      )}
    </View>
  );

  const reviewButton = (
    <Pressable
      onPress={() => {
        playClick();
        router.push(`/quiz/${deck.id}?mode=review`);
      }}
      accessibilityLabel={`Review ${deck.title} flashcards`}
      style={({ pressed }) => [
        styles.squareBtn,
        {
          backgroundColor: palette.blueTint,
          borderColor: palette.blue,
          borderBottomWidth: pressed ? 2 : 4,
          transform: [{ translateY: pressed ? 2 : 0 }],
        },
      ]}
    >
      <Layers size={16} color={resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6'} strokeWidth={2.5} />
    </Pressable>
  );

  const playButton = (
    <Pressable
      onPress={() => {
        playClick();
        router.push(`/quiz/${deck.id}`);
      }}
      accessibilityLabel={`Play ${deck.title}`}
      style={({ pressed }) => [
        styles.squareBtn,
        {
          backgroundColor: palette.green,
          borderColor: palette.greenDark,
          borderBottomWidth: pressed ? 2 : 4,
          transform: [{ translateY: pressed ? 2 : 0 }],
        },
      ]}
    >
      <Play size={16} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 1 }} />
    </Pressable>
  );

  const settingsButton = hasSettings ? (
    <Pressable
      onPress={() => {
        playClick();
        setMenuOpen(true);
      }}
      accessibilityLabel={`Settings for ${deck.title}`}
      style={[
        styles.settingsBtn,
        menuOpen && { backgroundColor: palette.blueTint },
      ]}
    >
      <Settings
        size={16}
        color={menuOpen ? (resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6') : palette.hare}
        strokeWidth={2.5}
      />
    </Pressable>
  ) : null;

  const selectCheckbox = selectable ? (
    <View
      style={[
        styles.checkbox,
        {
          backgroundColor: selected ? palette.blue : resolvedTheme === 'dark' ? palette.polar : palette.snow,
          borderColor: selected ? palette.blue : palette.swan,
        },
      ]}
    >
      {selected && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
    </View>
  ) : null;

  const cardBody = isList ? (
    <View
      style={[
        styles.listCard,
        {
          backgroundColor: palette.snow,
          borderColor: selectable && selected ? palette.blue : palette.swan,
        },
      ]}
    >
      <View style={styles.listLeft}>
        {selectCheckbox}
        <View style={{ flex: 1 }}>
          <View style={styles.listTitleRow}>
            <Text
              style={[
                styles.listTitle,
                { color: palette.brandPrimary, fontFamily: FONTS.display },
              ]}
              numberOfLines={1}
            >
              {deck.title}
            </Text>
            {deck.isStarter && (
              <View style={[styles.starterPillSmall, { backgroundColor: palette.yellowTint }]}>
                <Text
                  style={{
                    color: '#E5A400',
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 10,
                    textTransform: 'uppercase',
                  }}
                >
                  Starter
                </Text>
              </View>
            )}
          </View>
          {deck.description ? (
            <Text
              style={{ color: palette.wolf, fontFamily: FONTS.bodyMedium, fontSize: 12 }}
              numberOfLines={1}
            >
              {deck.description}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.listRight}>
        <View style={[styles.pill, { backgroundColor: palette.polar }]}>
          <Text
            style={{
              color: resolvedTheme === 'dark' ? '#CBD5E1' : '#4B4B4B',
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 11,
              textTransform: 'uppercase',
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
                textTransform: 'uppercase',
              }}
            >
              Best: {deck.bestScore}%
            </Text>
          </View>
        )}
        {!selectable && (
          <>
            {settingsButton}
            {reviewButton}
            {playButton}
          </>
        )}
      </View>
    </View>
  ) : (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.snow,
          borderColor: selectable && selected ? palette.blue : palette.swan,
        },
      ]}
    >
      <View>
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            {deck.isStarter && (
              <View style={[styles.starterPill, { backgroundColor: palette.yellowTint }]}>
                <Text
                  style={{
                    color: '#E5A400',
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 11,
                    textTransform: 'uppercase',
                  }}
                >
                  Starter Deck
                </Text>
              </View>
            )}
            <Text
              style={[
                styles.title,
                { color: palette.brandPrimary, fontFamily: FONTS.display },
              ]}
              numberOfLines={2}
            >
              {deck.title}
            </Text>
          </View>
          {selectable ? selectCheckbox : settingsButton}
        </View>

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

      <View style={styles.bottomRow}>
        <View style={{ flex: 1 }}>{badges}</View>
        {!selectable && (
          <View style={styles.actions}>
            {reviewButton}
            {playButton}
          </View>
        )}
      </View>
    </View>
  );

  return (
    <>
      {selectable && onToggleSelect ? (
        <Pressable
          onPress={() => {
            playClick();
            onToggleSelect(deck.id);
          }}
        >
          {cardBody}
        </Pressable>
      ) : (
        cardBody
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

            {onUpdated && (
              <Pressable
                onPress={() => {
                  playClick();
                  setMenuOpen(false);
                  setEditing(true);
                }}
                style={[styles.sheetItem, { borderColor: palette.swan }]}
              >
                <Pencil size={16} color={palette.blueDark} />
                <Text
                  style={{
                    color: palette.eel,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 13,
                    textTransform: 'uppercase',
                  }}
                >
                  Edit
                </Text>
              </Pressable>
            )}

            {onMoveToFolder && folders.length > 0 && (
              <View style={{ gap: 6, marginTop: 4 }}>
                <Text
                  style={{
                    color: palette.wolf,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 10,
                    textTransform: 'uppercase',
                  }}
                >
                  Folder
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
                          fontSize: 13,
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
                  style={{
                    color: palette.redDark,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 13,
                    textTransform: 'uppercase',
                  }}
                >
                  Delete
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
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    padding: 18,
    gap: 14,
  },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  listLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  listTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  listTitle: {
    fontSize: 16,
    flexShrink: 1,
  },
  listRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  starterPill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 2,
    marginBottom: 6,
  },
  starterPillSmall: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  title: { fontSize: 18, lineHeight: 22 },
  desc: { fontSize: 12, marginTop: 6, lineHeight: 17 },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  squareBtn: {
    width: 42,
    height: 42,
    borderWidth: 2,
    borderRadius: 12,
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
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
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
