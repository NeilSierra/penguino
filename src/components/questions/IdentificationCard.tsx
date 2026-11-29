'use client';

import React, { useEffect, useRef } from 'react';

interface IdentificationCardProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  strictMode: boolean;
  disabled?: boolean;
  feedbackState?: 'correct' | 'wrong' | null;
}

export function IdentificationCard({
  value,
  onChange,
  onSubmit,
  strictMode,
  disabled = false,
  feedbackState = null,
}: IdentificationCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!disabled) {
      inputRef.current?.focus();
    }
  }, [disabled]);

  let borderClass =
    'border-[#E5E5E5] bg-[#F7F7F7] text-[#4B4B4B] focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]';
  if (feedbackState === 'correct') {
    borderClass = 'border-[#58CC02] bg-[#D7FFB8] text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]';
  } else if (feedbackState === 'wrong') {
    borderClass = 'border-[#FF4B4B] bg-[#FFDFE0] text-[#EA2B2B] animate-shake dark:bg-[#3B191B] dark:text-[#FF7A7A]';
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="text"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && value.trim() && !disabled) {
            e.preventDefault();
            e.stopPropagation();
            onSubmit();
          }
        }}
        placeholder="Type your answer here..."
        className={`w-full rounded-2xl border-2 px-5 py-4 text-lg font-bold outline-none transition-colors ${borderClass}`}
      />
      <p className="text-xs font-bold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
        {strictMode
          ? 'Strict checking ON — exact spelling & case required'
          : 'Lenient checking ON — minor typos & case differences forgiven'}
      </p>
    </div>
  );
}
