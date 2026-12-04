// Editorial magazine UI (U1/U2 "sticker diary magazine"). Public surface used by App.tsx.
// D24: Jua (OFL) bundled locally via @fontsource — unicode-range subsets, no external CDN.
import '@fontsource/jua/index.css';
import './styles/base.css';
import './styles/pages.css';

export { MagazineFrame } from './components/MagazineFrame.tsx';
export { CoverPage } from './pages/CoverPage.tsx';
export { MainPage } from './pages/MainPage.tsx';
export { QuestionPage } from './pages/QuestionPage.tsx';
export { ResultsPage } from './pages/ResultsPage.tsx';
