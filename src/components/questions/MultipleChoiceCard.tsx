'use client';

import React, { useEffect } from 'react';

interface MultipleChoiceCardProps {
  choices: string[];
  selectedChoice: string;
  onSelect: (choice: string) => void;
  /** Non-null when feedback is shown (immediate mode) */
  revealedCorrectChoice?: string | null;
  disabled?: boolean;
}

export function MultipleChoiceCard({
  choices,
  selectedChoice,
  onSelect,
  revealedCorrectChoice = null,
  disabled = false,
}: MultipleChoiceCardProps) {
  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= choices.length) {
        onSelect(choices[num - 1]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [choices, disabled, onSelect]);

  return (
    <div className="space-y-3">
      {choices.map((choice, idx) => {
        const isSelected = selectedChoice === choice;
        const isCorrectOption = revealedCorrectChoice === choice;
        const isWrongSelected =
          revealedCorrectChoice !== null && isSelected && !isCorrectOption;

        let cardStyle =
          'border-[#E5E5E5] bg-white text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7]';
        let badgeStyle = 'border-[#E5E5E5] text-[#777777] bg-white';

        if (revealedCorrectChoice !== null) {
          if (isCorrectOption) {
            cardStyle =
              'border-[#58CC02] bg-[#D7FFB8] text-[#58A700] shadow-[0_3px_0_#58CC02]';
            badgeStyle = 'border-[#58CC02] text-[#58A700] bg-white';
          } else if (isWrongSelected) {
            cardStyle =
              'border-[#FF4B4B] bg-[#FFDFE0] text-[#EA2B2B] shadow-[0_3px_0_#FF4B4B] animate-shake';
            badgeStyle = 'border-[#FF4B4B] text-[#EA2B2B] bg-white';
          }
        } else if (isSelected) {
          cardStyle =
            'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] shadow-[0_3px_0_#84D8FF]';
          badgeStyle = 'border-[#84D8FF] text-[#1899D6] bg-white';
        }

        return (
          <button
            key={`${idx}-${choice}`}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(choice)}
            className={`tactile-btn flex w-full items-center gap-4 rounded-2xl border-2 px-5 py-4 text-left text-[17px] font-semibold transition-colors ${cardStyle}`}
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 text-xs font-extrabold ${badgeStyle}`}
            >
              {idx + 1}
            </span>
            <span className="flex-1 leading-snug">{choice}</span>
          </button>
        );
      })}
    </div>
  );
}
