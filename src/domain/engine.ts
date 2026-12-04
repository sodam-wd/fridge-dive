// Fridge Dive! engine — owned by the engine teammate. Implements EngineApi (types.ts).
// Pure and deterministic: no network, no storage, no mutation of inputs.
import { DISHES, INGREDIENTS, MAIN_IDS } from './data.ts';
import {
  OPTION_MAX,
  OPTION_MIN,
  QUESTION_MAX,
  type Dish,
  type EngineApi,
  type Ingredient,
  type IngredientId,
  type Question,
  type Result,
  type Session,
} from './types.ts';

const PROMPT = '이 중에 지금 있는 재료를 모두 골라 주세요';
/** Value of a dish with n unconfirmed required ingredients: ready = 1, one missing = 0.5, … */
const closeness = (n: number) => 0.5 ** n;
/** Tiny bonus for asking an optional ingredient (only enriches "활용 재료", never unlocks a dish). */
const OPTIONAL_WEIGHT = 0.01;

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

interface Target {
  /** Unconfirmed required ingredients. */
  unknown: IngredientId[];
  /** Dishes needing a main as a required item (and using more mains) matter more. */
  weight: number;
}

/**
 * D22: only QUESTION_MAX × OPTION_MAX ingredients can ever be confirmed, so every slot must count.
 * Greedily plan the remaining slots: each step adds the ingredient whose confirmation raises the
 * total closeness-to-ready of the candidate dishes the most. Shared required items (소금, 식용유,
 * 양파, 대파 …) naturally win because they move many dishes at once. The current question asks the
 * first slots of that plan; the plan is rebuilt after every answer, so it adapts to "no" answers.
 */
function planOptions(targets: Target[], optional: Map<IngredientId, number>, slots: number): IngredientId[] {
  const pool = new Set<IngredientId>(optional.keys());
  for (const t of targets) t.unknown.forEach((id) => pool.add(id));
  const remaining = targets.map((t) => new Set(t.unknown));
  const plan: IngredientId[] = [];
  while (plan.length < slots && pool.size > 0) {
    let best: IngredientId | undefined;
    let bestGain = -1;
    for (const id of pool) {
      let gain = optional.get(id) ?? 0;
      targets.forEach((t, n) => {
        const left = remaining[n];
        if (left.has(id)) gain += t.weight * (closeness(left.size - 1) - closeness(left.size));
      });
      if (gain > bestGain || (gain === bestGain && order(id) < order(best!))) {
        best = id;
        bestGain = gain;
      }
    }
    if (best === undefined || bestGain <= 0) break;
    plan.push(best);
    pool.delete(best);
    remaining.forEach((left) => left.delete(best!));
  }
  return plan;
}

function nextQuestion(s: Session): Question | null {
  const asked = s.questionHistory.length;
  if (asked >= QUESTION_MAX) return null;
  const dishes = candidateDishes(s);
  if (dishes.length === 0) return null;

  const known = knownSet(s);
  const targets: Target[] = [];
  const optional = new Map<IngredientId, number>();
  for (const d of dishes) {
    const requiredMains = s.mainIds.filter((id) => d.requiredIds.includes(id)).length;
    const weight = requiredMains > 0 ? 1 + 0.5 * (requiredMains - 1) : 0.5;
    const unknown = d.requiredIds.filter((id) => !known.has(id));
    if (unknown.length > 0) targets.push({ unknown, weight });
    for (const id of d.optionalIds) {
      if (!known.has(id)) optional.set(id, (optional.get(id) ?? 0) + OPTIONAL_WEIGHT * weight);
    }
  }

  const pagesLeft = QUESTION_MAX - asked;
  const plan = planOptions(targets, optional, pagesLeft * OPTION_MAX);
  if (plan.length < OPTION_MIN) return null;

  // Spread a small plan so it still fills the remaining pages; a big one uses OPTION_MAX per page.
  const size = Math.min(OPTION_MAX, Math.max(OPTION_MIN, Math.ceil(plan.length / pagesLeft)));
  const options = plan.slice(0, size);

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
