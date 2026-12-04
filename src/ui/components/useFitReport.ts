import { useLayoutEffect, type DependencyList, type RefObject } from 'react';

/**
 * D25 vertical fit report. `region` is the page's centered content stack (it fills the body row
 * that sits above the nav). When its content overflows (bottom past the region, i.e. it would
 * run into the nav row), report `false` so App shows fewer items per page.
 * Never reports while it fits; at most one report per effect run (App re-renders with fewer
 * items → deps change → a fresh run measures again), so it cannot loop.
 */
export function useFitReport(
  region: RefObject<HTMLElement | null>,
  onFit: ((fits: boolean) => void) | undefined,
  deps: DependencyList,
): void {
  useLayoutEffect(() => {
    const el = region.current;
    if (!el || !onFit) return;
    let reported = false;
    let raf = 0;
    const measure = () => {
      if (reported || !el.isConnected) return;
      if (overflows(el)) {
        reported = true;
        onFit(false);
      }
    };
    measure();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    });
    if (ro) {
      ro.observe(el);
      for (const child of Array.from(el.children)) ro.observe(child);
    }
    // Late font swap (Jua) can change line heights after the first layout.
    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive) measure();
    });
    return () => {
      alive = false;
      ro?.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

const TOLERANCE = 2;

function overflows(region: HTMLElement): boolean {
  if (region.clientHeight === 0) return false; // not laid out (hidden snapshot etc.)
  if (region.scrollHeight > region.clientHeight + TOLERANCE) return true;
  const box = region.getBoundingClientRect();
  // Rotated stickers/cards: compare the real painted box of each direct child and the last list item.
  const probes: Element[] = Array.from(region.children);
  const items = region.querySelectorAll('[data-fit-item]');
  if (items.length) probes.push(items[items.length - 1]);
  for (const node of probes) {
    const r = node.getBoundingClientRect();
    if (!r.height) continue;
    if (r.bottom > box.bottom + TOLERANCE || r.top < box.top - TOLERANCE) return true;
  }
  return false;
}
