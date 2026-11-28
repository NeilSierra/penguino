'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const LOADING_DELAY_MS = 150;
const SAFETY_TIMEOUT_MS = 8000;

/**
 * Automatically shows an inline loading spinner inside any internal navigation
 * link/button when a route transition takes longer than `LOADING_DELAY_MS`.
 */
export function GlobalButtonFeedback() {
  const pathname = usePathname();
  const activeElRef = useRef<HTMLElement | null>(null);
  const delayTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);

  const clearLoading = () => {
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    if (activeElRef.current) {
      activeElRef.current.removeAttribute('data-btn-loading');
      activeElRef.current.removeAttribute('aria-busy');
      activeElRef.current = null;
    }
  };

  useEffect(() => {
    clearLoading();
  }, [pathname]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      let resolved: URL;
      try {
        resolved = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (resolved.origin !== window.location.origin) return;
      if (resolved.pathname === window.location.pathname && resolved.search === window.location.search) {
        return;
      }

      clearLoading();
      activeElRef.current = anchor;

      delayTimerRef.current = window.setTimeout(() => {
        if (activeElRef.current === anchor) {
          anchor.setAttribute('data-btn-loading', 'true');
          anchor.setAttribute('aria-busy', 'true');
        }
      }, LOADING_DELAY_MS);

      safetyTimerRef.current = window.setTimeout(() => {
        clearLoading();
      }, SAFETY_TIMEOUT_MS);
    };

    document.addEventListener('click', handleClick);
    return () => {
      document.removeEventListener('click', handleClick);
      clearLoading();
    };
  }, []);

  return null;
}
