import { useEffect, type RefObject } from 'react';

let lastKey: string | null = null;

/**
 * Moves keyboard focus to the page heading whenever the page `key` changes (page turn),
 * so keyboard / screen-reader users continue from the top of the new page.
 * The first page of the session is left alone (and StrictMode re-runs are ignored).
 */
export function useFocusOnChange(ref: RefObject<HTMLElement | null>, key: string): void {
  useEffect(() => {
    const prev = lastKey;
    lastKey = key;
    if (prev === null || prev === key) return;
    const el = ref.current;
    if (!el) return;
    const t = window.setTimeout(() => {
      // Do not steal focus from something the user is already using on this page.
      const active = document.activeElement;
      if (active && active !== document.body && el.closest('.fd-page')?.contains(active)) return;
      el.focus({ preventScroll: true });
    }, 0);
    return () => window.clearTimeout(t);
  }, [ref, key]);
}
