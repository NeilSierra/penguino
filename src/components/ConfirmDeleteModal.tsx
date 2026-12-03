'use client';

import React, { useEffect } from 'react';
import { Trash2, X } from 'lucide-react';
import { playClick } from '@/lib/soundEffects';

interface ConfirmDeleteModalProps {
  title: string;
  heading?: string;
  count?: number;
  description?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteModal({
  title,
  heading,
  count,
  description,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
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

  return (
    <div
      onClick={onCancel}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#042C60]/55 p-4 backdrop-blur-[2px]"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-pop w-full max-w-sm rounded-[20px] border-2 border-[#E5E5E5] bg-white p-6 text-center shadow-[0_6px_0_#E5E5E5] dark:border-[#2B3F49] dark:bg-[#131F24] dark:shadow-[0_6px_0_#2B3F49]"
      >
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFDFE0] text-[#EA2B2B] dark:bg-[#3B191B] dark:text-[#FF7A7A]">
          <Trash2 className="h-6 w-6" strokeWidth={2.5} />
        </div>

        <h2
          id="delete-modal-title"
          className="break-words font-display text-xl font-bold text-[#3F5783] dark:text-[#84D8FF]"
        >
          {heading
            ? heading
            : count && count > 1
            ? `Delete ${count} quiz decks?`
            : <>Delete &ldquo;{title}&rdquo;?</>}
        </h2>
        <p className="mt-1.5 text-sm font-medium text-[#777777] dark:text-[#9BB0BC]">
          {description ??
            (count && count > 1
              ? 'This will permanently remove the selected quiz decks from your local library.'
              : 'This will permanently remove the quiz deck from your local library.')}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              playClick();
              onCancel();
            }}
            className="tactile-btn inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#E5E5E5] bg-white py-2.5 text-xs font-extrabold uppercase tracking-[0.05em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]"
          >
            <X className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Cancel</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              onConfirm();
            }}
            className="tactile-btn inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#EA2B2B] bg-[#FF4B4B] py-2.5 text-xs font-extrabold uppercase tracking-[0.05em] text-white shadow-[0_3px_0_#EA2B2B] dark:border-[#8F2424] dark:bg-[#BD3535] dark:shadow-[0_3px_0_#8F2424]"
          >
            <Trash2 className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
}
