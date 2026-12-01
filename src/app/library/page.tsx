'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ConfirmDeleteModal } from '@/components/ConfirmDeleteModal';
import { DeckCard } from '@/components/DeckCard';
import {
  deleteDeck,
  deleteFolder,
  ensureStarterDeckSeeded,
  getAttempts,
  getDeckById,
  getFolders,
  getUserStats,
  moveDecksToFolder,
  saveDeck,
  saveFolder,
} from '@/lib/storage';
import { playClick } from '@/lib/soundEffects';
import type {
  QuestionType,
  QuizAttempt,
  QuizDeck,
  QuizFolder,
  UserStats,
} from '@/types/quiz';

type TypeFilter = 'all' | QuestionType;
type StatusFilter = 'all' | 'custom' | 'played' | 'unplayed';
type SortOrder = 'default' | 'name_asc' | 'name_desc';
const PAGE_SIZE = 10;

export default function LibraryPage() {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);
  const [decks, setDecks] = useState<QuizDeck[]>([]);
  const [folders, setFolders] = useState<QuizFolder[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [stats, setStats] = useState<UserStats>({
    bestStreak: 0,
    quizzesCompleted: 0,
  });

  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [showAddToFolderModal, setShowAddToFolderModal] = useState(false);
  const [pickerSelectedIds, setPickerSelectedIds] = useState<string[]>([]);

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('default');
  const [page, setPage] = useState(1);
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showMoveFolderMenu, setShowMoveFolderMenu] = useState(false);
  const [moveMenuPos, setMoveMenuPos] = useState<{ top: number; left: number } | null>(null);
  const moveFolderBtnRef = useRef<HTMLButtonElement>(null);
  const moveFolderMenuRef = useRef<HTMLDivElement>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    ids: string[];
    title: string;
  } | null>(null);
  const [pendingDeleteFolder, setPendingDeleteFolder] = useState<QuizFolder | null>(null);
  const [loaded, setLoaded] = useState(false);

  const refreshData = () => {
    setDecks(ensureStarterDeckSeeded());
    setFolders(getFolders());
    setAttempts(getAttempts());
    setStats(getUserStats());
    setLoaded(true);
  };

  useEffect(() => {
    refreshData();
    const handleDecksUpdated = () => refreshData();
    window.addEventListener('penguino:decks-updated', handleDecksUpdated);
    return () => window.removeEventListener('penguino:decks-updated', handleDecksUpdated);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!showFilters) return;
    const handleOutside = (e: MouseEvent) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(e.target as Node)) {
        setShowFilters(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowFilters(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [showFilters]);

  useEffect(() => {
    if (!showMoveFolderMenu) return;
    const updatePosition = () => {
      const rect = moveFolderBtnRef.current?.getBoundingClientRect();
      if (!rect) return;
      const menuWidth = 224;
      const left = Math.max(12, Math.min(rect.left, window.innerWidth - menuWidth - 12));
      const top = Math.min(rect.bottom + 8, window.innerHeight - 260);
      setMoveMenuPos({ top, left });
    };
    updatePosition();

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        moveFolderMenuRef.current &&
        !moveFolderMenuRef.current.contains(target) &&
        moveFolderBtnRef.current &&
        !moveFolderBtnRef.current.contains(target)
      ) {
        setShowMoveFolderMenu(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowMoveFolderMenu(false);
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [showMoveFolderMenu]);

  const activeFilterCount =
    (typeFilter !== 'all' ? 1 : 0) + (statusFilter !== 'all' ? 1 : 0);

  const handleCreateFolder = () => {
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    playClick();
    const folder: QuizFolder = {
      id: `folder-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      createdAt: new Date().toISOString(),
    };
    saveFolder(folder);
    setNewFolderName('');
    setCreatingFolder(false);
    setActiveFolderId(folder.id);
    refreshData();
  };

  const handleDeleteFolder = (folder: QuizFolder) => {
    playClick();
    setPendingDeleteFolder(folder);
  };

  const confirmDeleteFolder = () => {
    if (!pendingDeleteFolder) return;
    deleteFolder(pendingDeleteFolder.id);
    if (activeFolderId === pendingDeleteFolder.id) {
      setActiveFolderId(null);
    }
    setPendingDeleteFolder(null);
    refreshData();
  };

  const handleMoveToFolder = (deckId: string, folderId?: string) => {
    moveDecksToFolder([deckId], folderId);
    refreshData();
  };

  const handleDelete = (id: string, title: string) => {
    playClick();
    setPendingDelete({ ids: [id], title });
  };

  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    pendingDelete.ids.forEach((id) => deleteDeck(id));
    setSelectedIds((prev) => prev.filter((id) => !pendingDelete.ids.includes(id)));
    setPendingDelete(null);
    if (selectMode) setSelectMode(false);
    refreshData();
  };

  const handleUpdate = (id: string, title: string, description: string) => {
    const existing = getDeckById(id);
    if (!existing) return;
    saveDeck({
      ...existing,
      title,
      description: description || undefined,
    });
    refreshData();
  };

  const activeFolder = useMemo(
    () => folders.find((f) => f.id === activeFolderId) ?? null,
    [folders, activeFolderId]
  );

  const decksOutsideActiveFolder = useMemo(
    () =>
      activeFolderId
        ? decks.filter((d) => d.folderId !== activeFolderId)
        : [],
    [decks, activeFolderId]
  );

  const filteredDecks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = decks.filter((d) => {
      if (activeFolderId && d.folderId !== activeFolderId) {
        return false;
      }
      if (
        q &&
        !d.title.toLowerCase().includes(q) &&
        !(d.description?.toLowerCase().includes(q) ?? false)
      ) {
        return false;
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
    return list;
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

  const activeFolderDecks = useMemo(
    () => (activeFolderId ? decks.filter((d) => d.folderId === activeFolderId) : []),
    [activeFolderId, decks]
  );

  const hasActiveFilter =
    query.trim() !== '' ||
    typeFilter !== 'all' ||
    statusFilter !== 'all' ||
    sortOrder !== 'default';

  return (
    <AppShell stats={stats} recentAttempts={attempts}>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 border-b-2 border-[#E5E5E5] pb-5 dark:border-[#2B3F49] sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#E07B00] dark:text-[#FF9428] sm:text-3xl">
              Library ({decks.length})
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#777777] dark:text-[#9BB0BC]">
              Organize your quizzes into folders, search, and filter.
            </p>
          </div>
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
            <button
              type="button"
              onClick={() => {
                playClick();
                setCreatingFolder((prev) => !prev);
              }}
              className="tactile-btn inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#E5E5E5] bg-white px-2.5 text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#3F5783] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#84D8FF] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740] sm:px-3.5 sm:text-xs"
            >
              <FolderPlus className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>New Folder</span>
            </button>
            <Link
              href="/import"
              onClick={() => playClick()}
              className="tactile-btn inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-2.5 text-[11px] font-extrabold uppercase tracking-[0.04em] text-white shadow-[0_3px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012] dark:shadow-[0_3px_0_#8F460A] sm:px-4 sm:text-xs"
            >
              <Upload className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>Import Quiz</span>
            </Link>
          </div>
        </div>

        {/* Inline New Folder Creator */}
        {creatingFolder && (
          <div className="animate-pop flex flex-col gap-2 rounded-2xl border-2 border-[#84D8FF] bg-[#DDF4FF]/50 p-3 dark:border-[#1CB0F6] dark:bg-[#163447]/60 sm:flex-row sm:items-center">
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleCreateFolder();
                } else if (e.key === 'Escape') {
                  setCreatingFolder(false);
                }
              }}
              autoFocus
              placeholder="Folder name (e.g., Midterm Review)..."
              className="h-10 min-w-0 flex-1 rounded-xl border-2 border-[#E5E5E5] bg-white px-3.5 text-sm font-bold text-[#4B4B4B] outline-none focus:border-[#1CB0F6] dark:border-[#2B3F49] dark:bg-[#131F24] dark:text-[#F1F5F9]"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setCreatingFolder(false);
                  setNewFolderName('');
                }}
                className="min-h-[40px] rounded-xl border-2 border-[#E5E5E5] bg-white px-3.5 text-xs font-extrabold uppercase text-[#777777] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!newFolderName.trim()}
                onClick={handleCreateFolder}
                className="tactile-btn min-h-[40px] rounded-xl border-2 border-[#58A700] bg-[#58CC02] px-4 text-xs font-extrabold uppercase text-white shadow-[0_2px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_2px_0_#255C12]"
              >
                Create
              </button>
            </div>
          </div>
        )}

        {/* Folders Strip */}
        {folders.length > 0 && (
          <div className="space-y-2 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7]/60 p-3.5 dark:border-[#2B3F49] dark:bg-[#1C2C33]/50">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
              Folders
            </p>
            <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playClick();
                setActiveFolderId(null);
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.04em] transition-colors ${
                activeFolderId === null
                  ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]'
                  : 'border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:hover:bg-[#243740]'
              }`}
            >
              <span>All Quizzes ({decks.length})</span>
            </button>

            {folders.map((folder) => {
              const isActive = activeFolderId === folder.id;
              const count = decks.filter((d) => d.folderId === folder.id).length;
              return (
                <div
                  key={folder.id}
                  className={`inline-flex min-h-[38px] items-center overflow-hidden rounded-xl border-2 transition-colors ${
                    isActive
                      ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]'
                      : 'border-[#E5E5E5] bg-white text-[#4B4B4B] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#CBD5E1]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setActiveFolderId(isActive ? null : folder.id);
                    }}
                    className="flex min-w-0 items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold"
                  >
                    <Folder className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                    <span className="max-w-[140px] truncate sm:max-w-[200px]">{folder.name}</span>
                    <span className="shrink-0 opacity-70">({count})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteFolder(folder)}
                    aria-label={`Delete folder ${folder.name}`}
                    title="Delete folder"
                    className={`flex items-center justify-center self-stretch border-l px-2.5 transition-colors hover:bg-[#FFDFE0] hover:text-[#EA2B2B] dark:hover:bg-[#3B191B] dark:hover:text-[#FF7A7A] ${
                      isActive
                        ? 'border-[#84D8FF] text-[#1899D6] dark:border-[#1CB0F6]/40 dark:text-[#84D8FF]'
                        : 'border-[#E5E5E5] text-[#777777] dark:border-[#2B3F49] dark:text-[#9BB0BC]'
                    }`}
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </button>
                </div>
              );
            })}
            </div>
          </div>
        )}

        {/* Active Folder Banner with Quiz All + Add Quiz CTAs */}
        {activeFolder && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3.5 dark:border-[#2B3F49] dark:bg-[#1C2C33]">
            <div className="flex items-center gap-2 text-sm font-bold text-[#3F5783] dark:text-[#84D8FF]">
              <Folder className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>{activeFolder.name}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {activeFolderDecks.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    const ids = activeFolderDecks.map((d) => d.id).join(',');
                    const title = encodeURIComponent(`${activeFolder.name} (All)`);
                    router.push(`/quiz/combined?decks=${encodeURIComponent(ids)}&title=${title}`);
                  }}
                  className="tactile-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.04em] text-white shadow-[0_2px_0_#D9730D] dark:border-[#8F460A] dark:bg-[#BA6012]"
                >
                  <Play className="h-3.5 w-3.5 fill-white" />
                  <span>Quiz All ({activeFolderDecks.length})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setPickerSelectedIds([]);
                  setShowAddToFolderModal(true);
                }}
                className="tactile-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border-2 border-[#58A700] bg-[#58CC02] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.04em] text-white shadow-[0_2px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_2px_0_#255C12]"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={3} />
                <span>Add Quiz</span>
              </button>
            </div>
          </div>
        )}

        {/* Search, Filter, Layout & Select Controls */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#AFAFAF] dark:text-[#637985]"
              strokeWidth={2.5}
            />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search decks... (press /)"
              className="h-11 w-full rounded-xl border-2 border-[#E5E5E5] bg-white pl-10 pr-4 text-sm font-semibold text-[#4B4B4B] placeholder-[#AFAFAF] outline-none transition-colors focus:border-[#1CB0F6] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:placeholder-[#637985]"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 sm:flex sm:shrink-0 sm:items-center">
            <div ref={filterMenuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowFilters((prev) => !prev);
                }}
                aria-expanded={showFilters}
                className={`tactile-btn flex h-11 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 px-2.5 text-[11px] font-extrabold uppercase tracking-[0.04em] sm:w-auto sm:px-3.5 sm:text-xs ${
                  activeFilterCount > 0 || showFilters
                    ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] shadow-[0_3px_0_#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                    : 'border-[#E5E5E5] bg-white text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#1899D6] px-1 text-[10px] font-extrabold text-white dark:bg-[#1CB0F6] dark:text-[#131F24]">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {showFilters && (
                <div className="animate-pop absolute left-0 top-full z-20 mt-2 w-[min(18rem,calc(100vw-2rem))] space-y-4 rounded-2xl border-2 border-[#E5E5E5] bg-white p-4 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49] sm:left-auto sm:right-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-[0.05em] text-[#3F5783] dark:text-[#84D8FF]">
                    Filter Decks
                  </span>
                  <button
                    type="button"
                    disabled={activeFilterCount === 0}
                    onClick={() => {
                      playClick();
                      setTypeFilter('all');
                      setStatusFilter('all');
                    }}
                    className="min-h-[32px] px-2 text-xs font-extrabold text-[#1899D6] hover:underline disabled:cursor-not-allowed disabled:opacity-40 disabled:no-underline dark:text-[#84D8FF]"
                  >
                    Reset
                  </button>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
                    Question Type
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { value: 'all', label: 'All' },
                        { value: 'multiple_choice', label: 'MC' },
                        { value: 'identification', label: 'ID' },
                        { value: 'enumeration', label: 'Enum' },
                        { value: 'true_false', label: 'T/F' },
                        { value: 'modified_true_false', label: 'Mod T/F' },
                      ] as const
                    ).map((opt) => {
                      const active = typeFilter === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            playClick();
                            setTypeFilter(opt.value);
                          }}
                          className={`min-h-[36px] rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.04em] transition-colors ${
                            active
                              ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]'
                              : 'border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:hover:bg-[#243740]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
                    Sort by Name
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { value: 'default', label: 'Default' },
                        { value: 'name_asc', label: 'Name (A–Z)' },
                        { value: 'name_desc', label: 'Name (Z–A)' },
                      ] as const
                    ).map((opt) => {
                      const active = sortOrder === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            playClick();
                            setSortOrder(opt.value);
                          }}
                          className={`min-h-[36px] rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.04em] transition-colors ${
                            active
                              ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]'
                              : 'border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:hover:bg-[#243740]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
                    Deck Status
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { value: 'all', label: 'All' },
                        { value: 'custom', label: 'Custom' },
                        { value: 'played', label: 'Played' },
                        { value: 'unplayed', label: 'Unplayed' },
                      ] as const
                    ).map((opt) => {
                      const active = statusFilter === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            playClick();
                            setStatusFilter(opt.value);
                          }}
                          className={`min-h-[36px] rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.04em] transition-colors ${
                            active
                              ? 'border-[#58CC02] bg-[#D7FFB8] text-[#58A700] dark:border-[#36821B] dark:bg-[#1F3A14] dark:text-[#89E219]'
                              : 'border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:hover:bg-[#243740]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
                    Sort by Name
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { value: 'default', label: 'Default' },
                        { value: 'name_asc', label: 'Name (A–Z)' },
                        { value: 'name_desc', label: 'Name (Z–A)' },
                      ] as const
                    ).map((opt) => {
                      const active = sortOrder === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            playClick();
                            setSortOrder(opt.value);
                          }}
                          className={`min-h-[36px] rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.04em] transition-colors ${
                            active
                              ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]'
                              : 'border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC] dark:hover:bg-[#243740]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

            <button
              type="button"
              onClick={() => {
                playClick();
                setLayout((prev) => (prev === 'grid' ? 'list' : 'grid'));
              }}
              aria-label={layout === 'grid' ? 'Switch to list view' : 'Switch to grid view'}
              title={layout === 'grid' ? 'Switch to List view' : 'Switch to Grid view'}
              className="tactile-btn flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border-2 border-[#E5E5E5] bg-white px-3 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740] sm:w-11 sm:px-0"
            >
              {layout === 'grid' ? (
                <>
                  <List className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  <span className="sm:hidden">List</span>
                </>
              ) : (
                <>
                  <LayoutGrid className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  <span className="sm:hidden">Grid</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                setSelectMode((prev) => {
                  if (prev) setSelectedIds([]);
                  return !prev;
                });
              }}
              aria-label={selectMode ? 'Exit multi-select' : 'Select multiple decks'}
              aria-pressed={selectMode}
              title={selectMode ? 'Exit multi-select' : 'Select multiple decks'}
              className={`tactile-btn flex h-11 w-full items-center justify-center rounded-xl border-2 text-xs font-extrabold uppercase tracking-[0.04em] sm:w-11 sm:px-0 ${
                selectMode
                  ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] shadow-[0_3px_0_#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF]'
                  : 'border-[#E5E5E5] bg-white text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]'
              }`}
            >
              <CheckSquare className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Multi-Select Bulk Action Bar */}
        {selectMode && (
          <div className="animate-pop flex flex-col gap-2.5 rounded-2xl border-2 border-[#84D8FF] bg-[#DDF4FF]/60 p-3 dark:border-[#1CB0F6] dark:bg-[#163447]/70 sm:px-4 sm:py-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-2.5">
                <span className="whitespace-nowrap text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#1899D6] dark:text-[#84D8FF] sm:text-xs">
                  {selectedIds.length} selected
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    const visibleIds = filteredDecks.map((d) => d.id);
                    const allSelected =
                      visibleIds.length > 0 &&
                      visibleIds.every((id) => selectedIds.includes(id));
                    setSelectedIds(allSelected ? [] : visibleIds);
                  }}
                  className="tactile-btn inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#3F5783] shadow-[0_2px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#84D8FF] dark:shadow-[0_2px_0_#2B3F49] dark:hover:bg-[#243740]"
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded border-2 ${
                      filteredDecks.length > 0 &&
                      filteredDecks.every((d) => selectedIds.includes(d.id))
                        ? 'border-[#1899D6] bg-[#1CB0F6] text-white'
                        : 'border-[#AFAFAF] bg-transparent'
                    }`}
                  >
                    {filteredDecks.length > 0 &&
                      filteredDecks.every((d) => selectedIds.includes(d.id)) && (
                        <Check className="h-3 w-3" strokeWidth={3} />
                      )}
                  </span>
                  <span>
                    {filteredDecks.length > 0 &&
                    filteredDecks.every((d) => selectedIds.includes(d.id))
                      ? `Deselect All (${filteredDecks.length})`
                      : `Select All (${filteredDecks.length})`}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowMoveFolderMenu(false);
                  setSelectMode(false);
                  setSelectedIds([]);
                }}
                aria-label="Cancel selection"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#777777] hover:bg-white/60 dark:text-[#9BB0BC] dark:hover:bg-[#131F24]/60 lg:hidden"
              >
                <X className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <button
                type="button"
                disabled={selectedIds.length === 0}
                onClick={() => {
                  playClick();
                  const ids = selectedIds.join(',');
                  const title = encodeURIComponent(`Selected Quizzes (${selectedIds.length})`);
                  router.push(`/quiz/combined?decks=${encodeURIComponent(ids)}&title=${title}`);
                }}
                className="tactile-btn inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#D9730D] bg-[#FF9428] px-3 py-2 text-xs font-extrabold uppercase tracking-[0.04em] text-white shadow-[0_2px_0_#D9730D] disabled:opacity-50 dark:border-[#8F460A] dark:bg-[#BA6012]"
              >
                <Play className="h-3.5 w-3.5 fill-white" />
                <span>Quiz Selected</span>
              </button>
              {folders.length > 0 && (
                <>
                  <button
                    ref={moveFolderBtnRef}
                    type="button"
                    disabled={selectedIds.length === 0}
                    onClick={() => {
                      playClick();
                      setShowMoveFolderMenu((prev) => !prev);
                    }}
                    aria-label="Move to Folder"
                    title="Move to Folder"
                    aria-expanded={showMoveFolderMenu}
                    aria-haspopup="menu"
                    className="tactile-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white text-[#3F5783] shadow-[0_2px_0_#E5E5E5] hover:bg-[#F7F7F7] disabled:opacity-50 dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#84D8FF] dark:shadow-[0_2px_0_#2B3F49] dark:hover:bg-[#243740]"
                  >
                    <Folder className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  </button>

                  {showMoveFolderMenu && moveMenuPos && (
                    <div
                      ref={moveFolderMenuRef}
                      role="menu"
                      style={{ top: moveMenuPos.top, left: moveMenuPos.left }}
                      className="animate-pop fixed z-50 max-h-60 w-56 overflow-y-auto rounded-2xl border-2 border-[#E5E5E5] bg-white p-1.5 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49]"
                    >
                      {folders.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            playClick();
                            moveDecksToFolder(selectedIds, f.id);
                            setShowMoveFolderMenu(false);
                            setSelectedIds([]);
                            setSelectMode(false);
                            refreshData();
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-[#4B4B4B] transition-colors hover:bg-[#DDF4FF] hover:text-[#1899D6] dark:text-[#F1F5F9] dark:hover:bg-[#163447] dark:hover:text-[#84D8FF]"
                        >
                          <Folder className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                          <span className="truncate">{f.name}</span>
                        </button>
                      ))}
                      <div className="my-1 border-t border-[#E5E5E5] dark:border-[#2B3F49]" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          playClick();
                          moveDecksToFolder(selectedIds, undefined);
                          setShowMoveFolderMenu(false);
                          setSelectedIds([]);
                          setSelectMode(false);
                          refreshData();
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-[#777777] transition-colors hover:bg-[#F7F7F7] hover:text-[#4B4B4B] dark:text-[#9BB0BC] dark:hover:bg-[#1C2C33] dark:hover:text-[#F1F5F9]"
                      >
                        <X className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                        <span>Unfile (No folder)</span>
                      </button>
                    </div>
                  )}
                </>
              )}

              <button
                type="button"
                disabled={selectedIds.length === 0}
                onClick={() => {
                  playClick();
                  setPendingDelete({
                    ids: selectedIds,
                    title: `${selectedIds.length} decks`,
                  });
                }}
                aria-label={`Delete ${selectedIds.length} selected`}
                title="Delete selected"
                className="tactile-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#EA2B2B] bg-[#FF4B4B] text-white shadow-[0_2px_0_#EA2B2B] disabled:opacity-50 dark:border-[#8F2424] dark:bg-[#BD3535] dark:shadow-[0_2px_0_#8F2424]"
              >
                <Trash2 className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowMoveFolderMenu(false);
                  setSelectMode(false);
                  setSelectedIds([]);
                }}
                aria-label="Cancel selection"
                className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#777777] hover:bg-white/60 dark:text-[#9BB0BC] dark:hover:bg-[#131F24]/60 lg:flex"
              >
                <X className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        )}

        {!loaded ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-44 animate-pulse rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33]"
              />
            ))}
          </div>
        ) : filteredDecks.length === 0 ? (
          <div className="tactile-card flex flex-col items-center justify-center p-10 text-center">
            <img
              src="/images/penguin-confused.png"
              alt="Confused Penguino"
              className="mb-3 h-20 w-20 object-contain"
            />
            <h2 className="font-display text-xl font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
              {activeFolder
                ? `No quizzes in "${activeFolder.name}" yet`
                : decks.length === 0
                ? 'No quiz decks yet'
                : 'No matching decks'}
            </h2>
            <p className="mt-1 max-w-sm text-sm font-medium text-[#777777] dark:text-[#9BB0BC]">
              {activeFolder
                ? 'Click "Add Quiz" above to add existing quizzes to this folder.'
                : decks.length === 0
                ? 'Import a JSON or CSV file to start building your study library.'
                : 'Try adjusting your search or filter pills.'}
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setQuery('');
                  setTypeFilter('all');
                  setStatusFilter('all');
                  setSortOrder('default');
                }}
                className="mt-4 min-h-[40px] rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-[0.04em] text-[#3F5783] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#84D8FF]"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div
              className={
                layout === 'grid'
                  ? 'grid gap-4 sm:grid-cols-2'
                  : 'flex flex-col gap-3'
              }
            >
              {paginatedDecks.map((deck) => (
                <DeckCard
                  key={deck.id}
                  deck={deck}
                  layout={layout}
                  selectable={selectMode}
                  selected={selectedIds.includes(deck.id)}
                  folders={folders}
                  onMoveToFolder={handleMoveToFolder}
                  onToggleSelect={toggleSelectId}
                  onDelete={handleDelete}
                  onUpdate={handleUpdate}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#E5E5E5] bg-white px-4 py-3 dark:border-[#2B3F49] dark:bg-[#131F24]">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => {
                    playClick();
                    setPage((p) => Math.max(1, p - 1));
                  }}
                  className="tactile-btn inline-flex min-h-[38px] items-center gap-1 rounded-xl border-2 border-[#E5E5E5] bg-white px-3 text-xs font-extrabold uppercase text-[#4B4B4B] disabled:opacity-45 dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Prev</span>
                </button>
                <span className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
                  Page {safePage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => {
                    playClick();
                    setPage((p) => Math.min(totalPages, p + 1));
                  }}
                  className="tactile-btn inline-flex min-h-[38px] items-center gap-1 rounded-xl border-2 border-[#E5E5E5] bg-white px-3 text-xs font-extrabold uppercase text-[#4B4B4B] disabled:opacity-45 dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9]"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Existing Quizzes to Folder Modal */}
      {showAddToFolderModal && activeFolder && (
        <div
          onClick={() => setShowAddToFolderModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#042C60]/55 p-4 backdrop-blur-[2px]"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="animate-pop flex max-h-[85vh] w-full max-w-md flex-col rounded-[20px] border-2 border-[#E5E5E5] bg-white p-6 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49]"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#3F5783] dark:text-[#84D8FF]">
                Add Quizzes to &ldquo;{activeFolder.name}&rdquo;
              </h2>
              <button
                type="button"
                onClick={() => setShowAddToFolderModal(false)}
                aria-label="Close"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#777777] hover:bg-[#F7F7F7] dark:text-[#9BB0BC] dark:hover:bg-[#1C2C33]"
              >
                <X className="h-5 w-5" strokeWidth={2.5} />
              </button>
            </div>

            {decksOutsideActiveFolder.length === 0 ? (
              <p className="py-6 text-center text-sm font-medium text-[#777777] dark:text-[#9BB0BC]">
                All of your quizzes are already in this folder.
              </p>
            ) : (
              <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
                {decksOutsideActiveFolder.map((d) => {
                  const checked = pickerSelectedIds.includes(d.id);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        playClick();
                        setPickerSelectedIds((prev) =>
                          checked
                            ? prev.filter((id) => id !== d.id)
                            : [...prev, d.id]
                        );
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl border-2 px-3.5 py-3 text-left transition-colors ${
                        checked
                          ? 'border-[#1CB0F6] bg-[#DDF4FF]/60 dark:bg-[#163447]'
                          : 'border-[#E5E5E5] bg-white hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:hover:bg-[#243740]'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 ${
                          checked
                            ? 'border-[#1CB0F6] bg-[#1CB0F6] text-white'
                            : 'border-[#AFAFAF] bg-transparent'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#4B4B4B] dark:text-[#F1F5F9]">
                          {d.title}
                        </p>
                        <p className="text-xs font-semibold text-[#777777] dark:text-[#9BB0BC]">
                          {d.questions.length} Qs
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowAddToFolderModal(false);
                }}
                className="tactile-btn rounded-xl border-2 border-[#E5E5E5] bg-white py-2.5 text-xs font-extrabold uppercase text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={pickerSelectedIds.length === 0}
                onClick={() => {
                  playClick();
                  moveDecksToFolder(pickerSelectedIds, activeFolder.id);
                  setShowAddToFolderModal(false);
                  refreshData();
                }}
                className="tactile-btn rounded-xl border-2 border-[#58A700] bg-[#58CC02] py-2.5 text-xs font-extrabold uppercase text-white shadow-[0_3px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_3px_0_#255C12]"
              >
                Add ({pickerSelectedIds.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingDelete && (
        <ConfirmDeleteModal
          title={pendingDelete.title}
          count={pendingDelete.ids.length}
          onCancel={() => setPendingDelete(null)}
          onConfirm={confirmDelete}
        />
      )}

      {pendingDeleteFolder && (
        <ConfirmDeleteModal
          title={pendingDeleteFolder.name}
          heading={`Delete "${pendingDeleteFolder.name}" folder?`}
          description="This will remove the folder. Any quizzes inside will stay in your Library."
          onCancel={() => setPendingDeleteFolder(null)}
          onConfirm={confirmDeleteFolder}
        />
      )}
    </AppShell>
  );
}
