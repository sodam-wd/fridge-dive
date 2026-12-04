import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CurlHandle, ResultItem, TurnDirection } from './contracts.ts';
import { engine } from './domain/engine.ts';
import {
  MAIN_PAGE_SIZE,
  MAIN_PAGE_SIZE_COMPACT,
  MAX_MAIN,
  type Ingredient,
  type IngredientId,
  type Question,
  type Result,
  type Session,
} from './domain/types.ts';
import { PageCurl } from './motion/PageCurl.tsx';
import { CoverPage, MagazineFrame, MainPage, QuestionPage, ResultsPage } from './ui/index.ts';

type View =
  | { kind: 'cover' }
  | { kind: 'main' }
  | { kind: 'question'; index: number }
  | { kind: 'results'; page: number }
  | { kind: 'oneMissing' };

interface Draft {
  selectedIds: IngredientId[];
  none: boolean;
}

const EMPTY_DRAFT: Draft = { selectedIds: [], none: false };

function useCompact(): boolean {
  const query = '(max-height: 700px), (max-width: 359px)';
  const [compact, setCompact] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setCompact(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return compact;
}

function viewKey(v: View): string {
  switch (v.kind) {
    case 'question':
      return `question-${v.index}`;
    case 'results':
      return `results-${v.page}`;
    default:
      return v.kind;
  }
}

const isAnswered = (d: Draft | undefined) => !!d && (d.none || d.selectedIds.length > 0);

export default function App() {
  const curl = useRef<CurlHandle>(null);
  const compact = useCompact();

  const [view, setView] = useState<View>({ kind: 'cover' });
  const [query, setQuery] = useState('');
  const [listPage, setListPage] = useState(0);
  const [mainIds, setMainIds] = useState<IngredientId[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [drafts, setDrafts] = useState<Draft[]>([]);

  // ---- derived: main list
  const matches = useMemo(() => engine.searchIngredients(query), [query]);
  // D25: per-page counts shrink until the page reports that it fits vertically.
  const [mainCap, setMainCap] = useState(MAIN_PAGE_SIZE);
  const [resultsCap, setResultsCap] = useState(3);
  const pageSize = Math.min(mainCap, compact ? MAIN_PAGE_SIZE_COMPACT : MAIN_PAGE_SIZE);
  const listPageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const safeListPage = Math.min(listPage, listPageCount - 1);
  const listItems = matches.slice(safeListPage * pageSize, (safeListPage + 1) * pageSize);
  const toIngredients = useCallback(
    (ids: IngredientId[]) => ids.map((id) => engine.getIngredient(id)).filter((x): x is Ingredient => !!x),
    [],
  );
  const mains = useMemo(() => toIngredients(mainIds), [mainIds, toIngredients]);

  /** Session after replaying the first `count` answered questions. */
  const sessionAt = useCallback(
    (count: number, qs = questions, ds = drafts): Session => {
      let s = engine.createSession(mainIds);
      for (let i = 0; i < count; i++) {
        const d = ds[i];
        if (!qs[i] || !isAnswered(d)) break;
        s = engine.applyAnswer(s, qs[i], d.none ? [] : d.selectedIds);
      }
      return s;
    },
    [mainIds, questions, drafts],
  );

  // ---- derived: results
  const perPage = Math.min(resultsCap, compact ? 2 : 3);
  const onMainFit = useCallback((fits: boolean) => {
    if (!fits) setMainCap((c) => (c > 6 ? 6 : 3));
  }, []);
  const onResultsFit = useCallback((fits: boolean) => {
    if (!fits) setResultsCap((c) => Math.max(1, c - 1));
  }, []);
  const finalSession = useMemo(() => sessionAt(questions.length), [sessionAt, questions.length]);
  const recommendation = useMemo(() => engine.recommend(finalSession), [finalSession]);
  const readyPageCount = Math.max(1, Math.ceil(recommendation.ready.length / perPage));
  const hasOneMissing = recommendation.oneMissing.length > 0;

  const toItem = useCallback(
    (r: Result): ResultItem | null => {
      const dish = engine.getDish(r.dishId);
      if (!dish) return null;
      return {
        result: r,
        dish,
        usedMains: toIngredients(r.usedMainIds),
        used: toIngredients(r.usedIds),
        missing: toIngredients(r.missingIds),
        url: engine.searchUrl(dish),
      };
    },
    [toIngredients],
  );

  // ---- navigation helpers (state transitions; called from curl commit)
  const goResultsOrQuestion = useCallback(
    (qs: Question[], ds: Draft[], fromIndex: number) => {
      // fromIndex = number of answered questions so far
      if (fromIndex < qs.length) {
        setView({ kind: 'question', index: fromIndex });
        return;
      }
      const s = sessionAt(fromIndex, qs, ds);
      const q = engine.nextQuestion(s);
      if (q) {
        setQuestions([...qs, q]);
        setDrafts([...ds, EMPTY_DRAFT]);
        setView({ kind: 'question', index: qs.length });
      } else {
        setView({ kind: 'results', page: 0 });
      }
    },
    [sessionAt],
  );

  const forwardCommit = useCallback((): (() => void) | null => {
    switch (view.kind) {
      case 'cover':
        return () => setView({ kind: 'main' });
      case 'main':
        if (mainIds.length === 0) return null;
        return () => goResultsOrQuestion(questions, drafts, 0);
      case 'question': {
        if (!isAnswered(drafts[view.index])) return null;
        const i = view.index;
        return () => goResultsOrQuestion(questions, drafts, i + 1);
      }
      case 'results':
        if (view.page + 1 < readyPageCount) {
          const p = view.page + 1;
          return () => setView({ kind: 'results', page: p });
        }
        if (hasOneMissing) return () => setView({ kind: 'oneMissing' });
        return null;
      case 'oneMissing':
        return null;
    }
  }, [view, mainIds.length, questions, drafts, readyPageCount, hasOneMissing, goResultsOrQuestion]);

  const backwardCommit = useCallback((): (() => void) | null => {
    switch (view.kind) {
      case 'cover':
        return null;
      case 'main':
        return () => setView({ kind: 'cover' });
      case 'question':
        return view.index === 0
          ? () => setView({ kind: 'main' })
          : ((i) => () => setView({ kind: 'question', index: i }))(view.index - 1);
      case 'results':
        if (view.page > 0) {
          const p = view.page - 1;
          return () => setView({ kind: 'results', page: p });
        }
        return questions.length > 0
          ? ((i) => () => setView({ kind: 'question', index: i }))(questions.length - 1)
          : () => setView({ kind: 'main' });
      case 'oneMissing':
        return ((p) => () => setView({ kind: 'results', page: p }))(readyPageCount - 1);
    }
  }, [view, questions.length, readyPageCount]);

  const turn = useCallback((dir: TurnDirection, commit: (() => void) | null) => {
    if (!commit) return;
    if (curl.current) curl.current.turn(dir, commit);
    else commit();
  }, []);

  const next = useCallback(() => turn('forward', forwardCommit()), [turn, forwardCommit]);
  const prev = useCallback(() => turn('backward', backwardCommit()), [turn, backwardCommit]);

  const reset = useCallback(() => {
    setQuery('');
    setListPage(0);
    setMainIds([]);
    setQuestions([]);
    setDrafts([]);
    setView({ kind: 'cover' });
  }, []);

  const restart = useCallback(() => turn('backward', reset), [turn, reset]);
  const editIngredients = useCallback(() => turn('backward', () => setView({ kind: 'main' })), [turn]);

  // ---- state mutations
  const toggleMain = useCallback((id: IngredientId) => {
    setMainIds((ids) => {
      if (ids.includes(id)) return ids.filter((x) => x !== id);
      if (ids.length >= MAX_MAIN) return ids;
      return [...ids, id];
    });
    // Changing main ingredients invalidates questions and results.
    setQuestions([]);
    setDrafts([]);
  }, []);

  const updateDraft = useCallback(
    (index: number, fn: (d: Draft) => Draft) => {
      setDrafts((ds) => {
        const nextDraft = fn(ds[index] ?? EMPTY_DRAFT);
        // Editing an answer discards every later branch.
        return [...ds.slice(0, index), nextDraft];
      });
      setQuestions((qs) => qs.slice(0, index + 1));
    },
    [],
  );

  const onQueryChange = useCallback((q: string) => {
    setQuery(q);
    setListPage(0);
  }, []);

  useEffect(() => {
    const onResize = () => {
      curl.current?.resize();
      // Re-measure from the largest count; pages report again and shrink if needed.
      setMainCap(MAIN_PAGE_SIZE);
      setResultsCap(3);
    };
    window.addEventListener('resize', onResize);
    window.visualViewport?.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
    };
  }, []);

  // ---- render current page
  let page: ReactNode;
  let announce = '';
  switch (view.kind) {
    case 'cover':
      announce = '표지. Fridge Dive!';
      page = <CoverPage onStart={next} />;
      break;
    case 'main':
      announce = '주재료 선택 페이지';
      page = (
        <MainPage
          query={query}
          onQueryChange={onQueryChange}
          items={listItems}
          listPage={safeListPage}
          listPageCount={listPageCount}
          onListPage={setListPage}
          matchCount={matches.length}
          selected={mains}
          maxMain={MAX_MAIN}
          onToggle={toggleMain}
          canNext={mainIds.length > 0}
          onNext={next}
          onPrev={prev}
          compact={compact}
          onFit={onMainFit}
        />
      );
      break;
    case 'question': {
      const i = view.index;
      const q = questions[i];
      const d = drafts[i] ?? EMPTY_DRAFT;
      announce = `질문 ${i + 1}. ${q?.prompt ?? ''}`;
      page = q ? (
        <QuestionPage
          index={i}
          question={q}
          options={toIngredients(q.optionIds)}
          mains={mains}
          selectedIds={d.selectedIds}
          none={d.none}
          onToggle={(id) =>
            updateDraft(i, (dr) => ({
              none: false,
              selectedIds: dr.selectedIds.includes(id)
                ? dr.selectedIds.filter((x) => x !== id)
                : [...dr.selectedIds, id],
            }))
          }
          onToggleNone={() => updateDraft(i, (dr) => ({ none: !dr.none, selectedIds: [] }))}
          canNext={isAnswered(d)}
          onNext={next}
          onPrev={prev}
          compact={compact}
        />
      ) : null;
      break;
    }
    case 'results': {
      const p = Math.min(view.page, readyPageCount - 1);
      const items = recommendation.ready
        .slice(p * perPage, (p + 1) * perPage)
        .map(toItem)
        .filter((x): x is ResultItem => !!x);
      announce = recommendation.ready.length
        ? `추천 결과 ${p + 1} / ${readyPageCount} 페이지`
        : '추천 결과 없음';
      page = (
        <ResultsPage
          variant="ready"
          items={items}
          page={p}
          pageCount={readyPageCount}
          mains={mains}
          totalReady={recommendation.ready.length}
          hasMore={p + 1 < readyPageCount || hasOneMissing}
          onMore={next}
          onPrev={prev}
          onRestart={restart}
          onEditIngredients={editIngredients}
          compact={compact}
          onFit={onResultsFit}
        />
      );
      break;
    }
    case 'oneMissing': {
      const items = recommendation.oneMissing
        .slice(0, perPage)
        .map(toItem)
        .filter((x): x is ResultItem => !!x);
      announce = '재료 하나만 더 있으면 만들 수 있는 요리';
      page = (
        <ResultsPage
          variant="oneMissing"
          items={items}
          page={0}
          pageCount={1}
          mains={mains}
          totalReady={recommendation.ready.length}
          hasMore={false}
          onMore={next}
          onPrev={prev}
          onRestart={restart}
          onEditIngredients={editIngredients}
          compact={compact}
          onFit={onResultsFit}
        />
      );
      break;
    }
  }

  return (
    <MagazineFrame announce={announce}>
      <PageCurl ref={curl} pageKey={viewKey(view)} getForwardCommit={forwardCommit} getBackwardCommit={backwardCommit}>
        {page}
      </PageCurl>
    </MagazineFrame>
  );
}
