'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, Folder, Layers, Pencil, Play, Settings, Share2, Trash2 } from 'lucide-react';
import { playClick } from '@/lib/soundEffects';
import type { Question, QuizDeck, QuizFolder } from '@/types/quiz';
import { EditDeckModal } from './EditDeckModal';
import { ShareModal } from './ShareModal';

interface DeckCardProps {
  deck: QuizDeck;
  layout?: 'grid' | 'list';
  selectable?: boolean;
  selected?: boolean;
  folders?: QuizFolder[];
  onMoveToFolder?: (deckId: string, folderId?: string) => void;
  onToggleSelect?: (id: string) => void;
  onDelete?: (id: string, title: string) => void;
  onUpdate?: (id: string, title: string, description: string, questions?: Question[]) => void;
  onUpdated?: (deck: QuizDeck) => void;
}

export function DeckCard({
  deck,
  layout = 'grid',
  selectable = false,
  selected = false,
  folders = [],
  onMoveToFolder,
  onToggleSelect,
  onDelete,
  onUpdate,
  onUpdated,
}: DeckCardProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  const isList = layout === 'list';

  const badges = (
    <div className="flex min-w-0 flex-wrap gap-1.5 text-[11px] font-extrabold uppercase">
      <span className="rounded-full bg-[#F7F7F7] px-2.5 py-0.5 text-[#4B4B4B] dark:bg-[#1C2C33] dark:text-[#CBD5E1]">
        {deck.questions.length} Qs
      </span>
      {deck.bestScore !== undefined && (
        <span className="rounded-full bg-[#D7FFB8] px-2.5 py-0.5 text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]">
          Best: {deck.bestScore}%
        </span>
      )}
    </div>
  );

  const reviewButton = (
    <Link
      href={`/quiz/${deck.id}?mode=review`}
      onClick={() => playClick()}
      aria-label={`Review ${deck.title} flashcards`}
      title="Review Flashcards"
      className="tactile-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] shadow-[0_3px_0_#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF] sm:h-10 sm:w-10"
    >
      <Layers className="h-4 w-4" strokeWidth={2.5} />
    </Link>
  );

  const playButton = (
    <Link
      href={`/quiz/${deck.id}`}
      onClick={() => playClick()}
      aria-label={`Play ${deck.title}`}
      title="Play Quiz"
      className="tactile-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#58A700] bg-[#58CC02] text-white shadow-[0_3px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_3px_0_#255C12] sm:h-10 sm:w-10"
    >
      <Play className="h-4 w-4 translate-x-[1px] fill-white" />
    </Link>
  );

  const hasSettings = true;

  const settingsButton = hasSettings ? (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => {
          playClick();
          setMenuOpen((prev) => !prev);
        }}
        aria-label={`Settings for ${deck.title}`}
        aria-expanded={menuOpen}
        title="Deck settings"
        className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors sm:h-10 sm:w-10 ${
          menuOpen
            ? 'bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]'
            : 'text-[#AFAFAF] hover:bg-[#F7F7F7] hover:text-[#4B4B4B] dark:hover:bg-[#1C2C33] dark:hover:text-[#F1F5F9]'
        }`}
      >
        <Settings className="h-4 w-4" strokeWidth={2.5} />
      </button>

      {menuOpen && (
        <div className="animate-pop absolute right-0 top-full z-20 mt-1.5 w-48 overflow-hidden rounded-xl border-2 border-[#E5E5E5] bg-white p-1.5 shadow-[0_4px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_4px_0_#2B3F49]">
          <button
            type="button"
            onClick={() => {
              playClick();
              setMenuOpen(false);
              setSharing(true);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] transition-colors hover:bg-[#DDF4FF] hover:text-[#1899D6] dark:text-[#F1F5F9] dark:hover:bg-[#163447] dark:hover:text-[#84D8FF]"
          >
            <Share2 className="h-3.5 w-3.5" strokeWidth={2.5} />
            <span>Share</span>
          </button>
          {(onUpdate || onUpdated) && (
            <button
              type="button"
              onClick={() => {
                playClick();
                setMenuOpen(false);
                setEditing(true);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] transition-colors hover:bg-[#DDF4FF] hover:text-[#1899D6] dark:text-[#F1F5F9] dark:hover:bg-[#163447] dark:hover:text-[#84D8FF]"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span>Edit</span>
            </button>
          )}
          {onMoveToFolder && folders.length > 0 && (
            <div className="my-1 border-y border-[#E5E5E5] py-1 dark:border-[#2B3F49]">
              <p className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.05em] text-[#777777] dark:text-[#9BB0BC]">
                Folder
              </p>
              {folders.map((folder) => {
                const inFolder = deck.folderId === folder.id;
                return (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => {
                      playClick();
                      setMenuOpen(false);
                      onMoveToFolder(deck.id, inFolder ? undefined : folder.id);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold transition-colors ${
                      inFolder
                        ? 'bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]'
                        : 'text-[#4B4B4B] hover:bg-[#F7F7F7] dark:text-[#CBD5E1] dark:hover:bg-[#1C2C33]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Folder className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                      <span className="truncate">{folder.name}</span>
                    </span>
                    {inFolder && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onDelete(deck.id, deck.title);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-extrabold uppercase tracking-[0.04em] text-[#EA2B2B] transition-colors hover:bg-[#FFDFE0] dark:text-[#FF7A7A] dark:hover:bg-[#3B191B]"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span>Delete</span>
            </button>
          )}
        </div>
      )}
    </div>
  ) : null;

  const selectCheckbox = selectable ? (
    <span
      aria-hidden="true"
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-colors ${
        selected
          ? 'border-[#1CB0F6] bg-[#1CB0F6] text-white'
          : 'border-[#E5E5E5] bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33]'
      }`}
    >
      {selected && <Check className="h-4 w-4" strokeWidth={3} />}
    </span>
  ) : null;

  const cardSelectionProps = selectable
    ? {
        role: 'checkbox' as const,
        'aria-checked': selected,
        tabIndex: 0,
        onClick: () => {
          playClick();
          onToggleSelect?.(deck.id);
        },
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            playClick();
            onToggleSelect?.(deck.id);
          }
        },
      }
    : {};

  const selectionRing =
    selectable && selected
      ? '!border-[#1CB0F6] ring-2 ring-[#1CB0F6]/30'
      : selectable
      ? 'cursor-pointer hover:border-[#84D8FF] dark:hover:border-[#1CB0F6]'
      : '';

  return (
    <>
      {isList ? (
        <div
          {...cardSelectionProps}
          className={`tactile-card flex w-full min-w-0 flex-col gap-2.5 px-3.5 py-3 transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4 ${selectionRing}`}
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {selectCheckbox}
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="line-clamp-2 break-words font-display text-base font-bold leading-snug text-[#3F5783] dark:text-[#84D8FF] sm:truncate">
                  {deck.title}
                </h3>
              </div>
              {deck.description && (
                <p className="truncate text-xs font-medium text-[#777777] dark:text-[#9BB0BC]">
                  {deck.description}
                </p>
              )}
              <div className="pt-0.5">{badges}</div>
            </div>
          </div>

          {!selectable && (
            <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
              {settingsButton}
              {reviewButton}
              {playButton}
            </div>
          )}
        </div>
      ) : (
        <div
          {...cardSelectionProps}
          className={`tactile-card flex min-w-0 flex-col justify-between gap-3.5 p-5 transition-colors ${selectionRing}`}
        >
          <div className="flex min-w-0 items-start justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-1">
              <h3 className="break-words font-display text-lg font-bold leading-snug text-[#3F5783] dark:text-[#84D8FF]">
                {deck.title}
              </h3>
              {deck.description && (
                <p className="line-clamp-2 break-words text-xs font-medium leading-relaxed text-[#777777] dark:text-[#9BB0BC]">
                  {deck.description}
                </p>
              )}
            </div>
            {selectable ? selectCheckbox : null}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[#E5E5E5] pt-3 dark:border-[#2B3F49]">
            {badges}
            {!selectable && (
              <div className="flex shrink-0 items-center gap-1.5">
                {settingsButton}
                {reviewButton}
                {playButton}
              </div>
            )}
          </div>
        </div>
      )}

      {editing && (onUpdate || onUpdated) && (
        <EditDeckModal
          deck={deck}
          onCancel={() => setEditing(false)}
          onSaved={(updatedDeck) => {
            onUpdated?.(updatedDeck);
            if (!onUpdated && onUpdate) {
              onUpdate(
                updatedDeck.id,
                updatedDeck.title,
                updatedDeck.description ?? '',
                updatedDeck.questions
              );
            }
            setEditing(false);
          }}
        />
      )}

      <ShareModal
        target={sharing ? { kind: 'deck', deck } : null}
        onClose={() => setSharing(false)}
      />
    </>
  );
}
