import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getSoundVolume,
  setSoundVolume as persistSoundVolume,
  STORAGE_KEYS,
} from '@/lib/storage';
import {
  playClick,
  setSoundMuted,
  setSoundVolume as setEngineVolume,
} from '@/lib/soundEffects';

interface SoundContextValue {
  muted: boolean;
  toggleMute: () => void;
  volume: number;
  setVolume: (next: number) => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [muted, setMuted] = useState(false);
  const [volume, setVolumeState] = useState(100);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.MUTED)
      .then((raw) => {
        const next = raw === 'true';
        setMuted(next);
        setSoundMuted(next);
      })
      .catch(() => {});

    getSoundVolume()
      .then((vol) => {
        setVolumeState(vol);
        setEngineVolume(vol);
      })
      .catch(() => {});
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    void AsyncStorage.setItem(STORAGE_KEYS.MUTED, String(next)).catch(() => {});
    if (!next) playClick();
  };

  const setVolume = (next: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(next)));
    setVolumeState(clamped);
    setEngineVolume(clamped);
    void persistSoundVolume(clamped).catch(() => {});
  };

  return (
    <SoundContext.Provider value={{ muted, toggleMute, volume, setVolume }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  const ctx = useContext(SoundContext);
  if (!ctx) throw new Error('useSound must be used within SoundProvider');
  return ctx;
}
