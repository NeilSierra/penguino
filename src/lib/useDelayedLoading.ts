'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Tracks an async or navigation action and only exposes `showSpinner`
 * if the action takes longer than `delayMs` (preventing spinner flicker on fast clicks).
 */
export function useDelayedLoading<T = string>(delayMs = 150) {
  const [activeKey, setActiveKey] = useState<T | null>(null);
  const [spinnerKey, setSpinnerKey] = useState<T | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const start = useCallback(
    (key: T) => {
      clearTimer();
      setActiveKey(key);
      setSpinnerKey(null);
      timerRef.current = window.setTimeout(() => {
        setSpinnerKey(key);
      }, delayMs);
    },
    [clearTimer, delayMs]
  );

  const stop = useCallback(() => {
    clearTimer();
    setActiveKey(null);
    setSpinnerKey(null);
  }, [clearTimer]);

  return {
    activeKey,
    isLoading: (key?: T) => (key === undefined ? activeKey !== null : activeKey === key),
    showSpinner: (key?: T) => (key === undefined ? spinnerKey !== null : spinnerKey === key),
    start,
    stop,
  };
}
