import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/lib/storage';

export type UiSize = 'small' | 'default' | 'large';

const SCALE_MAP: Record<UiSize, number> = {
  small: 0.9,
  default: 1,
  large: 1.12,
};

interface UiSizeContextValue {
  uiSize: UiSize;
  scale: number;
  setUiSize: (size: UiSize) => void;
}

const UiSizeContext = createContext<UiSizeContextValue | null>(null);

export function UiSizeProvider({ children }: { children: React.ReactNode }) {
  const [uiSize, setUiSizeState] = useState<UiSize>('default');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.UI_SIZE)
      .then((saved) => {
        if (saved === 'small' || saved === 'default' || saved === 'large') {
          setUiSizeState(saved);
        }
      })
      .catch(() => {});
  }, []);

  const setUiSize = (size: UiSize) => {
    setUiSizeState(size);
    void AsyncStorage.setItem(STORAGE_KEYS.UI_SIZE, size).catch(() => {});
  };

  return (
    <UiSizeContext.Provider value={{ uiSize, scale: SCALE_MAP[uiSize], setUiSize }}>
      {children}
    </UiSizeContext.Provider>
  );
}

export function useUiSize() {
  const ctx = useContext(UiSizeContext);
  if (!ctx) throw new Error('useUiSize must be used within UiSizeProvider');
  return ctx;
}
