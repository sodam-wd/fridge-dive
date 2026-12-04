import { useId, useRef } from 'react';
import type { CoverPageProps } from '../../contracts.ts';
import { asset } from '../components/asset.ts';
import { PageShell } from '../components/PageShell.tsx';
import { useFocusOnChange } from '../components/useFocusOnChange.ts';

export function CoverPage({ onStart }: CoverPageProps) {
  const headingId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  useFocusOnChange(headingRef, 'cover');

  return (
    <PageShell
      tone="paper"
      className="fd-cover"
      kicker={
        <>
          VOL.08 <span aria-hidden="true">/</span> FOOD DISCOVERY MAG.
        </>
      }
      folio="00"
      labelledBy={headingId}
      navLabel="시작"
      nav={
        <>
          <button type="button" className="fd-btn fd-btn--primary fd-btn--xl" onClick={onStart}>
            LET&rsquo;S DIVE!
          </button>
          <p className="fd-corner-hint" aria-hidden="true">
            모서리를 잡고 넘겨도 돼요 <span className="fd-corner-hint__arrow">↘</span>
          </p>
        </>
      }
    >
      <div className="fd-cover__grid">
        <div className="fd-cover__title">
          <h1 id={headingId} ref={headingRef} tabIndex={-1} data-curl-focus className="fd-cover__logo">
            <img src={asset('logo.png')} alt="Fridge Dive!" draggable={false} />
          </h1>
          <p className="fd-cover__tagline">
            <span className="fd-sticker">남은 재료, 새로운 발견</span>
          </p>
          <p className="fd-cover__lede">
            쓰고 싶은 재료 하나에서 시작해, 몇 가지 질문으로 오늘의 요리를 찾아요.
          </p>
        </div>
        <div className="fd-cover__visual">
          <span className="fd-cover__panel" aria-hidden="true" />
          <img
            className="fd-cover__fridge"
            src={asset('fridge-closed.png')}
            alt="닫혀 있는 실버 냉장고"
            draggable={false}
          />
          <span className="fd-cover__issue" aria-hidden="true">
            DIVE
            <br />
            IN!
          </span>
        </div>
      </div>
    </PageShell>
  );
}
