import { useId, useRef } from 'react';
import type { QuestionPageProps } from '../../contracts.ts';
import { asset } from '../components/asset.ts';
import { BtnLabel } from '../components/BtnLabel.tsx';
import { Heart, Sparkle, Squiggle, Star, Tape } from '../components/Doodles.tsx';
import { Label } from '../components/Label.tsx';
import { PageShell, type Tone } from '../components/PageShell.tsx';
import { useFocusOnChange } from '../components/useFocusOnChange.ts';

const TONES: Tone[] = ['paper', 'yellow', 'cobalt'];
const TITLES = ['Better together!', 'One more thing!', 'Almost there!'];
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
  // The still-life photo only on paper/yellow pages and when the viewport is roomy.
  const showStill = !p.compact && tone !== 'cobalt';

  const next = () => {
    if (p.canNext) p.onNext();
  };

  return (
    <PageShell
      tone={tone}
      className={`fd-question fd-question--${p.index % 3}${p.compact ? ' is-compact' : ''}`}
      kicker={<>QUESTION {no}</>}
      folio={pad2(p.index + 2)}
      labelledBy={headingId}
      deco={
        <>
          <span className="fd-bigno">Q{p.index + 1}</span>
          <Tape className={p.index % 2 ? 'fd-tape--tl' : 'fd-tape--tr'} />
          <Star className="fd-question__star" />
          <Heart className="fd-question__heart" />
        </>
      }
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
              있는 재료를 고르거나 &lsquo;해당 없음&rsquo;을 눌러 주세요
            </span>
          ) : null}
        </>
      }
    >
      <div className="fd-center fd-question__stack">
        <div className="fd-head">
          {showStill ? (
            <span className="fd-question__still fd-deco" aria-hidden="true">
              <Tape className="fd-tape--mini" />
              <img src={asset('ingredients.png')} alt="" draggable={false} />
            </span>
          ) : null}
          <p className="fd-display" lang="en" aria-hidden="true">
            <span className="fd-display__text">{title}</span>
            <Squiggle className="fd-display__squiggle" />
            <Sparkle className="fd-display__sparkle" />
          </p>
          <p className="fd-question__mains">
            <span className="fd-question__mains-label">오늘의 주재료</span>{' '}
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
          <p className="fd-question__help">여러 개 골라도 돼요. 톡톡!</p>
        </div>

        <div className="fd-answers" role="group" aria-labelledby={headingId} data-no-curl>
          <ul className={`fd-answers__list fd-answers__list--n${p.options.length}`}>
            {p.options.map((o, i) => {
              const on = selected.has(o.id);
              return (
                <li key={o.id}>
                  <button type="button" className="fd-opt fd-opt--answer" aria-pressed={on} onClick={() => p.onToggle(o.id)}>
                    <span className="fd-opt__no" aria-hidden="true">
                      {pad2(i + 1)}
                    </span>
                    <span className="fd-opt__label">
                      <Label text={o.label} />
                    </span>
                    <span className="fd-opt__check" aria-hidden="true">
                      {on ? '✓' : ''}
                    </span>
                  </button>
                </li>
              );
            })}
            {p.options.length % 2 ? <li className="fd-answers__blank" aria-hidden="true" /> : null}
          </ul>
          <button type="button" className="fd-opt fd-opt--none" aria-pressed={p.none} onClick={p.onToggleNone}>
            <span className="fd-opt__no" aria-hidden="true">
              —
            </span>
            <span className="fd-opt__label">해당 없음</span>
            <span className="fd-opt__sub">이 중엔 없어요</span>
            <span className="fd-opt__check" aria-hidden="true">
              {p.none ? '✓' : ''}
            </span>
          </button>
        </div>
      </div>
    </PageShell>
  );
}
