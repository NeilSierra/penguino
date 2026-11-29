'use client';

import React, { useRef } from 'react';

interface EnumerationCardProps {
  values: string[];
  onChange: (index: number, value: string) => void;
  onSubmit: () => void;
  strictMode: boolean;
  disabled?: boolean;
  matchedItems?: boolean[] | null;
}

export function EnumerationCard({
  values,
  onChange,
  onSubmit,
  strictMode,
  disabled = false,
  matchedItems = null,
}: EnumerationCardProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  return (
    <div className="space-y-3">
      <div className="space-y-2.5">
        {values.map((val, idx) => {
          const matched = matchedItems ? matchedItems[idx] : null;
          let inputClass =
            'border-[#E5E5E5] bg-[#F7F7F7] text-[#4B4B4B] focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:focus:bg-[#131F24]';
          if (matched === true) {
            inputClass = 'border-[#58CC02] bg-[#D7FFB8] text-[#58A700] dark:bg-[#1F3A14] dark:text-[#89E219]';
          } else if (matched === false) {
            inputClass = 'border-[#FF4B4B] bg-[#FFDFE0] text-[#EA2B2B] dark:bg-[#3B191B] dark:text-[#FF7A7A]';
          }

          return (
            <div key={idx} className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] bg-white text-sm font-extrabold text-[#777777] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#9BB0BC]">
                {idx + 1}
              </span>
              <input
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                value={val}
                disabled={disabled}
                onChange={(e) => onChange(idx, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !disabled) {
                    e.preventDefault();
                    e.stopPropagation();
                    if (idx < values.length - 1) {
                      inputRefs.current[idx + 1]?.focus();
                    } else if (values.some((v) => v.trim())) {
                      onSubmit();
                    }
                  }
                }}
                placeholder={`Item ${idx + 1}`}
                className={`w-full rounded-2xl border-2 px-4 py-3 text-base font-bold outline-none transition-colors ${inputClass}`}
              />
            </div>
          );
        })}
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
        Any order accepted · Partial credit enabled ·{' '}
        {strictMode ? 'Strict spelling' : 'Lenient spelling'}
      </p>
    </div>
  );
}
