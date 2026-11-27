'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { getMuted, setMuted as persistMuted } from '@/lib/storage';
import { playClick } from '@/lib/soundEffects';

interface SoundContextValue {
  muted: boolean;
  toggleMute: () => void;
}

const SoundContext = createContext<SoundContextValue>({
  muted: false,
  toggleMute: () => {},
});

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [muted, setMutedState] = useState(false);

  useEffect(() => {
    setMutedState(getMuted());
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMutedState(next);
    persistMuted(next);
    if (!next) {
      playClick();
    }
  };

  return (
    <SoundContext.Provider value={{ muted, toggleMute }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  return useContext(SoundContext);
}
