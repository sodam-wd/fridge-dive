// Fridge Dive! engine — owned by the engine teammate. Implements EngineApi (types.ts).
// Pure and deterministic: no network, no storage, no mutation of inputs.
import { DISHES, INGREDIENTS, MAIN_IDS } from './data.ts';
import {
  QUESTION_MAX,
  QUESTION_MIN,
  type Dish,
  type EngineApi,
  type Ingredient,
  type IngredientId,
  type Question,
  type Result,
  type Session,
} from './types.ts';

const OPTION_MIN = 2;
const OPTION_MAX = 6;
const PROMPT = '이 중에 지금 있는 재료를 모두 골라 주세요';
/** Weight of an optional-ingredient use relative to a required one when scoring question options. */
const OPTIONAL_WEIGHT = 0.25;
/** After QUESTION_MIN questions, keep asking only while some dish is within this many unknown required ingredients. */
const NEAR_UNKNOWN_LIMIT = 2;

const INGREDIENT_BY_ID = new Map(INGREDIENTS.map((i) => [i.id, i]));
const DISH_BY_ID = new Map(DISHES.map((d) => [d.id, d]));
/** Stable tie-break order = position in INGREDIENTS. */
const INGREDIENT_ORDER = new Map(INGREDIENTS.map((i, n) => [i.id, n]));
const MAIN_INGREDIENTS: Ingredient[] = MAIN_IDS.map((id) => INGREDIENT_BY_ID.get(id)).filter(
  (i): i is Ingredient => !!i,
);

const normalize = (s: string) => s.normalize('NFC').toLowerCase().replace(/\s+/g, '');
const SEARCH_KEYS = new Map(MAIN_INGREDIENTS.map((i) => [i.id, [i.label, ...i.aliases].map(normalize)]));

const dishIds = (d: Dish) => [...d.requiredIds, ...d.optionalIds];
const order = (id: IngredientId) => INGREDIENT_ORDER.get(id) ?? Number.MAX_SAFE_INTEGER;

/** Dishes that use ≥1 main ingredient and are not already impossible. */
function candidateDishes(s: Session): Dish[] {
  const unavailable = new Set(s.unavailableIds);
  return DISHES.filter(
    (d) => dishIds(d).some((id) => s.mainIds.includes(id)) && !d.requiredIds.some((id) => unavailable.has(id)),
  );
}

function knownSet(s: Session): Set<IngredientId> {
  const known = new Set<IngredientId>([...s.mainIds, ...s.availableIds, ...s.unavailableIds]);
  for (const q of s.questionHistory) for (const id of q.optionIds) known.add(id);
  return known;
}

function nextQuestion(s: Session): Question | null {
  const asked = s.questionHistory.length;
  if (asked >= QUESTION_MAX) return null;
  const dishes = candidateDishes(s);
  if (dishes.length === 0) return null;

  const known = knownSet(s);
  const have = new Set([...s.mainIds, ...s.availableIds]);
  const reqScore = new Map<IngredientId, number>();
  const optScore = new Map<IngredientId, number>();
  let nearExists = false;

  for (const d of dishes) {
    const unknownReq = d.requiredIds.filter((id) => !have.has(id) && !known.has(id));
    if (unknownReq.length > 0 && unknownReq.length <= NEAR_UNKNOWN_LIMIT) nearExists = true;
    // Dishes closer to "ready" make their missing ingredients more valuable to ask about.
    const w = unknownReq.length > 0 ? 1 / unknownReq.length : 0;
    for (const id of unknownReq) reqScore.set(id, (reqScore.get(id) ?? 0) + w);
    for (const id of d.optionalIds) {
      if (!known.has(id)) optScore.set(id, (optScore.get(id) ?? 0) + OPTIONAL_WEIGHT);
    }
  }

  // Stop once the minimum is reached and nothing close to ready is left to unlock.
  if (asked >= QUESTION_MIN && (reqScore.size === 0 || !nearExists)) return null;

  const score = (id: IngredientId) => (reqScore.get(id) ?? 0) + (optScore.get(id) ?? 0);
  const byScore = (a: IngredientId, b: IngredientId) => score(b) - score(a) || order(a) - order(b);
  // Required-unlocking ingredients first, then optional ones (they only enrich "활용 재료").
  const pool = [
    ...[...reqScore.keys()].sort(byScore),
    ...[...optScore.keys()].filter((id) => !reqScore.has(id)).sort(byScore),
  ];
  if (pool.length < OPTION_MIN) return null;

  // Spread the pool so small pools still reach QUESTION_MIN questions; big pools use 6 per page.
  const pagesLeft = asked < QUESTION_MIN ? QUESTION_MIN - asked : QUESTION_MAX - asked;
  const size = Math.min(OPTION_MAX, Math.max(OPTION_MIN, Math.ceil(pool.length / pagesLeft)));
  const options = pool.slice(0, size);

  return { id: `q${asked + 1}-${options.join('.')}`, prompt: PROMPT, optionIds: options };
}

function applyAnswer(s: Session, q: Question, selectedIds: IngredientId[]): Session {
  const selected = q.optionIds.filter((id) => selectedIds.includes(id));
  const rejected = q.optionIds.filter((id) => !selected.includes(id));
  const dedupe = (ids: IngredientId[]) => [...new Set(ids)];
  return {
    mainIds: [...s.mainIds],
    availableIds: dedupe([...s.availableIds.filter((id) => !rejected.includes(id)), ...selected]),
    unavailableIds: dedupe([...s.unavailableIds.filter((id) => !selected.includes(id)), ...rejected]),
    answers: [...s.answers, { questionId: q.id, selectedIds: selected }],
    questionHistory: [...s.questionHistory, q],
  };
}

function recommend(s: Session) {
  const have = new Set([...s.mainIds, ...s.availableIds]);
  const ready: Result[] = [];
  const oneMissing: Result[] = [];
  for (const d of DISHES) {
    const ids = dishIds(d);
    const usedMainIds = s.mainIds.filter((id) => ids.includes(id));
    if (usedMainIds.length === 0) continue;
    const usedIds = ids.filter((id) => !s.mainIds.includes(id) && have.has(id));
    const missingIds = d.requiredIds.filter((id) => !have.has(id));
    const r: Result = { dishId: d.id, usedMainIds, usedIds, missingIds };
    if (missingIds.length === 0) ready.push(r);
    else if (missingIds.length === 1) oneMissing.push(r);
  }
  const sort = (a: Result, b: Result) =>
    b.usedMainIds.length - a.usedMainIds.length ||
    b.usedIds.length - a.usedIds.length ||
    (a.dishId < b.dishId ? -1 : a.dishId > b.dishId ? 1 : 0);
  return { ready: ready.sort(sort), oneMissing: oneMissing.sort(sort) };
}

export const engine: EngineApi = {
  searchIngredients(query) {
    const q = normalize(query);
    if (!q) return [...MAIN_INGREDIENTS];
    return MAIN_INGREDIENTS.filter((i) => SEARCH_KEYS.get(i.id)!.some((k) => k.includes(q)));
  },
  getIngredient: (id) => INGREDIENT_BY_ID.get(id),
  getDish: (id) => DISH_BY_ID.get(id),
  createSession: (mainIds) => ({
    mainIds: [...new Set(mainIds)].filter((id) => INGREDIENT_BY_ID.has(id)),
    availableIds: [],
    unavailableIds: [],
    answers: [],
    questionHistory: [],
  }),
  nextQuestion,
  applyAnswer,
  recommend,
  searchUrl: (d) => `https://search.naver.com/search.naver?query=${encodeURIComponent(d.searchTerm)}`,
};
