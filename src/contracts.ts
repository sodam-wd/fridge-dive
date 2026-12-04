// UI ↔ App ↔ motion contract — owned by the leader.
import type { ReactNode } from 'react';
import type { Dish, Ingredient, IngredientId, Question, Result } from './domain/types.ts';

// ---------------------------------------------------------------- motion
export type TurnDirection = 'forward' | 'backward';

/** Imperative handle exposed by <PageCurl ref>. */
export interface CurlHandle {
  /**
   * Animate a page turn. `onCommit` is called exactly once when the turn becomes
   * irreversible (App swaps the page content there). Ignored while busy.
   */
  turn(direction: TurnDirection, onCommit: () => void): void;
  /** Abort an in-progress drag and settle back to flat (no commit). */
  cancel(): void;
  /** Re-measure after viewport/keyboard change. */
  resize(): void;
  isBusy(): boolean;
}

/** Props of `export const PageCurl = forwardRef<CurlHandle, PageCurlProps>` in src/motion/PageCurl.tsx */
export interface PageCurlProps {
  /** Changes whenever the visible page changes. */
  pageKey: string;
  /**
   * Called when the user completes a corner drag/click forward past the threshold.
   * Return a commit callback to perform the turn, or null when forward is not allowed
   * (e.g. no main ingredient selected) — then the corner settles back.
   */
  getForwardCommit: () => (() => void) | null;
  /** Same for backward (drag from left edge / reverse gesture). */
  getBackwardCommit: () => (() => void) | null;
  /** The current page (full-size). Inputs inside must keep working; only the corner hot-zone captures drag. */
  children: ReactNode;
}

// ---------------------------------------------------------------- UI pages
// All pages fill the magazine frame (no scrolling). Navigation callbacks go through the curl.

export interface CoverPageProps {
  onStart: () => void;
}

export interface MainPageProps {
  query: string;
  onQueryChange: (q: string) => void;
  /** Candidates for the current list page only (already sliced by App). */
  items: Ingredient[];
  listPage: number;
  listPageCount: number;
  onListPage: (page: number) => void;
  /** Total matches for the query (0 → empty state). */
  matchCount: number;
  selected: Ingredient[];
  maxMain: number;
  onToggle: (id: IngredientId) => void;
  canNext: boolean;
  onNext: () => void;
  onPrev: () => void;
  /** Compact viewport → hide decoration (open fridge) and shorter list. */
  compact: boolean;
  /**
   * Vertical fit report (D25). Call from useLayoutEffect after every layout/resize with
   * `false` when the content (list) does not fully fit above the nav row; App then shows fewer
   * items per page and re-renders. Never call with false when it fits (avoid loops).
   */
  onFit?: (fits: boolean) => void;
}

export interface QuestionPageProps {
  /** 0-based */
  index: number;
  question: Question;
  options: Ingredient[];
  mains: Ingredient[];
  selectedIds: IngredientId[];
  /** "해당 없음" chosen (exclusive with selectedIds). */
  none: boolean;
  onToggle: (id: IngredientId) => void;
  onToggleNone: () => void;
  canNext: boolean;
  onNext: () => void;
  onPrev: () => void;
  compact: boolean;
}

export interface ResultItem {
  result: Result;
  dish: Dish;
  usedMains: Ingredient[];
  used: Ingredient[];
  missing: Ingredient[];
  url: string;
}

export interface ResultsPageProps {
  /** 'ready' pages or the P1 'oneMissing' page. */
  variant: 'ready' | 'oneMissing';
  items: ResultItem[];
  /** 0-based page among the ready pages */
  page: number;
  pageCount: number;
  mains: Ingredient[];
  /** Total ready results (0 → empty state with "재료 수정" guidance). */
  totalReady: number;
  hasMore: boolean;
  onMore: () => void;
  onPrev: () => void;
  onRestart: () => void;
  /** Jump back to main-ingredient page to edit (empty state). */
  onEditIngredients: () => void;
  compact: boolean;
  /**
   * Vertical fit report (D25). Call from useLayoutEffect after every layout/resize with
   * `false` when the content (list) does not fully fit above the nav row; App then shows fewer
   * items per page and re-renders. Never call with false when it fits (avoid loops).
   */
  onFit?: (fits: boolean) => void;
}

/** Wrapper that centers a 3:4 portrait magazine on desktop / fills the screen on mobile (100dvh + safe-area). */
export interface MagazineFrameProps {
  children: ReactNode;
  /** Text announced via aria-live on page change. */
  announce: string;
}
