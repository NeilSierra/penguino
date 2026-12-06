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
  Check,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Folder,
  FolderPlus,
  LayoutGrid,
  List,
  Play,
  Plus,
  Search,
  Share2,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react-native';
import { ConfirmDeleteModal } from '@/components/ConfirmDeleteModal';
import { DeckCard } from '@/components/DeckCard';
import { ShareModal, type ShareTarget } from '@/components/ShareModal';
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
type StatusFilter = 'all' | 'custom' | 'played' | 'unplayed';
type SortOrder = 'updated_desc' | 'created_desc' | 'name_asc' | 'name_desc';
const PAGE_SIZE = 10;

export default function LibraryScreen() {
  const router = useRouter();
  const { palette, resolvedTheme } = useTheme();

  const [decks, setDecks] = useState<QuizDeck[]>([]);
  const [folders, setFolders] = useState<QuizFolder[]>([]);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [showAddToFolderModal, setShowAddToFolderModal] = useState(false);
  const [pickerSelectedIds, setPickerSelectedIds] = useState<string[]>([]);

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('updated_desc');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');

  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{
    ids: string[];
    title: string;
  } | null>(null);
  const [pendingDeleteFolder, setPendingDeleteFolder] = useState<QuizFolder | null>(null);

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
    (typeFilter !== 'all' ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (sortOrder !== 'updated_desc' ? 1 : 0);

  const activeFolder = useMemo(
    () => folders.find((f) => f.id === activeFolderId) ?? null,
    [folders, activeFolderId]
  );

  const activeFolderDecks = useMemo(
    () => (activeFolderId ? decks.filter((d) => d.folderId === activeFolderId) : []),
    [activeFolderId, decks]
  );

  const decksOutsideActiveFolder = useMemo(
    () =>
      activeFolderId ? decks.filter((d) => d.folderId !== activeFolderId) : [],
    [decks, activeFolderId]
  );

  const filteredDecks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = decks.filter((d) => {
      if (activeFolderId && d.folderId !== activeFolderId) return false;
      if (q) {
        const hay = `${d.title} ${d.description ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (typeFilter !== 'all' && !d.questions.some((item) => item.type === typeFilter)) {
        return false;
      }
      if (statusFilter === 'custom' && d.isStarter) return false;
      if (statusFilter === 'played' && d.bestScore === undefined) return false;
      if (statusFilter === 'unplayed' && d.bestScore !== undefined) return false;
      return true;
    });

    if (sortOrder === 'name_asc') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortOrder === 'name_desc') {
      return [...list].sort((a, b) => b.title.localeCompare(a.title));
    }
    if (sortOrder === 'created_desc') {
      return [...list].sort(
        (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
      );
    }
    return [...list].sort(
      (a, b) =>
        (Date.parse(b.updatedAt ?? b.createdAt) || 0) -
        (Date.parse(a.updatedAt ?? a.createdAt) || 0)
    );
  }, [activeFolderId, decks, query, sortOrder, statusFilter, typeFilter]);

  useEffect(() => {
    setPage(1);
  }, [activeFolderId, query, sortOrder, statusFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredDecks.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedDecks = useMemo(
    () => filteredDecks.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredDecks, safePage]
  );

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

  const neutralBtnBg = resolvedTheme === 'dark' ? palette.polar : palette.snow;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: resolvedTheme === 'dark' ? '#0D171C' : palette.polar }}
      contentContainerStyle={styles.container}
    >
      {/* Header */}
      <View style={styles.headerBlock}>
        <View>
          <Text
            style={{
              color: resolvedTheme === 'dark' ? '#FF9428' : '#E07B00',
              fontFamily: FONTS.display,
              fontSize: 26,
            }}
          >
            Library ({decks.length})
          </Text>
          <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 13 }}>
            Organize your quizzes into folders, search, and filter.
          </Text>
        </View>
        <View style={styles.headerBtns}>
          <TactileButton
            label="New Folder"
            onPress={() => {
              playClick();
              setCreatingFolder((p) => !p);
            }}
            icon={<FolderPlus size={16} color={palette.brandPrimary} strokeWidth={2.5} />}
            style={{ flex: 1, backgroundColor: neutralBtnBg }}
            textStyle={{ color: palette.brandPrimary, fontSize: 12 }}
          />
          <TactileButton
            label="Import"
            variant="accent"
            onPress={() => {
              playClick();
              router.push('/import?tab=import');
            }}
            icon={<Upload size={16} color="#FFFFFF" strokeWidth={2.5} />}
            style={{ flex: 1 }}
            textStyle={{ fontSize: 12 }}
          />
        </View>
      </View>

      {/* Inline New Folder Creator */}
      {creatingFolder && (
        <View
          style={[
            styles.newFolderCard,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          <TextInput
            value={newFolderName}
            onChangeText={setNewFolderName}
            placeholder="Folder name (e.g., Midterm, Biology)..."
            placeholderTextColor={palette.hare}
            autoFocus
            style={[
              styles.folderInput,
              {
                backgroundColor: palette.polar,
                borderColor: palette.swan,
                color: palette.eel,
                fontFamily: FONTS.bodyBold,
              },
            ]}
          />
          <View style={styles.twoCol}>
            <TactileButton
              label="Cancel"
              onPress={() => {
                playClick();
                setCreatingFolder(false);
                setNewFolderName('');
              }}
              style={{ flex: 1, backgroundColor: neutralBtnBg }}
            />
            <TactileButton
              label="Create"
              variant="green"
              onPress={() => void handleCreateFolder()}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      )}

      {/* Folder Pills */}
      {folders.length > 0 && (
        <View style={styles.pillWrap}>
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
                color:
                  activeFolderId === null
                    ? resolvedTheme === 'dark'
                      ? '#84D8FF'
                      : '#1899D6'
                    : palette.wolf,
                fontFamily: FONTS.bodyExtraBold,
                fontSize: 12,
                textTransform: 'uppercase',
              }}
            >
              All Quizzes ({decks.length})
            </Text>
          </Pressable>

          {folders.map((f) => {
            const active = activeFolderId === f.id;
            const count = decks.filter((d) => d.folderId === f.id).length;
            const activeText = resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6';
            return (
              <View
                key={f.id}
                style={[
                  styles.folderPillGroup,
                  {
                    backgroundColor: active ? palette.blueTint : palette.polar,
                    borderColor: active ? palette.blue : palette.swan,
                  },
                ]}
              >
                <Pressable
                  onPress={() => {
                    playClick();
                    setActiveFolderId(f.id);
                  }}
                  style={styles.folderPillMain}
                >
                  <Folder size={14} color={active ? activeText : palette.wolf} strokeWidth={2.5} />
                  <Text
                    style={{
                      color: active ? activeText : palette.wolf,
                      fontFamily: FONTS.bodyExtraBold,
                      fontSize: 12,
                    }}
                  >
                    {f.name} ({count})
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    playClick();
                    setPendingDeleteFolder(f);
                  }}
                  accessibilityLabel={`Delete folder ${f.name}`}
                  style={styles.folderDeleteBtn}
                >
                  <X size={14} color={palette.wolf} strokeWidth={2.5} />
                </Pressable>
              </View>
            );
          })}
        </View>
      )}

      {/* Active Folder Action Banner */}
      {activeFolder && (
        <View
          style={[
            styles.activeFolderBanner,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          <View style={styles.activeFolderLeft}>
            <View style={[styles.folderIconBox, { backgroundColor: palette.blueTint }]}>
              <Folder
                size={16}
                color={resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6'}
                strokeWidth={2.5}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                numberOfLines={1}
                style={{ color: palette.brandPrimary, fontFamily: FONTS.display, fontSize: 15 }}
              >
                {activeFolder.name}
              </Text>
              <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 11 }}>
                {filteredDecks.length} {filteredDecks.length === 1 ? 'quiz' : 'quizzes'} in this
                folder
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {activeFolderDecks.length > 0 && (
              <TactileButton
                label={`Quiz All (${activeFolderDecks.length})`}
                variant="accent"
                onPress={() => {
                  playClick();
                  const ids = activeFolderDecks.map((d) => d.id).join(',');
                  const title = encodeURIComponent(`${activeFolder.name} (All)`);
                  router.push(`/quiz/combined?decks=${encodeURIComponent(ids)}&title=${title}`);
                }}
                icon={<Play size={13} color="#FFFFFF" fill="#FFFFFF" />}
                style={{ flex: 1, minHeight: 38, paddingHorizontal: 10, paddingVertical: 6 }}
                textStyle={{ fontSize: 11 }}
              />
            )}
            <TactileButton
              label="Share"
              variant="blue"
              onPress={() => {
                playClick();
                setShareTarget({
                  kind: 'folder',
                  folder: activeFolder,
                  decks: activeFolderDecks,
                });
              }}
              icon={<Share2 size={13} color="#FFFFFF" strokeWidth={2.5} />}
              style={{ flex: 1, minHeight: 38, paddingHorizontal: 10, paddingVertical: 6 }}
              textStyle={{ fontSize: 11 }}
            />
            <TactileButton
              label="Add Quiz"
              variant="green"
              disabled={decksOutsideActiveFolder.length === 0}
              onPress={() => {
                playClick();
                setPickerSelectedIds([]);
                setShowAddToFolderModal(true);
              }}
              icon={<Plus size={14} color="#FFFFFF" strokeWidth={2.5} />}
              style={{ flex: 1, minHeight: 38, paddingHorizontal: 12, paddingVertical: 6 }}
              textStyle={{ fontSize: 11 }}
            />
          </View>
        </View>
      )}

      {/* Search + Filter + Layout + Multi-Select */}
      <View style={styles.searchRow}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: neutralBtnBg, borderColor: palette.swan },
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
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')}>
              <X size={15} color={palette.wolf} />
            </Pressable>
          )}
        </View>

        <Pressable
          onPress={() => {
            playClick();
            setShowFilters(true);
          }}
          style={[
            styles.filterBtn,
            {
              backgroundColor: activeFilterCount > 0 ? palette.blueTint : neutralBtnBg,
              borderColor: activeFilterCount > 0 ? palette.blue : palette.swan,
            },
          ]}
        >
          <SlidersHorizontal
            size={16}
            color={
              activeFilterCount > 0
                ? resolvedTheme === 'dark'
                  ? '#84D8FF'
                  : '#1899D6'
                : palette.eel
            }
            strokeWidth={2.5}
          />
          <Text
            style={{
              color:
                activeFilterCount > 0
                  ? resolvedTheme === 'dark'
                    ? '#84D8FF'
                    : '#1899D6'
                  : palette.eel,
              fontFamily: FONTS.bodyExtraBold,
              fontSize: 11,
              textTransform: 'uppercase',
            }}
          >
            Filter
          </Text>
          {activeFilterCount > 0 && (
            <View style={[styles.countBadge, { backgroundColor: palette.blue }]}>
              <Text style={{ color: '#FFFFFF', fontFamily: FONTS.bodyExtraBold, fontSize: 10 }}>
                {activeFilterCount}
              </Text>
            </View>
          )}
        </Pressable>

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
          style={{ width: 42, paddingHorizontal: 0, backgroundColor: neutralBtnBg }}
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
              color={
                selectMode
                  ? resolvedTheme === 'dark'
                    ? '#84D8FF'
                    : '#1899D6'
                  : palette.eel
              }
            />
          }
          style={{
            width: 42,
            paddingHorizontal: 0,
            ...(selectMode ? {} : { backgroundColor: neutralBtnBg }),
          }}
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
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <Text
                style={{
                  color: resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6',
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 12,
                }}
              >
                {selectedIds.length} SELECTED
              </Text>
              <Pressable
                onPress={() => {
                  playClick();
                  const visibleIds = filteredDecks.map((d) => d.id);
                  const all =
                    visibleIds.length > 0 &&
                    visibleIds.every((id) => selectedIds.includes(id));
                  setSelectedIds(all ? [] : visibleIds);
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: neutralBtnBg,
                  borderColor: palette.swan,
                  borderWidth: 2,
                  borderRadius: 10,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                }}
              >
                <View
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 4,
                    borderWidth: 1.5,
                    borderColor:
                      filteredDecks.length > 0 &&
                      filteredDecks.every((d) => selectedIds.includes(d.id))
                        ? '#1899D6'
                        : palette.hare,
                    backgroundColor:
                      filteredDecks.length > 0 &&
                      filteredDecks.every((d) => selectedIds.includes(d.id))
                        ? '#1CB0F6'
                        : 'transparent',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {filteredDecks.length > 0 &&
                    filteredDecks.every((d) => selectedIds.includes(d.id)) && (
                      <Check size={11} color="#FFFFFF" strokeWidth={3} />
                    )}
                </View>
                <Text
                  style={{
                    color: palette.brandPrimary,
                    fontFamily: FONTS.bodyExtraBold,
                    fontSize: 11,
                    textTransform: 'uppercase',
                  }}
                >
                  {filteredDecks.length > 0 &&
                  filteredDecks.every((d) => selectedIds.includes(d.id))
                    ? `Deselect All (${filteredDecks.length})`
                    : `Select All (${filteredDecks.length})`}
                </Text>
              </Pressable>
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

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <TactileButton
              label="Quiz Selected"
              variant="accent"
              disabled={selectedIds.length === 0}
              onPress={() => {
                playClick();
                const ids = selectedIds.join(',');
                const title = encodeURIComponent(`Selected Quizzes (${selectedIds.length})`);
                router.push(`/quiz/combined?decks=${encodeURIComponent(ids)}&title=${title}`);
              }}
              icon={<Play size={13} color="#FFFFFF" fill="#FFFFFF" />}
              style={{ flexGrow: 1, minHeight: 38 }}
              textStyle={{ fontSize: 11 }}
            />
            {folders.length > 0 && (
              <TactileButton
                disabled={selectedIds.length === 0}
                onPress={() => {
                  playClick();
                  setShowMoveModal(true);
                }}
                icon={<Folder size={16} color={palette.brandPrimary} />}
                style={{ width: 44, minHeight: 38, paddingHorizontal: 0, backgroundColor: neutralBtnBg }}
              />
            )}
            <TactileButton
              variant="danger"
              disabled={selectedIds.length === 0}
              onPress={() => {
                playClick();
                setPendingDelete({
                  ids: selectedIds,
                  title: `${selectedIds.length} deck(s)`,
                });
              }}
              icon={<Trash2 size={16} color="#FFFFFF" />}
              style={{ width: 44, minHeight: 38, paddingHorizontal: 0 }}
            />
          </View>
        </View>
      )}

      {/* Deck List */}
      {filteredDecks.length === 0 ? (
        <View
          style={[
            styles.emptyBox,
            { backgroundColor: palette.snow, borderColor: palette.swan },
          ]}
        >
          <Image
            source={require('../../assets/images/penguin-confused.png')}
            style={{ width: 80, height: 80 }}
            resizeMode="contain"
          />
          <Text style={{ color: palette.eel, fontFamily: FONTS.display, fontSize: 18 }}>
            {activeFolder
              ? `No quizzes in "${activeFolder.name}" yet`
              : 'No matching quizzes'}
          </Text>
          <Text style={{ color: palette.wolf, fontSize: 13, textAlign: 'center' }}>
            {activeFolder
              ? 'Add an existing quiz from your library or move decks here.'
              : activeFilterCount > 0 || query
              ? 'Try clearing your search or filter selections.'
              : 'Import a JSON or CSV file to start studying.'}
          </Text>
          {activeFolder && decksOutsideActiveFolder.length > 0 ? (
            <TactileButton
              label="Add Existing Quiz"
              variant="blue"
              onPress={() => {
                playClick();
                setPickerSelectedIds([]);
                setShowAddToFolderModal(true);
              }}
              icon={
                <Plus
                  size={15}
                  color={resolvedTheme === 'dark' ? '#84D8FF' : '#1899D6'}
                  strokeWidth={2.5}
                />
              }
              style={{ marginTop: 6 }}
            />
          ) : (activeFilterCount > 0 || query) ? (
            <TactileButton
              label="Clear Filters"
              variant="blue"
              onPress={() => {
                playClick();
                setQuery('');
                setTypeFilter('all');
                setStatusFilter('all');
                setSortOrder('updated_desc');
              }}
              style={{ marginTop: 6 }}
            />
          ) : null}
        </View>
      ) : (
        <View style={{ gap: 14 }}>
          <View style={{ gap: layout === 'list' ? 10 : 12 }}>
            {paginatedDecks.map((deck) => (
              <DeckCard
                key={deck.id}
                deck={deck}
                layout={layout}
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

          {totalPages > 1 && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderWidth: 2,
                borderColor: palette.swan,
                backgroundColor: palette.snow,
                borderRadius: 14,
                paddingHorizontal: 12,
                paddingVertical: 10,
              }}
            >
              <TactileButton
                label="Prev"
                disabled={safePage <= 1}
                onPress={() => {
                  playClick();
                  setPage((p) => Math.max(1, p - 1));
                }}
                icon={<ChevronLeft size={14} color={palette.eel} />}
                style={{ minHeight: 36, paddingHorizontal: 12 }}
                textStyle={{ fontSize: 11 }}
              />
              <Text
                style={{
                  color: palette.wolf,
                  fontFamily: FONTS.bodyExtraBold,
                  fontSize: 11,
                  textTransform: 'uppercase',
                }}
              >
                Page {safePage} of {totalPages}
              </Text>
              <TactileButton
                label="Next"
                disabled={safePage >= totalPages}
                onPress={() => {
                  playClick();
                  setPage((p) => Math.min(totalPages, p + 1));
                }}
                rightIcon={<ChevronRight size={14} color={palette.eel} />}
                style={{ minHeight: 36, paddingHorizontal: 12 }}
                textStyle={{ fontSize: 11 }}
              />
            </View>
          )}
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
                Filter Quizzes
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
                  { value: 'multiple_choice', label: 'MC' },
                  { value: 'identification', label: 'ID' },
                  { value: 'enumeration', label: 'Enum' },
                  { value: 'true_false', label: 'T/F' },
                  { value: 'modified_true_false', label: 'Mod T/F' },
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
                        color: active
                          ? resolvedTheme === 'dark'
                            ? '#84D8FF'
                            : '#1899D6'
                          : palette.wolf,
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

            <Text style={[styles.filterLabel, { color: palette.wolf }]}>Deck Status</Text>
            <View style={styles.filterWrap}>
              {(
                [
                  { value: 'all', label: 'All' },
                  { value: 'custom', label: 'Custom' },
                  { value: 'played', label: 'Played' },
                  { value: 'unplayed', label: 'Unplayed' },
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
                        backgroundColor: active ? palette.greenTint : palette.polar,
                        borderColor: active ? palette.green : palette.swan,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? palette.greenDark : palette.wolf,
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

            <Text style={[styles.filterLabel, { color: palette.wolf }]}>Sort Options</Text>
            <View style={styles.filterWrap}>
              {(
                [
                  { value: 'updated_desc', label: 'Date Updated' },
                  { value: 'created_desc', label: 'Date Created' },
                  { value: 'name_asc', label: 'Name (A–Z)' },
                  { value: 'name_desc', label: 'Name (Z–A)' },
                ] as { value: SortOrder; label: string }[]
              ).map((opt) => {
                const active = sortOrder === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => {
                      playClick();
                      setSortOrder(opt.value);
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
                        color: active
                          ? resolvedTheme === 'dark'
                            ? '#84D8FF'
                            : '#1899D6'
                          : palette.wolf,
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
                  setSortOrder('updated_desc');
                }}
                style={{ flex: 1, backgroundColor: neutralBtnBg }}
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

      {/* Add Existing Quiz to Folder Modal */}
      <Modal
        visible={showAddToFolderModal && Boolean(activeFolder)}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddToFolderModal(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setShowAddToFolderModal(false)}>
          <Pressable
            style={[
              styles.moveCard,
              { backgroundColor: palette.snow, borderColor: palette.swan, maxHeight: '80%' },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.selectTop}>
              <Text
                style={{
                  color: palette.brandPrimary,
                  fontFamily: FONTS.display,
                  fontSize: 18,
                  flex: 1,
                }}
              >
                Add Quizzes to &ldquo;{activeFolder?.name}&rdquo;
              </Text>
              <Pressable onPress={() => setShowAddToFolderModal(false)}>
                <X size={20} color={palette.wolf} />
              </Pressable>
            </View>

            <ScrollView style={{ maxHeight: 320 }} contentContainerStyle={{ gap: 8 }}>
              {decksOutsideActiveFolder.map((d) => {
                const picked = pickerSelectedIds.includes(d.id);
                return (
                  <Pressable
                    key={d.id}
                    onPress={() => {
                      playClick();
                      setPickerSelectedIds((prev) =>
                        prev.includes(d.id)
                          ? prev.filter((id) => id !== d.id)
                          : [...prev, d.id]
                      );
                    }}
                    style={[
                      styles.moveItem,
                      {
                        borderColor: picked ? palette.blue : palette.swan,
                        backgroundColor: picked ? palette.blueTint : palette.polar,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.pickCheck,
                        {
                          backgroundColor: picked ? palette.blue : palette.snow,
                          borderColor: picked ? palette.blue : palette.swan,
                        },
                      ]}
                    >
                      {picked && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        numberOfLines={1}
                        style={{ color: palette.eel, fontFamily: FONTS.bodyBold, fontSize: 13 }}
                      >
                        {d.title}
                      </Text>
                      <Text style={{ color: palette.wolf, fontFamily: FONTS.bodyBold, fontSize: 11 }}>
                        {d.questions.length} Qs
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.selectActions}>
              <TactileButton
                label="Cancel"
                onPress={() => setShowAddToFolderModal(false)}
                style={{ flex: 1, backgroundColor: neutralBtnBg }}
              />
              <TactileButton
                label={`Add (${pickerSelectedIds.length})`}
                variant="green"
                disabled={pickerSelectedIds.length === 0}
                onPress={async () => {
                  if (!activeFolder) return;
                  playClick();
                  await moveDecksToFolder(pickerSelectedIds, activeFolder.id);
                  setShowAddToFolderModal(false);
                  setPickerSelectedIds([]);
                  void refresh();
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
        heading={`Delete "${pendingDelete?.title ?? 'deck'}"?`}
        description="This will remove the selected quiz deck(s) from your local library."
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

      <ConfirmDeleteModal
        visible={Boolean(pendingDeleteFolder)}
        heading={`Delete "${pendingDeleteFolder?.name ?? 'folder'}"?`}
        description="Quizzes inside this folder will stay in your library and simply become unfiled."
        onCancel={() => setPendingDeleteFolder(null)}
        onConfirm={async () => {
          if (!pendingDeleteFolder) return;
          const id = pendingDeleteFolder.id;
          await deleteFolder(id);
          if (activeFolderId === id) setActiveFolderId(null);
          setPendingDeleteFolder(null);
        }}
      />

      <ShareModal target={shareTarget} onClose={() => setShareTarget(null)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 36, gap: 24 },
  headerBlock: { gap: 14, paddingBottom: 6 },
  headerBtns: { flexDirection: 'row', gap: 10 },
  newFolderCard: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  folderInput: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  twoCol: { flexDirection: 'row', gap: 8 },
  pillWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  folderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  folderPillGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 12,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 5,
    gap: 4,
  },
  folderPillMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  folderDeleteBtn: {
    width: 22,
    height: 22,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeFolderBanner: {
    gap: 10,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 16,
    padding: 12,
  },
  activeFolderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  folderIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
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
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 12,
    paddingHorizontal: 10,
    minHeight: 44,
  },
  countBadge: {
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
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
    borderBottomWidth: 4,
    borderRadius: 16,
    padding: 28,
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
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
  },
  pickCheck: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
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
