// STUB from leader L0 — owned by engine teammate. Must implement EngineApi from types.ts.
import { DISHES, INGREDIENTS } from './data.ts';
import type { EngineApi, Session } from './types.ts';

export const engine: EngineApi = {
  searchIngredients: (q) => INGREDIENTS.filter((i) => i.label.includes(q.trim())),
  getIngredient: (id) => INGREDIENTS.find((i) => i.id === id),
  getDish: (id) => DISHES.find((d) => d.id === id),
  createSession: (mainIds): Session => ({ mainIds, availableIds: [], unavailableIds: [], answers: [], questionHistory: [] }),
  nextQuestion: () => null,
  applyAnswer: (s) => s,
  recommend: () => ({ ready: [], oneMissing: [] }),
  searchUrl: (d) => `https://search.naver.com/search.naver?query=${encodeURIComponent(d.searchTerm)}`,
};
