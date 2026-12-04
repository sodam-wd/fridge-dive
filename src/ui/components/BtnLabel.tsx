import type { ReactNode } from 'react';

/**
 * Magazine button label (D27): Korean label + small uppercase English label, e.g. "← 이전 PREV".
 * Arrows and the English part are aria-hidden, so the accessible name stays Korean.
 * The English part is the first thing dropped on narrow rows (see useNavFit / .fd-nav[data-tight]).
 */
export function BtnLabel({ ko, en, before, after }: { ko: ReactNode; en: string; before?: string; after?: string }) {
  return (
    <>
      {before ? (
        <span className="fd-btn__ar" aria-hidden="true">
          {before}
        </span>
      ) : null}
      <span className="fd-btn__ko">{ko}</span>
      <span className="fd-btn__en" lang="en" aria-hidden="true">
        {en}
      </span>
      {after ? (
        <span className="fd-btn__ar" aria-hidden="true">
          {after}
        </span>
      ) : null}
    </>
  );
}
