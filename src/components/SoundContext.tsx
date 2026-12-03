'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getMuted,
  getSoundVolume,
  setMuted as persistMuted,
  setSoundVolume as persistSoundVolume,
} from '@/lib/storage';
import { playClick, setMasterVolume } from '@/lib/soundEffects';

interface SoundContextValue {
  muted: boolean;
  toggleMute: () => void;
  volume: number;
  setVolume: (next: number) => void;
}

const SoundContext = createContext<SoundContextValue>({
  muted: false,
  toggleMute: () => {},
  volume: 100,
  setVolume: () => {},
});

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [muted, setMutedState] = useState(false);
  const [volume, setVolumeState] = useState(100);

  useEffect(() => {
    setMutedState(getMuted());
    const savedVolume = getSoundVolume();
    setVolumeState(savedVolume);
    setMasterVolume(savedVolume);
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMutedState(next);
    persistMuted(next);
    if (!next) {
      playClick();
    }
  };

  const setVolume = (next: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(next)));
    setVolumeState(clamped);
    persistSoundVolume(clamped);
    setMasterVolume(clamped);
  };

  return (
    <SoundContext.Provider value={{ muted, toggleMute, volume, setVolume }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  return useContext(SoundContext);
}
