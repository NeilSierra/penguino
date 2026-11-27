'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { playClick } from '@/lib/soundEffects';

export type UiSize = 'small' | 'default' | 'large';

const UI_SIZE_KEY = 'penguino_ui_size_v1';

const UI_SIZE_PX: Record<UiSize, string> = {
  small: '14px',
  default: '16px',
  large: '18px',
};

interface UiSizeContextValue {
  uiSize: UiSize;
  setUiSize: (size: UiSize) => void;
}

const UiSizeContext = createContext<UiSizeContextValue>({
  uiSize: 'default',
  setUiSize: () => {},
});

export function UiSizeProvider({ children }: { children: React.ReactNode }) {
  const [uiSize, setUiSizeState] = useState<UiSize>('default');

  useEffect(() => {
    const saved = window.localStorage.getItem(UI_SIZE_KEY) as UiSize | null;
    const initial: UiSize = saved && saved in UI_SIZE_PX ? saved : 'default';
    setUiSizeState(initial);
    document.documentElement.style.fontSize = UI_SIZE_PX[initial];
  }, []);

  const setUiSize = (size: UiSize) => {
    playClick();
    setUiSizeState(size);
    window.localStorage.setItem(UI_SIZE_KEY, size);
    document.documentElement.style.fontSize = UI_SIZE_PX[size];
  };

  return (
    <UiSizeContext.Provider value={{ uiSize, setUiSize }}>
      {children}
    </UiSizeContext.Provider>
  );
}

export function useUiSize() {
  return useContext(UiSizeContext);
}
