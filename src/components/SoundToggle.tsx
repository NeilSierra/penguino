'use client';

import { Volume2, VolumeX } from 'lucide-react';
import { useSound } from './SoundContext';

interface SoundToggleProps {
  compact?: boolean;
  className?: string;
}

export function SoundToggle({ compact = false, className = '' }: SoundToggleProps) {
  const { muted, toggleMute } = useSound();

  return (
    <button
      type="button"
      onClick={toggleMute}
      aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
      title={muted ? 'Sound Off — Click to unmute' : 'Sound On — Click to mute'}
      className={`tactile-btn flex items-center justify-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white font-bold uppercase tracking-[0.05em] text-[#4B4B4B] shadow-[0_3px_0_#E5E5E5] hover:bg-[#F7F7F7] dark:border-[#2B3F49] dark:bg-[#1C2C33] dark:text-[#F1F5F9] dark:shadow-[0_3px_0_#2B3F49] dark:hover:bg-[#243740] ${
        compact ? 'h-11 min-w-[44px] px-3 text-xs sm:h-10' : 'w-full px-4 py-2.5 text-sm'
      } ${className}`}
    >
      {muted ? (
        <VolumeX className="h-5 w-5 text-[#AFAFAF] dark:text-[#637985]" strokeWidth={2.5} />
      ) : (
        <Volume2 className="h-5 w-5 text-[#1CB0F6]" strokeWidth={2.5} />
      )}
      {!compact && <span>{muted ? 'Sound Off' : 'Sound On'}</span>}
    </button>
  );
}
