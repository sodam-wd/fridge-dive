import { useId, useRef, type FormEvent } from 'react';
import type { MainPageProps } from '../../contracts.ts';
import { asset } from '../components/asset.ts';
import { BtnLabel } from '../components/BtnLabel.tsx';
import { Heart, Sparkle, Squiggle, Tape } from '../components/Doodles.tsx';
import { Label } from '../components/Label.tsx';
import { PageShell } from '../components/PageShell.tsx';
import { useFitReport } from '../components/useFitReport.ts';
import { useFocusOnChange } from '../components/useFocusOnChange.ts';

export function MainPage(p: MainPageProps) {
  const uid = useId();
  const headingId = `${uid}-h`;
  const searchId = `${uid}-q`;
  const hintId = `${uid}-hint`;
  const fullId = `${uid}-full`;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useFocusOnChange(headingRef, 'main');
  const stackRef = useRef<HTMLDivElement>(null);
  useFitReport(stackRef, p.onFit, [p.items, p.listPage, p.compact, p.selected.length, p.matchCount, p.onFit]);

  const selectedIds = new Set(p.selected.map((s) => s.id));
  const full = p.selected.length >= p.maxMain;
  const trimmed = p.query.trim();
  // TOC numbering across pages: non-last pages are always full, the last page ends at matchCount.
  const lastListPage = p.listPage >= p.listPageCount - 1;
  const firstNo = lastListPage ? Math.max(1, p.matchCount - p.items.length + 1) : p.listPage * p.items.length + 1;
  // Blank cells complete the last row so the ruled grid stays rectangular on short pages.
  const blanks = (3 - (p.items.length % 3)) % 3;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    inputRef.current?.blur(); // close the mobile keyboard
  };

  const next = () => {
    if (p.canNext) p.onNext();
  };

  return (
    <PageShell
      tone="paper"
      className={`fd-main${p.compact ? ' is-compact' : ''}`}
      kicker={
        <>
          P.01 <span aria-hidden="true">·</span> THE MAIN INGREDIENT
        </>
      }
      folio="01"
      labelledBy={headingId}
      deco={<Tape className="fd-tape--tr" />}
      nav={
        <>
          <button type="button" className="fd-btn fd-btn--ghost" onClick={p.onPrev}>
            <BtnLabel before="←" ko="이전" en="PREV" />
          </button>
          <button
            type="button"
            className="fd-btn fd-btn--primary"
            aria-disabled={!p.canNext}
            aria-describedby={p.canNext ? undefined : hintId}
            onClick={next}
          >
            <BtnLabel ko="다음" en="NEXT" after="→" />
          </button>
          {!p.canNext ? (
            <span id={hintId} className="fd-nav__hint">
              재료를 하나 이상 고르면 넘어갈 수 있어요
            </span>
          ) : null}
        </>
      }
    >
      <div ref={stackRef} className="fd-center fd-main__stack">
        <div className="fd-head">
          {!p.compact ? (
            <span className="fd-main__polaroid fd-deco" aria-hidden="true">
              <Tape className="fd-tape--mini" />
              <img src={asset('fridge-open.png')} alt="" draggable={false} />
            </span>
          ) : null}
          <p className="fd-display" lang="en" aria-hidden="true">
            <span className="fd-display__text">The Main Ingredient</span>
            <Squiggle className="fd-display__squiggle" />
            <Sparkle className="fd-display__sparkle" />
          </p>
          <h1 id={headingId} ref={headingRef} tabIndex={-1} data-curl-focus className="fd-deck">
            오늘 꼭 사용하고 싶은 재료는?
          </h1>
        </div>

        <form className="fd-search" role="search" onSubmit={onSubmit} data-no-curl>
          <label htmlFor={searchId} className="fd-search__label">
            재료 검색
            <span className="fd-search__label-en" lang="en" aria-hidden="true">
              SEARCH
            </span>
          </label>
          <span className="fd-search__field">
            <span className="fd-search__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.6" />
                <path d="M15.5 15.5l5 5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" />
              </svg>
            </span>
            <input
              ref={inputRef}
              id={searchId}
              className="fd-search__input"
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="예: 감자, 계란"
              value={p.query}
              onChange={(e) => p.onQueryChange(e.target.value)}
            />
          </span>
        </form>

        <div className="fd-picker" data-no-curl>
          {p.matchCount === 0 ? (
            <div className="fd-empty fd-note">
              <p>
                <strong>&lsquo;{trimmed}&rsquo;</strong>에 맞는 재료를 찾지 못했어요.
                <br />
                다른 이름으로 검색해 보세요.
              </p>
              <button
                type="button"
                className="fd-btn fd-btn--ghost"
                onClick={() => {
                  p.onQueryChange('');
                  inputRef.current?.focus();
                }}
              >
                검색어 지우기
              </button>
            </div>
          ) : (
            <ul className="fd-index" aria-label="주재료 후보">
              {p.items.map((item, i) => {
                const on = selectedIds.has(item.id);
                const locked = full && !on;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="fd-opt"
                      aria-pressed={on}
                      aria-disabled={locked || undefined}
                      aria-describedby={locked ? fullId : undefined}
                      onClick={() => {
                        if (!locked) p.onToggle(item.id);
                      }}
                    >
                      <span className="fd-opt__no" aria-hidden="true">
                        {String(firstNo + i).padStart(2, '0')}
                      </span>
                      <span className="fd-opt__label">
                        <Label text={item.label} />
                      </span>
                      <span className="fd-opt__check" aria-hidden="true">
                        {on ? '✓' : ''}
                      </span>
                    </button>
                  </li>
                );
              })}
              {Array.from({ length: blanks }, (_, i) => (
                <li key={`blank-${i}`} className="fd-index__blank" aria-hidden="true" />
              ))}
            </ul>
          )}

          <div className="fd-picker__bar">
            <p className="fd-picker__count" aria-live="polite">
              {p.matchCount > 0 ? (
                <>
                  {trimmed ? '검색 결과 ' : '재료 '}
                  <strong>{p.matchCount}</strong>개
                </>
              ) : (
                '검색 결과 없음'
              )}
            </p>
            {p.matchCount > 0 && p.listPageCount > 1 ? (
              <div className="fd-pager" role="group" aria-label="재료 목록 페이지">
                <button
                  type="button"
                  className="fd-btn fd-btn--icon"
                  aria-label="이전 목록"
                  disabled={p.listPage <= 0}
                  onClick={() => p.onListPage(p.listPage - 1)}
                >
                  ‹
                </button>
                <span className="fd-pager__no">
                  <span className="fd-sr-only">목록 </span>
                  {p.listPage + 1} / {p.listPageCount}
                </span>
                <button
                  type="button"
                  className="fd-btn fd-btn--icon"
                  aria-label="다음 목록"
                  disabled={p.listPage >= p.listPageCount - 1}
                  onClick={() => p.onListPage(p.listPage + 1)}
                >
                  ›
                </button>
              </div>
            ) : null}
          </div>
        </div>

        <div className="fd-chosen" data-no-curl>
          <p className="fd-chosen__label">
            <Heart className="fd-chosen__heart" />
            고른 재료{' '}
            <span className="fd-chosen__count">
              {p.selected.length}/{p.maxMain}
            </span>
          </p>
          {p.selected.length === 0 ? (
            <p className="fd-chosen__empty">아직 고른 재료가 없어요. 1~{p.maxMain}개를 골라 주세요.</p>
          ) : (
            <ul className="fd-chips" aria-label="고른 재료">
              {p.selected.map((s) => (
                <li key={s.id}>
                  <button type="button" className="fd-chip" aria-label={`${s.label} 선택 해제`} onClick={() => p.onToggle(s.id)}>
                    <Label text={s.label} />
                    <span className="fd-chip__x" aria-hidden="true">
                      ×
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {full ? (
            <p id={fullId} className="fd-chosen__full" role="note">
              최대 {p.maxMain}개까지 고를 수 있어요. 바꾸려면 ×로 하나를 지워 주세요.
            </p>
          ) : null}
        </div>
      </div>
    </PageShell>
  );
}
