import type { ReactNode } from 'react';

export type Tone = 'paper' | 'yellow' | 'cobalt';

export const TONE_BG: Record<Tone, string> = {
  paper: '#F4F2EB',
  yellow: '#F4D34F',
  cobalt: '#263FA0',
};

interface PageShellProps {
  tone: Tone;
  /** Extra modifier class, e.g. "fd-cover". */
  className?: string;
  kicker: ReactNode;
  folio: string;
  labelledBy: string;
  children: ReactNode;
  /** Bottom navigation row (kept clear of the bottom-right curl corner). */
  nav?: ReactNode;
  navLabel?: string;
}

/** One magazine page: masthead rule / body / nav. Fills the frame, never scrolls. */
export function PageShell({ tone, className, kicker, folio, labelledBy, children, nav, navLabel = '페이지 이동' }: PageShellProps) {
  return (
    <section
      className={`fd-page fd-page--${tone}${className ? ` ${className}` : ''}`}
      data-tone={tone}
      data-bg={TONE_BG[tone]}
      aria-labelledby={labelledBy}
    >
      <header className="fd-masthead">
        <span className="fd-masthead__kicker">{kicker}</span>
        <span className="fd-masthead__folio">
          <span className="fd-sr-only">페이지 </span>
          {folio}
        </span>
      </header>
      <div className="fd-body">{children}</div>
      {nav ? (
        <nav className="fd-nav" aria-label={navLabel} data-no-curl>
          {nav}
        </nav>
      ) : null}
    </section>
  );
}
