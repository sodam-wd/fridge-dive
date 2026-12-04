// STUB from leader L0 — owned by editorial teammate. Replace with real pages.
import type { CoverPageProps, MagazineFrameProps, MainPageProps, QuestionPageProps, ResultsPageProps } from '../../contracts.ts';

export const MagazineFrame = ({ children, announce }: MagazineFrameProps) => (
  <div style={{ position: 'relative', height: '100dvh' }}>
    <div aria-live="polite" style={{ position: 'absolute', left: -9999 }}>{announce}</div>
    {children}
  </div>
);
export const CoverPage = ({ onStart }: CoverPageProps) => <button onClick={onStart}>LET'S DIVE!</button>;
export const MainPage = (p: MainPageProps) => (
  <div>
    <input value={p.query} onChange={(e) => p.onQueryChange(e.target.value)} />
    {p.items.map((i) => <button key={i.id} onClick={() => p.onToggle(i.id)}>{i.label}</button>)}
    <button disabled={!p.canNext} onClick={p.onNext}>다음</button>
  </div>
);
export const QuestionPage = (p: QuestionPageProps) => <div>{p.question.prompt}</div>;
export const ResultsPage = (p: ResultsPageProps) => <div>{p.totalReady}<button onClick={p.onRestart}>다시 시작</button></div>;
