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
    'border-[#E5E5E5] bg-[#F7F7F7] text-[#4B4B4B] focus:border-[#1CB0F6] focus:bg-white';
  if (feedbackState === 'correct') {
    borderClass = 'border-[#58CC02] bg-[#D7FFB8] text-[#58A700]';
  } else if (feedbackState === 'wrong') {
    borderClass = 'border-[#FF4B4B] bg-[#FFDFE0] text-[#EA2B2B] animate-shake';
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
            onSubmit();
          }
        }}
        placeholder="Type your answer here..."
        className={`w-full rounded-2xl border-2 px-5 py-4 text-lg font-bold outline-none transition-colors ${borderClass}`}
      />
      <p className="text-xs font-bold uppercase tracking-[0.04em] text-[#777777]">
        {strictMode
          ? 'Strict checking ON — exact spelling & case required'
          : 'Lenient checking ON — minor typos & case differences forgiven'}
      </p>
    </div>
  );
}
