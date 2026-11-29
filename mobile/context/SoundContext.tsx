import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/lib/storage';
import { playClick, setSoundMuted } from '@/lib/soundEffects';

interface SoundContextValue {
  muted: boolean;
  toggleMute: () => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.MUTED)
      .then((raw) => {
        const next = raw === 'true';
        setMuted(next);
        setSoundMuted(next);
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

  return (
    <SoundContext.Provider value={{ muted, toggleMute }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  const ctx = useContext(SoundContext);
  if (!ctx) throw new Error('useSound must be used within SoundProvider');
  return ctx;
}
