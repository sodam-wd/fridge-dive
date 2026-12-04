import { useId, useRef } from 'react';
import type { ResultItem, ResultsPageProps } from '../../contracts.ts';
import type { Ingredient } from '../../domain/types.ts';
import { BtnLabel } from '../components/BtnLabel.tsx';
import { CurlyArrow, Heart, Sparkle, Squiggle, Star, Tape } from '../components/Doodles.tsx';
import { PageShell } from '../components/PageShell.tsx';
import { useFitReport } from '../components/useFitReport.ts';
import { useFocusOnChange } from '../components/useFocusOnChange.ts';

const labels = (xs: Ingredient[]) => xs.map((x) => x.label);

function Article({ item, no, oneMissing }: { item: ResultItem; no: number; oneMissing: boolean }) {
  const combo = labels(item.usedMains);
  const used = labels(item.used);
  // Flat grid (no wrapper) so the compact link can sit beside the dish name (D25).
  return (
    <li className="fd-article" data-fit-item>
      <Tape className="fd-tape--mini fd-article__tape" />
      <p className="fd-article__no" aria-hidden="true">
        <span>No.</span>
        {no}
      </p>
      <p className="fd-article__combo">
        <span className="fd-sr-only">재료 조합: </span>
        {combo.map((c, i) => (
          <span key={c}>
            {i > 0 ? <span aria-hidden="true"> × </span> : null}
            {c}
            {i < combo.length - 1 ? <span className="fd-sr-only">, </span> : null}
          </span>
        ))}
      </p>
      <h2 className="fd-article__dish">{item.dish.name}</h2>
      <p className="fd-article__used">
        <span className="fd-article__tag">활용 재료</span> {used.length > 0 ? used.join(', ') : '주재료만으로 충분해요'}
      </p>
      {oneMissing && item.missing.length > 0 ? (
        <p className="fd-article__missing">
          <span className="fd-article__tag">부족한 재료</span> <strong>{labels(item.missing).join(', ')}</strong>
          <span className="fd-sr-only"> 하나만 더 있으면 돼요</span>
        </p>
      ) : null}
      <a className="fd-link" href={item.url} target="_blank" rel="noopener noreferrer" data-no-curl>
        레시피<span className="fd-link__more"> 찾아보기</span> <span aria-hidden="true">↗</span>
        <span className="fd-sr-only"> ({item.dish.name}, 네이버 검색 새 탭에서 열림)</span>
      </a>
    </li>
  );
}

export function ResultsPage(p: ResultsPageProps) {
  const uid = useId();
  const headingId = `${uid}-h`;
  const headingRef = useRef<HTMLHeadingElement>(null);
  useFocusOnChange(headingRef, `results-${p.variant}-${p.page}`);

  const oneMissing = p.variant === 'oneMissing';
  const empty = !oneMissing && p.totalReady === 0;
  const mains = labels(p.mains).join(' + ');
  // Items per page is decided by App (D25: shrinks to fit). Non-last pages are always full,
  // and the last page ends at totalReady, so numbering stays exact for any page size.
  const lastPage = p.page >= p.pageCount - 1;
  const firstNo = oneMissing
    ? 1
    : lastPage
      ? Math.max(1, p.totalReady - p.items.length + 1)
      : p.page * p.items.length + 1;

  const stackRef = useRef<HTMLDivElement>(null);
  useFitReport(stackRef, p.onFit, [p.items, p.page, p.compact, p.variant, p.onFit]);

  const kicker = oneMissing ? (
    <>
      YOUR SPECIAL ISSUE <span aria-hidden="true">·</span> P.S.
    </>
  ) : (
    <>YOUR SPECIAL ISSUE</>
  );
  const folio = oneMissing ? 'P.S.' : `R${p.page + 1}`;

  const nav = (
    <>
      <button type="button" className="fd-btn fd-btn--ghost" onClick={p.onPrev}>
        <BtnLabel before="←" ko={<span className="fd-btn__opt fd-btn__opt--prev">이전</span>} en="PREV" />
      </button>
      {p.hasMore ? (
        <button type="button" className={`fd-btn ${empty ? 'fd-btn--ghost' : 'fd-btn--primary'}`} onClick={p.onMore}>
          <BtnLabel ko="추가 결과" en="MORE" />
        </button>
      ) : null}
      <button type="button" className="fd-btn fd-btn--ghost" onClick={p.onRestart}>
        <BtnLabel
          ko={
            <>
              다시<span className="fd-btn__opt fd-btn__opt--restart"> 시작</span>
            </>
          }
          en="RESTART"
        />
      </button>
    </>
  );

  return (
    <PageShell
      tone="paper"
      className={`fd-results${oneMissing ? ' fd-results--missing' : ''}${empty ? ' fd-results--empty' : ''}${p.compact ? ' is-compact' : ''}`}
      kicker={kicker}
      folio={folio}
      labelledBy={headingId}
      nav={nav}
      deco={
        <>
          <Tape className="fd-tape--tl fd-tape--cobalt" />
          <Star className="fd-results__star" />
          <Sparkle className="fd-results__sparkle" />
        </>
      }
    >
      <div ref={stackRef} className="fd-center fd-results__stack">
        <div className="fd-head">
          <p className="fd-display" lang="en" aria-hidden="true">
            <span className="fd-display__text">
              {oneMissing ? 'Just one more!' : empty ? 'Not yet, chef.' : 'Your fridge, remixed!'}
            </span>
            <Squiggle className="fd-display__squiggle" />
          </p>
          <h1 id={headingId} ref={headingRef} tabIndex={-1} data-curl-focus className="fd-deck">
            {oneMissing
              ? '재료 하나만 더 있으면'
              : empty
                ? '지금 확인한 재료로는 바로 만들 요리를 찾지 못했어요'
                : `${mains}${mains ? '로 ' : ''}만드는 이번 호의 요리`}
          </h1>
          {!empty ? (
            <p className="fd-results__meta">
              {oneMissing ? (
                '아래 재료 하나만 구하면 만들 수 있어요.'
              ) : (
                <>
                  바로 만들 수 있는 요리 <strong>{p.totalReady}</strong>가지 <span aria-hidden="true">·</span>{' '}
                  <span className="fd-results__page">
                    {p.page + 1} / {p.pageCount}
                    <span className="fd-sr-only"> 페이지</span>
                  </span>
                </>
              )}
            </p>
          ) : null}
        </div>

        {empty ? (
          <div className="fd-results__empty fd-note">
            <Heart className="fd-results__empty-heart" />
            <p>
              주재료를 바꾸거나 다른 재료를 더 골라 보세요. 확인하지 않은 재료가 필요한 요리는 정확하지 않을 수 있어
              추천하지 않았어요.
            </p>
            {p.hasMore ? <p>재료 하나만 더 있으면 만들 수 있는 요리는 &lsquo;추가 결과&rsquo;에서 볼 수 있어요.</p> : null}
            {/* In the note (not the nav) so the nav row stays one line on narrow phones (D25). */}
            <button type="button" className="fd-btn fd-btn--primary" onClick={p.onEditIngredients} data-no-curl>
              재료 수정
              <span className="fd-btn__en" lang="en" aria-hidden="true">
                EDIT
              </span>
            </button>
            <CurlyArrow className="fd-results__empty-arrow" />
          </div>
        ) : (
          <ol className={`fd-articles fd-articles--n${p.items.length}`} start={firstNo}>
            {p.items.map((item, i) => (
              <Article key={item.dish.id} item={item} no={firstNo + i} oneMissing={oneMissing} />
            ))}
          </ol>
        )}
      </div>
    </PageShell>
  );
}
