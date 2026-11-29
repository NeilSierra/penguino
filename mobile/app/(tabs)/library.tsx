import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  CheckSquare,
  ChevronDown,
  Folder,
  FolderPlus,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react-native';
import { ConfirmDeleteModal } from '@/components/ConfirmDeleteModal';
import { DeckCard } from '@/components/DeckCard';
import { TactileButton } from '@/components/TactileButton';
import { useTheme } from '@/context/ThemeContext';
import { playClick } from '@/lib/soundEffects';
import {
  deleteDeck,
  deleteFolder,
  ensureStarterDeckSeeded,
  getFolders,
  moveDecksToFolder,
  saveFolder,
  subscribeStorage,
} from '@/lib/storage';
import type { QuestionType, QuizDeck, QuizFolder } from '@/lib/shared/quiz';
import { FONTS } from '@/theme/tokens';

type TypeFilter = 'all' | QuestionType;
type StatusFilter = 'all' | 'unplayed' | 'needs_practice' | 'mastered';

export default function LibraryScreen() {
  const router = useRouter();
  const { palette } = useTheme();

  const [decks, setDecks] = useState<QuizDeck[]>([]);
  const [folders, setFolders] = useState<QuizFolder[]>([]);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');

  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{
    ids: string[];
    title: string;
  } | null>(null);

  const refresh = useCallback(async () => {
    const [d, f] = await Promise.all([ensureStarterDeckSeeded(), getFolders()]);
    setDecks(d);
    setFolders(f);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  useEffect(() => {
    return subscribeStorage(() => {
      void refresh();
    });
  }, [refresh]);

  const activeFilterCount =
    (typeFilter !== 'all' ? 1 : 0) + (statusFilter !== 'all' ? 1 : 0);

  const filteredDecks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return decks.filter((d) => {
      if (activeFolderId && d.folderId !== activeFolderId) return false;
      if (q) {
        const hay = `${d.title} ${d.description ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (typeFilter !== 'all' && !d.questions.some((item) => item.type === typeFilter)) {
        return false;
      }
      if (statusFilter === 'unplayed' && d.bestScore !== undefined) return false;
      if (statusFilter === 'needs_practice' && (d.bestScore === undefined || d.bestScore >= 70)) {
        return false;
      }
      if (statusFilter === 'mastered' && (d.bestScore === undefined || d.bestScore < 70)) {
        return false;
      }
      return true;
    });
  }, [activeFolderId, decks, query, statusFilter, typeFilter]);

  const handleCreateFolder = async () => {
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    playClick();
    const folder: QuizFolder = {
      id: `folder-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      createdAt: new Date().toISOString(),
    };
    await saveFolder(folder);
    setNewFolderName('');
    setCreatingFolder(false);
    setActiveFolderId(folder.id);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.snow }}
      contentContainerStyle={styles.container}
    >
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: palette.orangeDark,
              fontFamily: FONTS.display,
              fontSize: 26,
            }}
          >
            Library
          </Text>
          <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 12 }}>
            {decks.length} deck{decks.length === 1 ? '' : 's'} saved offline
          </Text>
        </View>
        <View style={styles.headerBtns}>
          <TactileButton
            label="Folder"
            onPress={() => {
              playClick();
              setCreatingFolder((p) => !p);
            }}
            icon={<FolderPlus size={14} color={palette.brandPrimary} />}
            style={{ paddingHorizontal: 10 }}
          />
          <TactileButton
            label="Import"
            variant="accent"
            onPress={() => {
              playClick();
              router.push('/import');
            }}
            icon={<Upload size={14} color="#FFFFFF" />}
            style={{ paddingHorizontal: 12 }}
          />
        </View>
      </View>

      {creatingFolder && (
        <View
          style={[
            styles.newFolderRow,
            { backgroundColor: palette.blueTint, borderColor: palette.blue },
          ]}
        >
          <TextInput
            value={newFolderName}
            onChangeText={setNewFolderName}
            placeholder="Folder name..."
            placeholderTextColor={palette.hare}
            style={[
              styles.folderInput,
              {
                backgroundColor: palette.snow,
                borderColor: palette.swan,
                color: palette.eel,
              },
            ]}
          />
          <TactileButton
            label="Add"
            variant="green"
            onPress={() => void handleCreateFolder()}
            style={{ paddingHorizontal: 14 }}
          />
        </View>
      )}

      {/* Folder Pills */}
      {folders.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
          <View style={styles.pillRow}>
            <Pressable
              onPress={() => {
                playClick();
                setActiveFolderId(null);
              }}
              style={[
                styles.folderPill,
                {
                  backgroundColor: activeFolderId === null ? palette.blueTint : palette.polar,
                  borderColor: activeFolderId === null ? palette.blue : palette.swan,
                },
              ]}
            >
              <Text
                style={{
                  color: activeFolderId === null ? palette.blueDark : palette.wolf,
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 12,
                }}
              >
                All ({decks.length})
              </Text>
            </Pressable>

            {folders.map((f) => {
              const active = activeFolderId === f.id;
              return (
                <Pressable
                  key={f.id}
                  onPress={() => {
                    playClick();
                    setActiveFolderId(f.id);
                  }}
                  onLongPress={() => {
                    playClick();
                    void deleteFolder(f.id);
                    if (activeFolderId === f.id) setActiveFolderId(null);
                  }}
                  style={[
                    styles.folderPill,
                    {
                      backgroundColor: active ? palette.blueTint : palette.polar,
                      borderColor: active ? palette.blue : palette.swan,
                    },
                  ]}
                >
                  <Folder size={13} color={active ? palette.blueDark : palette.wolf} />
                  <Text
                    style={{
                      color: active ? palette.blueDark : palette.wolf,
                      fontFamily: FONTS.bodyExtraBold,
                      fontSize: 12,
                    }}
                  >
                    {f.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      )}

      {/* Search + Filter + Layout + Multi-Select */}
      <View style={styles.searchRow}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: palette.polar, borderColor: palette.swan },
          ]}
        >
          <Search size={16} color={palette.wolf} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search decks..."
            placeholderTextColor={palette.hare}
            style={[styles.searchInput, { color: palette.eel, fontFamily: FONTS.bodyBold }]}
          />
        </View>

        <TactileButton
          variant={activeFilterCount > 0 ? 'blue' : 'neutral'}
          onPress={() => {
            playClick();
            setShowFilters(true);
          }}
          icon={
            <SlidersHorizontal
              size={16}
              color={activeFilterCount > 0 ? palette.blueDark : palette.eel}
            />
          }
          style={{ width: 44, paddingHorizontal: 0 }}
        />

        <TactileButton
          onPress={() => {
            playClick();
            setLayout((l) => (l === 'grid' ? 'list' : 'grid'));
          }}
          icon={
            layout === 'grid' ? (
              <List size={16} color={palette.eel} />
            ) : (
              <LayoutGrid size={16} color={palette.eel} />
            )
          }
          style={{ width: 44, paddingHorizontal: 0 }}
        />

        <TactileButton
          variant={selectMode ? 'blue' : 'neutral'}
          onPress={() => {
            playClick();
            setSelectMode((p) => !p);
            setSelectedIds([]);
          }}
          icon={
            <CheckSquare
              size={16}
              color={selectMode ? palette.blueDark : palette.eel}
            />
          }
          style={{ width: 44, paddingHorizontal: 0 }}
        />
      </View>

      {/* Multi-Select Bar */}
      {selectMode && (
        <View
          style={[
            styles.selectBar,
            { backgroundColor: palette.blueTint, borderColor: palette.blue },
          ]}
        >
          <View style={styles.selectTop}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text
                style={{
                  color: palette.blueDark,
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 12,
                }}
              >
                {selectedIds.length} SELECTED
              </Text>
              <TactileButton
                label={
                  filteredDecks.length > 0 &&
                  filteredDecks.every((d) => selectedIds.includes(d.id))
                    ? 'Deselect All'
                    : 'Select All'
                }
                onPress={() => {
                  playClick();
                  const visibleIds = filteredDecks.map((d) => d.id);
                  const all =
                    visibleIds.length > 0 &&
                    visibleIds.every((id) => selectedIds.includes(id));
                  setSelectedIds(all ? [] : visibleIds);
                }}
                icon={<CheckSquare size={13} color={palette.brandPrimary} />}
                style={{ minHeight: 36, paddingHorizontal: 10, paddingVertical: 6 }}
                textStyle={{ fontSize: 11 }}
              />
            </View>
            <Pressable
              onPress={() => {
                playClick();
                setSelectMode(false);
                setSelectedIds([]);
              }}
            >
              <X size={18} color={palette.wolf} />
            </Pressable>
          </View>

          <View style={styles.selectActions}>
            {folders.length > 0 && (
              <TactileButton
                label="Move to Folder"
                disabled={selectedIds.length === 0}
                onPress={() => {
                  playClick();
                  setShowMoveModal(true);
                }}
                icon={<Folder size={13} color={palette.brandPrimary} />}
                rightIcon={<ChevronDown size={13} color={palette.brandPrimary} />}
                style={{ flex: 1 }}
                textStyle={{ fontSize: 11 }}
              />
            )}
            <TactileButton
              label={`Delete (${selectedIds.length})`}
              variant="danger"
              disabled={selectedIds.length === 0}
              onPress={() => {
                playClick();
                setPendingDelete({
                  ids: selectedIds,
                  title: `${selectedIds.length} deck(s)`,
                });
              }}
              icon={<Trash2 size={13} color="#FFFFFF" />}
              style={{ flex: 1 }}
              textStyle={{ fontSize: 11 }}
            />
          </View>
        </View>
      )}

      {/* Deck List */}
      {filteredDecks.length === 0 ? (
        <View
          style={[
            styles.emptyBox,
            { backgroundColor: palette.polar, borderColor: palette.swan },
          ]}
        >
          <Image
            source={require('../../assets/images/penguin-confused.png')}
            style={{ width: 80, height: 80 }}
            resizeMode="contain"
          />
          <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 18 }}>
            No matching decks
          </Text>
          <Text style={{ color: palette.wolf, fontSize: 13, textAlign: 'center' }}>
            {activeFilterCount > 0 || query
              ? 'Try clearing your search or filter selections.'
              : 'Import a JSON or CSV file to start studying offline.'}
          </Text>
          {(activeFilterCount > 0 || query) && (
            <TactileButton
              label="Clear Filters"
              variant="blue"
              onPress={() => {
                playClick();
                setQuery('');
                setTypeFilter('all');
                setStatusFilter('all');
              }}
              style={{ marginTop: 6 }}
            />
          )}
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {filteredDecks.map((deck) => (
            <DeckCard
              key={deck.id}
              deck={deck}
              compact={layout === 'list'}
              folders={folders}
              selectable={selectMode}
              selected={selectedIds.includes(deck.id)}
              onToggleSelect={toggleSelect}
              onMoveToFolder={async (deckId, folderId) => {
                await moveDecksToFolder([deckId], folderId);
                void refresh();
              }}
              onDelete={(id, title) => setPendingDelete({ ids: [id], title })}
              onUpdated={() => void refresh()}
            />
          ))}
        </View>
      )}

      {/* Filters Modal */}
      <Modal
        visible={showFilters}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFilters(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setShowFilters(false)}>
          <Pressable
            style={[
              styles.moveCard,
              { backgroundColor: palette.snow, borderColor: palette.swan },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.selectTop}>
              <Text
                style={{
                  color: palette.brandPrimary,
                  fontFamily: FONTS.display,
                  fontSize: 19,
                }}
              >
                Filter Decks
              </Text>
              <Pressable onPress={() => setShowFilters(false)}>
                <X size={20} color={palette.wolf} />
              </Pressable>
            </View>

            <Text style={[styles.filterLabel, { color: palette.wolf }]}>Question Type</Text>
            <View style={styles.filterWrap}>
              {(
                [
                  { value: 'all', label: 'All' },
                  { value: 'multiple_choice', label: 'Multiple Choice' },
                  { value: 'identification', label: 'Identification' },
                  { value: 'enumeration', label: 'Enumeration' },
                ] as { value: TypeFilter; label: string }[]
              ).map((opt) => {
                const active = typeFilter === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => {
                      playClick();
                      setTypeFilter(opt.value);
                    }}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: active ? palette.blueTint : palette.polar,
                        borderColor: active ? palette.blue : palette.swan,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? palette.blueDark : palette.wolf,
                        fontFamily: FONTS.bodyExtraBold,
                        fontSize: 11,
                      }}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.filterLabel, { color: palette.wolf }]}>Study Status</Text>
            <View style={styles.filterWrap}>
              {(
                [
                  { value: 'all', label: 'All' },
                  { value: 'unplayed', label: 'Unplayed' },
                  { value: 'needs_practice', label: 'Needs Practice' },
                  { value: 'mastered', label: 'Mastered (70%+)' },
                ] as { value: StatusFilter; label: string }[]
              ).map((opt) => {
                const active = statusFilter === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => {
                      playClick();
                      setStatusFilter(opt.value);
                    }}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: active ? palette.brandAccentTint : palette.polar,
                        borderColor: active ? palette.brandAccent : palette.swan,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? palette.brandAccentDark : palette.wolf,
                        fontFamily: FONTS.bodyExtraBold,
                        fontSize: 11,
                      }}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.selectActions}>
              <TactileButton
                label="Reset"
                onPress={() => {
                  playClick();
                  setTypeFilter('all');
                  setStatusFilter('all');
                }}
                style={{ flex: 1 }}
              />
              <TactileButton
                label="Apply"
                variant="blue"
                onPress={() => {
                  playClick();
                  setShowFilters(false);
                }}
                style={{ flex: 1 }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Move to Folder Picker Modal */}
      <Modal
        visible={showMoveModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMoveModal(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setShowMoveModal(false)}>
          <Pressable
            style={[
              styles.moveCard,
              { backgroundColor: palette.snow, borderColor: palette.swan },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text
              style={{
                color: palette.brandPrimary,
                fontFamily: FONTS.display,
                fontSize: 19,
                marginBottom: 10,
              }}
            >
              Move to Folder
            </Text>
            {folders.map((f) => (
              <Pressable
                key={f.id}
                onPress={async () => {
                  playClick();
                  await moveDecksToFolder(selectedIds, f.id);
                  setShowMoveModal(false);
                  setSelectedIds([]);
                  setSelectMode(false);
                }}
                style={[styles.moveItem, { borderColor: palette.swan }]}
              >
                <Folder size={16} color={palette.brandPrimary} />
                <Text
                  style={{
                    color: palette.eel,
                    fontFamily: FONTS.bodyBold,
                    fontSize: 14,
                  }}
                >
                  {f.name}
                </Text>
              </Pressable>
            ))}
            <Pressable
              onPress={async () => {
                playClick();
                await moveDecksToFolder(selectedIds, undefined);
                setShowMoveModal(false);
                setSelectedIds([]);
                setSelectMode(false);
              }}
              style={[styles.moveItem, { borderColor: palette.swan }]}
            >
              <X size={16} color={palette.wolf} />
              <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 14 }}>
                Unfile (No folder)
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <ConfirmDeleteModal
        visible={Boolean(pendingDelete)}
        heading={`Delete ${pendingDelete?.title ?? 'deck'}?`}
        description="This will remove the selected quiz deck(s) from this device and sync the deletion when online."
        onCancel={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return;
          for (const id of pendingDelete.ids) {
            await deleteDeck(id);
          }
          setPendingDelete(null);
          setSelectedIds([]);
          setSelectMode(false);
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 36, gap: 14 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerBtns: { flexDirection: 'row', gap: 8 },
  newFolderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderRadius: 14,
    padding: 10,
  },
  folderInput: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
  },
  pillRow: { flexDirection: 'row', gap: 8 },
  folderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 2,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  searchInput: { flex: 1, fontSize: 14 },
  selectBar: {
    borderWidth: 2,
    borderRadius: 16,
    padding: 12,
    gap: 10,
  },
  selectTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  emptyBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 44, 96, 0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  moveCard: {
    borderWidth: 2,
    borderBottomWidth: 5,
    borderRadius: 18,
    padding: 16,
    gap: 8,
  },
  moveItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 12,
  },
  filterLabel: {
    fontSize: 11,
    fontFamily: FONTS.bodyExtraBold,
    textTransform: 'uppercase',
    marginTop: 4,
  },
  filterWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
});
