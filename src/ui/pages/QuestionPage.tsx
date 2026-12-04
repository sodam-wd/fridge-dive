import { useId, useRef } from 'react';
import type { QuestionPageProps } from '../../contracts.ts';
import { asset } from '../components/asset.ts';
import { Label } from '../components/Label.tsx';
import { PageShell, type Tone } from '../components/PageShell.tsx';
import { useFocusOnChange } from '../components/useFocusOnChange.ts';

const TONES: Tone[] = ['paper', 'yellow', 'cobalt'];
const TITLES = ['Better together!', 'One more thing!'];
const pad2 = (n: number) => String(n).padStart(2, '0');

export function QuestionPage(p: QuestionPageProps) {
  const uid = useId();
  const headingId = `${uid}-h`;
  const hintId = `${uid}-hint`;
  const headingRef = useRef<HTMLHeadingElement>(null);
  useFocusOnChange(headingRef, `question-${p.index}-${p.question.id}`);

  const tone = TONES[p.index % TONES.length];
  const title = TITLES[p.index % TITLES.length];
  const no = pad2(p.index + 1);
  const selected = new Set(p.selectedIds);
  // Images only on paper/yellow pages and when the viewport is roomy.
  const showStill = !p.compact && tone !== 'cobalt';

  const next = () => {
    if (p.canNext) p.onNext();
  };

  return (
    <PageShell
      tone={tone}
      className={`fd-question${p.compact ? ' is-compact' : ''}`}
      kicker={<>QUESTION {no}</>}
      folio={pad2(p.index + 2)}
      labelledBy={headingId}
      nav={
        <>
          <button type="button" className="fd-btn fd-btn--ghost" onClick={p.onPrev}>
            <span aria-hidden="true">←</span> 이전
          </button>
          <button
            type="button"
            className="fd-btn fd-btn--primary"
            aria-disabled={!p.canNext}
            aria-describedby={p.canNext ? undefined : hintId}
            onClick={next}
          >
            다음 <span aria-hidden="true">→</span>
          </button>
          {!p.canNext ? (
            <span id={hintId} className="fd-nav__hint">
              있는 재료를 고르거나 &lsquo;해당 없음&rsquo;을 눌러 주세요
            </span>
          ) : null}
        </>
      }
    >
      <div className="fd-question__layout">
        <div className="fd-question__head">
          <p className="fd-display fd-display--big" lang="en" aria-hidden="true">
            {title}
          </p>
          <p className="fd-question__mains">
            <span className="fd-question__mains-label">현재 주재료</span>{' '}
            {p.mains.map((m, i) => (
              <span key={m.id}>
                {i > 0 ? <span aria-hidden="true"> + </span> : null}
                <strong>
                  <Label text={m.label} />
                </strong>
                {i < p.mains.length - 1 ? <span className="fd-sr-only">,</span> : null}
              </span>
            ))}
          </p>
          <h1 id={headingId} ref={headingRef} tabIndex={-1} data-curl-focus className="fd-deck">
            <span className="fd-sr-only">질문 {p.index + 1}. </span>
            {p.question.prompt}
          </h1>
          <p className="fd-question__help">여러 개 고를 수 있어요.</p>
          {showStill ? (
            <img className="fd-question__still fd-deco" src={asset('ingredients.png')} alt="" aria-hidden="true" draggable={false} />
          ) : null}
        </div>

        <div className="fd-answers" role="group" aria-labelledby={headingId} data-no-curl>
          <ul className={`fd-answers__list fd-answers__list--n${p.options.length}`}>
            {p.options.map((o) => {
              const on = selected.has(o.id);
              return (
                <li key={o.id}>
                  <button type="button" className="fd-opt fd-opt--answer" aria-pressed={on} onClick={() => p.onToggle(o.id)}>
                    <span className="fd-opt__box" aria-hidden="true">
                      {on ? '✓' : ''}
                    </span>
                    <span className="fd-opt__label">
                      <Label text={o.label} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <button type="button" className="fd-opt fd-opt--none" aria-pressed={p.none} onClick={p.onToggleNone}>
            <span className="fd-opt__box" aria-hidden="true">
              {p.none ? '✓' : ''}
            </span>
            <span className="fd-opt__label">해당 없음</span>
            <span className="fd-opt__sub">이 중엔 없어요</span>
          </button>
        </div>

        <p className="fd-question__bigno fd-deco" aria-hidden="true">
          <span>Q.{no}</span>
        </p>
      </div>
    </PageShell>
  );
}
