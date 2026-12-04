// Hand-drawn style doodles, drawn in code (inline SVG, currentColor). Decoration only.
import type { CSSProperties } from 'react';

interface DoodleProps {
  className?: string;
  style?: CSSProperties;
}

const base = (name: string, className?: string) => `fd-doodle fd-doodle--${name}${className ? ` ${className}` : ''}`;

export function Star({ className, style }: DoodleProps) {
  return (
    <svg className={base('star', className)} style={style} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path
        d="M20 3.5c1.2 6.6 3.4 11 8.6 12.6l7.6 2.2-7.4 2.6c-5 1.8-7.2 6-8.6 15.6-1.6-9.4-3.8-13.6-8.9-15.4L3.8 18.4l7.6-2.4C16.5 14.4 18.8 10.2 20 3.5z"
        fill="currentColor"
        stroke="var(--ink, #222)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Sparkle({ className, style }: DoodleProps) {
  return (
    <svg className={base('sparkle', className)} style={style} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path
        d="M20 4v10M20 26v10M4 20h10M26 20h10M9.5 9.5l5 5M25.5 25.5l5 5M30.5 9.5l-5 5M14.5 25.5l-5 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Heart({ className, style }: DoodleProps) {
  return (
    <svg className={base('heart', className)} style={style} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path
        d="M20 34.5C9 27 4.2 21 4.6 14.2 5 8.8 9.6 5.4 14 6c3 .4 4.9 2.3 6 4.6 1.2-2.4 3.2-4.3 6.3-4.6 4.6-.4 8.9 3.2 9.1 8.4.3 6.8-4.7 12.6-15.4 20.1z"
        fill="currentColor"
        stroke="var(--ink, #222)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Wavy hand-drawn underline that stretches to its box. */
export function Squiggle({ className, style }: DoodleProps) {
  return (
    <svg
      className={base('squiggle', className)}
      style={style}
      viewBox="0 0 200 16"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M3 9c10-6 18-6 26 0s17 6 26 0 18-6 26 0 17 6 26 0 18-6 26 0 17 6 26 0 18-6 26 0 13 5 12 3"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Little curly arrow pointing down-right (towards the page corner). */
export function CurlyArrow({ className, style }: DoodleProps) {
  return (
    <svg className={base('arrow', className)} style={style} viewBox="0 0 48 40" aria-hidden="true" focusable="false">
      <path
        d="M4 8c8-4 18-3 20 4 2 6-6 9-8 4-2-6 8-9 15-4 5 3.5 8 9 9 17"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path d="M33 27l7 3 2-8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Masking-tape strip (CSS). */
export function Tape({ className, style }: DoodleProps) {
  return <span className={`fd-tape${className ? ` ${className}` : ''}`} style={style} aria-hidden="true" />;
}
