import type { MagazineFrameProps } from '../../contracts.ts';

/**
 * Outer stage (#DCE2EC) + magazine sheet.
 * PC: centered ~3:4 portrait sized to the viewport height. Mobile: full screen.
 * 100dvh + safe-area; nothing scrolls.
 */
export function MagazineFrame({ children, announce }: MagazineFrameProps) {
  return (
    <div className="fd-stage">
      <main className="fd-mag" aria-roledescription="잡지">
        {children}
      </main>
      <div className="fd-sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announce}
      </div>
    </div>
  );
}
