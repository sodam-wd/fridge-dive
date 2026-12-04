import { useRef, type ReactNode } from 'react';
import { useNavFit } from './useNavFit.ts';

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
  /** Bottom navigation row (kept clear of both bottom curl corners). */
  nav?: ReactNode;
  navLabel?: string;
  /** Purely decorative layer (tape, doodles) painted behind the content. */
  deco?: ReactNode;
}

/** One magazine page: sticker masthead / centered body / nav. Fills the frame, never scrolls. */
export function PageShell({ tone, className, kicker, folio, labelledBy, children, nav, navLabel = '페이지 이동', deco }: PageShellProps) {
  const pageRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  useNavFit(pageRef, navRef);
  return (
    <section
      ref={pageRef}
      className={`fd-page fd-page--${tone}${className ? ` ${className}` : ''}`}
      data-tone={tone}
      data-bg={TONE_BG[tone]}
      aria-labelledby={labelledBy}
    >
      {deco ? (
        <div className="fd-decolayer" aria-hidden="true">
          {deco}
        </div>
      ) : null}
      <header className="fd-masthead">
        <span className="fd-masthead__kicker">{kicker}</span>
        <span className="fd-masthead__rule" aria-hidden="true" />
        <span className="fd-masthead__folio">
          <span className="fd-sr-only">페이지 </span>
          {folio}
        </span>
      </header>
      <div className="fd-body">{children}</div>
      {nav ? (
        <nav ref={navRef} className="fd-nav" aria-label={navLabel} data-no-curl>
          {nav}
        </nav>
      ) : null}
    </section>
  );
}
