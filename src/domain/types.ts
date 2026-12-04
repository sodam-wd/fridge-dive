// Shared contract — owned by the leader. Changes require leader approval.
// engine (src/domain/engine.ts, data.ts), editorial (src/ui/**) and motion (src/motion/**)
// all build against these types. Import with explicit `.ts` extensions.

export type IngredientId = string;
export type DishId = string;

export interface Ingredient {
  id: IngredientId;
  /** Korean display label, e.g. "감자" */
  label: string;
  /** Alternative search spellings, e.g. ["포테이토"] */
  aliases: string[];
}

export interface Dish {
  id: DishId;
  /** Korean dish name, e.g. "감자 오믈렛" */
  name: string;
  /** Every one of these must be confirmed available for the dish to be "ready". */
  requiredIds: IngredientId[];
  /** Nice-to-have ingredients; used for ranking and "활용 재료" display only. */
  optionalIds: IngredientId[];
  /** Text passed to the external search, e.g. "감자 오믈렛 레시피" */
  searchTerm: string;
}

export interface Question {
  id: string;
  /** Korean question line, e.g. "이 중에 냉장고에 있는 재료를 모두 골라 주세요" */
  prompt: string;
  /** 2–4 ingredient ids (D22), never including already-confirmed or main ingredients. */
  optionIds: IngredientId[];
}

export interface Answer {
  questionId: string;
  /** Selected ids. Empty array = "해당 없음" (none of them). */
  selectedIds: IngredientId[];
}

export interface Session {
  /** 1–3 main ingredients chosen on P01. Treated as available. */
  mainIds: IngredientId[];
  /** Confirmed available (excludes mainIds). */
  availableIds: IngredientId[];
  /** Confirmed not available. */
  unavailableIds: IngredientId[];
  answers: Answer[];
  questionHistory: Question[];
}

export interface Result {
  dishId: DishId;
  /** Main ingredients this dish uses. */
  usedMainIds: IngredientId[];
  /** Other confirmed ingredients this dish uses (required + optional). */
  usedIds: IngredientId[];
  /** Required ingredients not confirmed available. Empty for ready results. */
  missingIds: IngredientId[];
}

export interface Recommendation {
  /** All required confirmed. Sorted: usedMain count desc → used count desc → dishId asc. */
  ready: Result[];
  /** Exactly one required ingredient missing (P1 page). Same sort. */
  oneMissing: Result[];
}

export const MAX_MAIN = 3;
export const QUESTION_MIN = 3;
/** D22: options per question */
export const OPTION_MIN = 2;
export const OPTION_MAX = 4;
export const QUESTION_MAX = 3;
export const MAIN_PAGE_SIZE = 9;
export const MAIN_PAGE_SIZE_COMPACT = 6;

/** Public engine API implemented in src/domain/engine.ts (pure, deterministic). */
export interface EngineApi {
  /** Main-ingredient candidates matching query (label/aliases, case/space-insensitive). Empty query → all candidates, stable order. */
  searchIngredients(query: string): Ingredient[];
  getIngredient(id: IngredientId): Ingredient | undefined;
  getDish(id: DishId): Dish | undefined;
  createSession(mainIds: IngredientId[]): Session;
  /** Next question or null when budget (QUESTION_MAX) reached or nothing useful left to ask. */
  nextQuestion(session: Session): Question | null;
  /** Returns a new session: selected → available, other options → unavailable, answer + question appended. */
  applyAnswer(session: Session, question: Question, selectedIds: IngredientId[]): Session;
  recommend(session: Session): Recommendation;
  /** https://search.naver.com/search.naver?query=<encodeURIComponent(searchTerm)> */
  searchUrl(dish: Dish): string;
}
