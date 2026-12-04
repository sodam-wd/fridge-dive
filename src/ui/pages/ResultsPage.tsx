import { useId, useRef } from 'react';
import type { ResultItem, ResultsPageProps } from '../../contracts.ts';
import type { Ingredient } from '../../domain/types.ts';
import { CurlyArrow, Heart, Sparkle, Squiggle, Star, Tape } from '../components/Doodles.tsx';
import { PageShell } from '../components/PageShell.tsx';
import { useFocusOnChange } from '../components/useFocusOnChange.ts';

const labels = (xs: Ingredient[]) => xs.map((x) => x.label);

function Article({ item, no, oneMissing }: { item: ResultItem; no: number; oneMissing: boolean }) {
  const combo = labels(item.usedMains);
  const used = labels(item.used);
  return (
    <li className="fd-article">
      <Tape className="fd-tape--mini fd-article__tape" />
      <p className="fd-article__no" aria-hidden="true">
        <span>No.</span>
        {no}
      </p>
      <div className="fd-article__body">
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
      </div>
      <a className="fd-link" href={item.url} target="_blank" rel="noopener noreferrer" data-no-curl>
        레시피 찾아보기 <span aria-hidden="true">↗</span>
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
  const perPage = p.compact ? 2 : 3;
  const firstNo = oneMissing ? 1 : p.page * perPage + 1;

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
        <span aria-hidden="true">←</span> 이전
      </button>
      {empty ? (
        <button type="button" className="fd-btn fd-btn--primary" onClick={p.onEditIngredients}>
          재료 수정
        </button>
      ) : null}
      {p.hasMore ? (
        <button type="button" className={`fd-btn ${empty ? 'fd-btn--ghost' : 'fd-btn--primary'}`} onClick={p.onMore}>
          추가 결과 <span aria-hidden="true">→</span>
        </button>
      ) : null}
      <button type="button" className="fd-btn fd-btn--ghost" onClick={p.onRestart}>
        다시 시작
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
      <div className="fd-center fd-results__stack">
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
