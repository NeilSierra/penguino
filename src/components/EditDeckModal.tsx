'use client';

import React, { useEffect, useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import { playClick } from '@/lib/soundEffects';

interface EditDeckModalProps {
  initialTitle: string;
  initialDescription?: string;
  onCancel: () => void;
  onSave: (title: string, description: string) => void;
}

export function EditDeckModal({
  initialTitle,
  initialDescription = '',
  onCancel,
  onSave,
}: EditDeckModalProps) {
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  const handleSave = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    playClick();
    onSave(trimmed, description.trim());
  };

  return (
    <div
      onClick={onCancel}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#042C60]/55 p-4 backdrop-blur-[2px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-deck-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-pop w-full max-w-md rounded-[20px] border-2 border-[#E5E5E5] bg-white p-4 shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49] sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF4FF] text-[#1899D6] dark:bg-[#163447] dark:text-[#84D8FF]">
              <Pencil className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <h2
              id="edit-deck-modal-title"
              className="font-display text-xl font-bold text-[#3F5783] dark:text-[#84D8FF]"
            >
              Edit Quiz Deck
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              playClick();
              onCancel();
            }}
            aria-label="Close edit modal"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#777777] hover:bg-[#F7F7F7] dark:text-[#9BB0BC] dark:hover:bg-[#1C2C33]"
          >
            <X className="h-5 w-5" strokeWidth={2.5} />
          </button>
        </div>

        <div className="space-y-3.5">
          <div>
            <label
              htmlFor="edit-deck-title"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
            >
              Quiz Title
            </label>
            <input
              id="edit-deck-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSave();
                }
              }}
              autoFocus
              placeholder="Quiz title..."
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3.5 py-2.5 text-sm font-bold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
            />
          </div>

          <div>
            <label
              htmlFor="edit-deck-description"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] dark:text-[#F1F5F9]"
            >
              Description (Optional)
            </label>
            <textarea
              id="edit-deck-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a short description..."
              className="w-full resize-none rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3.5 py-2.5 text-sm font-semibold text-[#4B4B4B] outline-none transition-colors focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]"
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              playClick();
              onCancel();
            }}
            className="tactile-btn whitespace-nowrap rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!title.trim()}
            onClick={handleSave}
            className="tactile-btn inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#58A700] bg-[#58CC02] px-3 py-2.5 text-xs font-extrabold uppercase tracking-[0.04em] text-white shadow-[0_3px_0_#58A700] dark:border-[#255C12] dark:bg-[#36821B] dark:shadow-[0_3px_0_#255C12]"
          >
            <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Save</span>
          </button>
        </div>
      </div>
    </div>
  );
}
