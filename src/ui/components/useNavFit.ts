import { useLayoutEffect, type RefObject } from 'react';

/**
 * D27 nav labels: buttons pair a Korean label with a small uppercase English label
 * ("← 이전 PREV"). The nav must stay on ONE row (D25), so when the paired labels would wrap
 * the row, `data-tight` is set on the nav and CSS drops the English parts first
 * (they are aria-hidden, so accessible names never change).
 *
 * Runs before the page's own fit report (child layout effects run first), and re-checks on
 * page resize (observing the page, not the nav, so toggling the flag cannot loop) and after
 * the font swap.
 */
export function useNavFit(page: RefObject<HTMLElement | null>, nav: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const el = nav.current;
    if (el) check(el);
  });

  useLayoutEffect(() => {
    const host = page.current;
    if (!host) return;
    let alive = true;
    const run = () => {
      const el = nav.current;
      if (alive && el) check(el);
    };
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(run);
    ro?.observe(host);
    document.fonts?.ready.then(run);
    return () => {
      alive = false;
      ro?.disconnect();
    };
  }, [page, nav]);
}

function check(nav: HTMLElement) {
  if (!nav.querySelector('.fd-btn__en')) return;
  nav.removeAttribute('data-tight');
  if (wraps(nav)) nav.setAttribute('data-tight', '');
}

function wraps(nav: HTMLElement): boolean {
  if (nav.clientWidth === 0) return false; // hidden (e.g. keyboard-height main page)
  const btns = Array.from(nav.querySelectorAll<HTMLElement>(':scope > .fd-btn'));
  const tops = new Set(btns.map((b) => Math.round(b.getBoundingClientRect().top)));
  return tops.size > 1;
}
