'use client';

import React, { useEffect } from 'react';
import { Check, X } from 'lucide-react';

interface ModifiedTrueFalseCardProps {
  selectedChoice: 'True' | 'False' | '';
  correction: string;
  onSelectChoice: (choice: 'True' | 'False') => void;
  onChangeCorrection: (value: string) => void;
  onSubmit: () => void;
  strictMode: boolean;
  revealedCorrectChoice?: 'True' | 'False' | null;
  disabledChoices?: string[];
  disabled?: boolean;
}

export function renderUnderlinedPrompt(text: string): React.ReactNode {
  const parts = text.split(/(__[^_]+__)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('__') && part.endsWith('__') && part.length > 4) {
      const inner = part.slice(2, -2);
      return (
        <span
          key={idx}
          className="underline decoration-[#1CB0F6] decoration-2 underline-offset-4 text-[#1899D6] dark:text-[#84D8FF]"
        >
          {inner}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

const OPTIONS: Array<{ value: 'True' | 'False'; shortcut: string }> = [
  { value: 'True', shortcut: '1' },
  { value: 'False', shortcut: '2' },
];

export function ModifiedTrueFalseCard({
  selectedChoice,
  correction,
  onSelectChoice,
  onChangeCorrection,
  onSubmit,
  strictMode,
  revealedCorrectChoice = null,
  disabledChoices = [],
  disabled = false,
}: ModifiedTrueFalseCardProps) {
  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (
        e.key === '1' &&
        !disabledChoices.some((c) => c.toLowerCase() === 'true')
      ) {
        onSelectChoice('True');
      } else if (
        e.key === '2' &&
        !disabledChoices.some((c) => c.toLowerCase() === 'false')
      ) {
        onSelectChoice('False');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, disabledChoices, onSelectChoice]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {OPTIONS.map(({ value, shortcut }) => {
          const isEliminated = disabledChoices.some(
            (c) => c.toLowerCase() === value.toLowerCase()
          );
          const isSelected = selectedChoice === value;
          const isCorrectOption = revealedCorrectChoice === value;
          const isWrongSelected =
            revealedCorrectChoice !== null && isSelected && !isCorrectOption;

          let cardStyle =
            'border-[#E5E5E5] bg-white text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740]';
          let badgeStyle =
            'border-[#E5E5E5] text-[#777777] bg-white dark:border-[#2B3F49] dark:text-[#9BB0BC] dark:bg-[#131F24]';

          if (revealedCorrectChoice !== null) {
            if (isCorrectOption) {
              cardStyle =
                'border-[#58CC02] bg-[#D7FFB8] text-[#58A700] shadow-[0_3px_0_#58CC02] dark:bg-[#1F3A14] dark:text-[#89E219]';
              badgeStyle =
                'border-[#58CC02] text-[#58A700] bg-white dark:bg-[#131F24] dark:text-[#89E219]';
            } else if (isWrongSelected) {
              cardStyle =
                'border-[#FF4B4B] bg-[#FFDFE0] text-[#EA2B2B] shadow-[0_3px_0_#FF4B4B] animate-shake dark:bg-[#3B191B] dark:text-[#FF7A7A]';
              badgeStyle =
                'border-[#FF4B4B] text-[#EA2B2B] bg-white dark:bg-[#131F24] dark:text-[#FF7A7A]';
            }
          } else if (isSelected) {
            cardStyle =
              'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] shadow-[0_3px_0_#84D8FF] dark:border-[#1CB0F6] dark:bg-[#163447] dark:text-[#84D8FF] dark:shadow-[0_3px_0_#1CB0F6]';
            badgeStyle =
              'border-[#84D8FF] text-[#1899D6] bg-white dark:border-[#1CB0F6] dark:bg-[#131F24] dark:text-[#84D8FF]';
          }

          return (
            <button
              key={value}
              type="button"
              disabled={disabled || isEliminated}
              data-choice-selected={isSelected ? 'true' : 'false'}
              onClick={() => onSelectChoice(value)}
              className={`tactile-btn flex w-full items-center gap-3.5 rounded-2xl border-2 px-5 py-4 text-left text-[17px] font-bold transition-colors ${cardStyle} ${
                isEliminated && revealedCorrectChoice === null
                  ? 'opacity-50 line-through'
                  : ''
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 text-xs font-extrabold ${badgeStyle}`}
              >
                {shortcut}
              </span>
              <span className="flex flex-1 items-center gap-2">
                {value === 'True' ? (
                  <Check className="h-5 w-5 shrink-0" strokeWidth={2.75} />
                ) : (
                  <X className="h-5 w-5 shrink-0" strokeWidth={2.75} />
                )}
                <span>{value}</span>
              </span>
            </button>
          );
        })}
      </div>

      {selectedChoice === 'False' && (
        <div className="space-y-1.5">
          <label className="block text-xs font-extrabold uppercase tracking-[0.04em] text-[#777777] dark:text-[#9BB0BC]">
            Replace underlined word with:
          </label>
          <input
            type="text"
            autoFocus
            value={correction}
            disabled={disabled}
            onChange={(e) => onChangeCorrection(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && correction.trim()) {
                e.preventDefault();
                onSubmit();
              }
            }}
            placeholder={
              strictMode
                ? 'Type exact replacement (case-sensitive)...'
                : 'Type the correct word or phrase...'
            }
            className="w-full rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3.5 text-base font-bold text-[#4B4B4B] outline-none focus:border-[#1CB0F6] focus:bg-white dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:placeholder-[#637985] dark:focus:bg-[#131F24]"
          />
        </div>
      )}
    </div>
  );
}
