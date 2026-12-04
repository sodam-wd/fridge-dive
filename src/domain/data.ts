// Fridge Dive! ingredient + dish data — owned by the engine teammate.
// Self-authored dish → ingredient mapping only (no recipe text, no scraped content).
//
// Seasoning policy (consistent across all dishes):
// - Only 물 (water) is left out of the data entirely and never asked about.
// - Every seasoning/sauce/fat (소금, 식용유, 간장, 고추장, 된장, 고춧가루, 설탕, 참기름, 식초,
//   마요네즈, 케첩, 굴소스, 카레가루, 후추, 깨, 마늘 …) is a normal ingredient. When a dish needs
//   it, it is listed in requiredIds and gets asked; possession is never assumed.
//   (소금 is required where no other salty seasoning such as 간장/고추장/된장 is required;
//   식용유 is required for pan-fried, stir-fried and fried dishes.)
// - Seasonings are never main ingredients; they can appear as question options.
//
// Main-ingredient policy (D26): MAIN_IDS / search contain only "hero" ingredients a dish is
// built around. Supporting items that mostly help many dishes (양파, 대파, 당근, 밥,
// 밀가루/부침가루, 치즈, 우유, 김, 마늘, 버터 …) and all seasonings are asked in questions only.
// Every dish requires at least one hero ingredient, so every dish stays reachable.
import type { Dish, Ingredient, IngredientId } from './types.ts';

export const INGREDIENTS: Ingredient[] = [
  // Order is the engine's stable tie-break order — keep it. Hero = main candidate (MAIN_IDS);
  // 'supporting' / 'seasoning' items are asked in questions only (D26).
  // ---- hero ingredients and supporting items (supporting marked)
  { id: 'potato', label: '감자', aliases: ['포테이토'] },
  { id: 'egg', label: '달걀', aliases: ['계란', '에그'] },
  { id: 'onion', label: '양파', aliases: [] },  // supporting
  { id: 'green_onion', label: '대파', aliases: ['파', '쪽파'] },  // supporting
  { id: 'tofu', label: '두부', aliases: [] },
  { id: 'kimchi', label: '김치', aliases: ['배추김치', '신김치'] },
  { id: 'pork', label: '돼지고기', aliases: ['삼겹살', '앞다리살', '목살', '돼지'] },
  { id: 'chicken', label: '닭고기', aliases: ['닭', '닭가슴살', '닭다리'] },
  { id: 'tuna', label: '참치캔', aliases: ['참치', '참치통조림'] },
  { id: 'ham', label: '햄', aliases: ['스팸', '통조림햄'] },
  { id: 'cheese', label: '치즈', aliases: ['슬라이스치즈', '모짜렐라'] },  // supporting
  { id: 'milk', label: '우유', aliases: [] },  // supporting
  { id: 'flour', label: '밀가루/부침가루', aliases: ['밀가루', '부침가루', '튀김가루'] },  // supporting
  { id: 'zucchini', label: '애호박', aliases: ['호박'] },
  { id: 'mushroom', label: '버섯', aliases: ['표고버섯', '새송이버섯', '팽이버섯', '양송이버섯'] },
  { id: 'carrot', label: '당근', aliases: [] },  // supporting
  { id: 'cabbage', label: '양배추', aliases: [] },
  { id: 'rice', label: '밥', aliases: ['햇반', '쌀밥', '찬밥'] },  // supporting
  { id: 'ramen', label: '라면', aliases: ['라면사리'] },
  { id: 'beef', label: '소고기', aliases: ['쇠고기', '불고기감'] },
  { id: 'sausage', label: '소시지', aliases: ['비엔나소시지'] },
  { id: 'bean_sprout', label: '콩나물', aliases: [] },
  { id: 'spinach', label: '시금치', aliases: [] },
  { id: 'tomato', label: '토마토', aliases: ['방울토마토'] },
  { id: 'eggplant', label: '가지', aliases: [] },
  { id: 'radish', label: '무', aliases: [] },
  { id: 'cucumber', label: '오이', aliases: [] },
  { id: 'bell_pepper', label: '파프리카', aliases: ['피망'] },
  { id: 'fish_cake', label: '어묵', aliases: ['오뎅'] },
  { id: 'rice_cake', label: '떡', aliases: ['떡볶이떡', '가래떡', '떡국떡'] },
  { id: 'dumpling', label: '만두', aliases: ['냉동만두'] },
  { id: 'noodle', label: '소면', aliases: ['국수'] },
  { id: 'pasta', label: '파스타면', aliases: ['스파게티', '파스타'] },
  { id: 'bread', label: '식빵', aliases: ['빵'] },
  { id: 'squid', label: '오징어', aliases: [] },
  { id: 'shrimp', label: '새우', aliases: ['칵테일새우'] },
  { id: 'anchovy', label: '멸치', aliases: ['잔멸치', '국물멸치'] },
  { id: 'seaweed', label: '김', aliases: ['김밥김', '조미김'] },  // supporting
  { id: 'dried_seaweed', label: '미역', aliases: ['건미역'] },
  { id: 'bacon', label: '베이컨', aliases: [] },
  { id: 'sweet_potato', label: '고구마', aliases: [] },
  { id: 'corn', label: '옥수수콘', aliases: ['콘', '스위트콘', '옥수수'] },
  { id: 'glass_noodle', label: '당면', aliases: [] },
  { id: 'mackerel', label: '고등어', aliases: [] },
  { id: 'garlic', label: '마늘', aliases: ['다진마늘'] },  // supporting
  { id: 'chili', label: '청양고추', aliases: ['고추', '풋고추'] },  // supporting
  { id: 'perilla', label: '깻잎', aliases: [] },  // supporting
  { id: 'butter', label: '버터', aliases: [] },  // supporting
  // ---- seasonings (asked, never main)
  { id: 'salt', label: '소금', aliases: ['맛소금'] },
  { id: 'oil', label: '식용유', aliases: ['기름', '올리브유'] },
  { id: 'soy_sauce', label: '간장', aliases: ['진간장', '국간장'] },
  { id: 'gochujang', label: '고추장', aliases: [] },
  { id: 'doenjang', label: '된장', aliases: [] },
  { id: 'gochugaru', label: '고춧가루', aliases: [] },
  { id: 'sugar', label: '설탕', aliases: [] },
  { id: 'sesame_oil', label: '참기름', aliases: ['들기름'] },
  { id: 'vinegar', label: '식초', aliases: [] },
  { id: 'mayo', label: '마요네즈', aliases: ['마요'] },
  { id: 'ketchup', label: '케첩', aliases: ['케찹'] },
  { id: 'oyster_sauce', label: '굴소스', aliases: [] },
  { id: 'curry', label: '카레가루', aliases: ['카레'] },
  { id: 'pepper', label: '후추', aliases: ['후춧가루'] },
  { id: 'sesame', label: '깨', aliases: ['통깨', '참깨'] },
];

/** Main-ingredient candidates (hero ingredients only, D26) in display order (everyday/popular first). */
export const MAIN_IDS: IngredientId[] = [
  'potato', 'egg', 'kimchi', 'tofu', 'pork', 'chicken', 'tuna', 'ham', 'zucchini', 'mushroom',
  'cabbage', 'ramen', 'beef', 'sausage', 'bean_sprout', 'spinach', 'tomato', 'eggplant', 'radish',
  'cucumber', 'bell_pepper', 'fish_cake', 'rice_cake', 'dumpling', 'noodle', 'pasta', 'bread',
  'squid', 'shrimp', 'anchovy', 'dried_seaweed', 'bacon', 'sweet_potato', 'corn', 'glass_noodle',
  'mackerel',
];

/** Supporting items + seasonings: asked in questions only, never offered as main (D26). */
export const SUPPORTING_IDS: IngredientId[] = INGREDIENTS.map((i) => i.id).filter((id) => !MAIN_IDS.includes(id));

function dish(id: string, name: string, requiredIds: IngredientId[], optionalIds: IngredientId[]): Dish {
  return { id, name, requiredIds, optionalIds, searchTerm: `${name} 레시피` };
}

export const DISHES: Dish[] = [
  dish('potato_omelette', '감자 오믈렛', ['potato', 'egg', 'onion', 'oil', 'salt'], ['cheese', 'milk', 'ham', 'butter']),
  dish('egg_roll', '달걀말이', ['egg', 'green_onion', 'oil', 'salt'], ['carrot', 'ham', 'cheese']),
  dish('carrot_egg_stirfry', '당근 달걀볶음', ['carrot', 'egg', 'oil', 'salt'], ['green_onion', 'sesame']),
  dish('tomato_egg_stirfry', '토마토 달걀볶음', ['tomato', 'egg', 'oil', 'salt'], ['green_onion', 'sugar']),
  dish('fried_rice', '달걀 볶음밥', ['rice', 'egg', 'green_onion', 'oil', 'salt'], ['ham', 'carrot', 'onion', 'zucchini']),
  dish('kimchi_stew', '김치찌개', ['kimchi', 'pork', 'green_onion'], ['tofu', 'onion', 'gochugaru']),
  dish('tuna_kimchi_stew', '참치 김치찌개', ['kimchi', 'tuna'], ['tofu', 'onion', 'green_onion', 'gochugaru']),
  dish('kimchi_fried_rice', '김치볶음밥', ['kimchi', 'rice', 'oil'], ['egg', 'ham', 'green_onion', 'sesame_oil', 'cheese']),
  dish('kimchi_pancake', '김치전', ['kimchi', 'flour', 'oil'], ['onion', 'pork', 'chili', 'squid']),
  dish('tofu_kimchi', '두부김치', ['tofu', 'kimchi', 'pork', 'oil'], ['green_onion', 'sesame_oil']),
  dish('doenjang_stew', '된장찌개', ['doenjang', 'tofu', 'zucchini'], ['potato', 'onion', 'mushroom', 'chili', 'green_onion']),
  dish('braised_tofu', '두부조림', ['tofu', 'soy_sauce', 'gochugaru', 'oil'], ['green_onion', 'onion', 'garlic']),
  dish('pan_fried_tofu', '두부부침', ['tofu', 'oil', 'salt'], ['egg', 'soy_sauce', 'green_onion']),
  dish('potato_stirfry', '감자볶음', ['potato', 'onion', 'oil', 'salt'], ['carrot', 'ham', 'bell_pepper', 'sesame']),
  dish('braised_potato', '감자조림', ['potato', 'soy_sauce', 'sugar'], ['onion', 'carrot', 'sesame']),
  dish('potato_pancake', '감자전', ['potato', 'oil', 'salt'], ['onion', 'chili', 'flour']),
  dish('zucchini_pancake', '애호박전', ['zucchini', 'flour', 'egg', 'oil', 'salt'], ['chili']),
  dish('zucchini_stirfry', '애호박볶음', ['zucchini', 'oil', 'salt'], ['onion', 'garlic', 'shrimp', 'sesame']),
  dish('jeyuk', '제육볶음', ['pork', 'gochujang', 'onion', 'oil'], ['green_onion', 'cabbage', 'carrot', 'gochugaru', 'sugar']),
  dish('gochu_japchae', '고추잡채', ['bell_pepper', 'pork', 'oyster_sauce', 'oil'], ['onion', 'green_onion']),
  dish('dakgalbi', '닭갈비', ['chicken', 'gochujang', 'cabbage', 'oil'], ['sweet_potato', 'onion', 'rice_cake', 'perilla', 'green_onion']),
  dish('dakdoritang', '닭볶음탕', ['chicken', 'potato', 'gochugaru'], ['carrot', 'onion', 'green_onion', 'soy_sauce']),
  dish('jjimdak', '찜닭', ['chicken', 'soy_sauce', 'glass_noodle', 'potato'], ['carrot', 'onion', 'chili']),
  dish('curry_rice', '카레라이스', ['curry', 'potato', 'rice'], ['chicken', 'pork', 'carrot', 'onion']),
  dish('tuna_mayo_rice', '참치마요덮밥', ['tuna', 'mayo', 'rice'], ['seaweed', 'egg', 'soy_sauce']),
  dish('tuna_pancake', '참치전', ['tuna', 'egg', 'oil', 'salt'], ['onion', 'carrot', 'flour', 'green_onion']),
  dish('budae_stew', '부대찌개', ['ham', 'kimchi', 'ramen'], ['sausage', 'tofu', 'cheese', 'green_onion', 'gochujang']),
  dish('sausage_stirfry', '소시지야채볶음', ['sausage', 'ketchup', 'oil'], ['onion', 'bell_pepper', 'carrot']),
  dish('cheese_ramen', '치즈라면', ['ramen', 'cheese'], ['egg', 'green_onion']),
  dish('rabokki', '라볶이', ['ramen', 'rice_cake', 'gochujang'], ['fish_cake', 'egg', 'cabbage', 'green_onion']),
  dish('tteokbokki', '떡볶이', ['rice_cake', 'gochujang', 'fish_cake'], ['egg', 'cabbage', 'green_onion', 'sugar']),
  dish('bulgogi', '소불고기', ['beef', 'soy_sauce', 'sugar', 'onion'], ['green_onion', 'carrot', 'mushroom', 'sesame_oil']),
  dish('beef_radish_soup', '소고기뭇국', ['beef', 'radish', 'salt'], ['green_onion', 'garlic', 'soy_sauce']),
  dish('seaweed_soup', '미역국', ['dried_seaweed', 'soy_sauce'], ['beef', 'sesame_oil', 'garlic']),
  dish('bean_sprout_soup', '콩나물국', ['bean_sprout', 'salt'], ['green_onion', 'garlic', 'chili']),
  dish('spinach_namul', '시금치나물', ['spinach', 'sesame_oil', 'salt'], ['garlic', 'sesame', 'soy_sauce']),
  dish('bibimbap', '비빔밥', ['rice', 'egg', 'gochujang'], ['bean_sprout', 'spinach', 'carrot', 'zucchini', 'sesame_oil']),
  dish('eggplant_stirfry', '가지볶음', ['eggplant', 'soy_sauce', 'oil'], ['onion', 'garlic', 'green_onion', 'oyster_sauce']),
  dish('cucumber_salad', '오이무침', ['cucumber', 'gochugaru', 'vinegar', 'salt'], ['onion', 'sugar', 'sesame']),
  dish('radish_salad', '무생채', ['radish', 'gochugaru', 'vinegar', 'salt'], ['sugar', 'garlic']),
  dish('cabbage_pancake', '양배추전', ['cabbage', 'flour', 'egg', 'oil', 'salt'], ['bacon', 'mayo', 'carrot']),
  dish('bacon_cabbage_stirfry', '베이컨 양배추볶음', ['bacon', 'cabbage', 'salt'], ['onion', 'pepper']),
  dish('mushroom_stirfry', '버섯볶음', ['mushroom', 'oil', 'salt'], ['onion', 'soy_sauce', 'garlic', 'green_onion', 'oyster_sauce']),
  dish('japchae', '잡채', ['glass_noodle', 'soy_sauce', 'sugar', 'oil'], ['pork', 'spinach', 'carrot', 'onion', 'mushroom', 'sesame_oil']),
  dish('fish_cake_stirfry', '어묵볶음', ['fish_cake', 'soy_sauce', 'oil'], ['onion', 'carrot', 'chili']),
  dish('fish_cake_soup', '어묵탕', ['fish_cake', 'radish', 'soy_sauce'], ['green_onion', 'chili']),
  dish('tteok_mandu_guk', '떡만둣국', ['rice_cake', 'dumpling'], ['egg', 'green_onion', 'seaweed']),
  dish('janchi_guksu', '잔치국수', ['noodle', 'anchovy', 'salt'], ['egg', 'zucchini', 'green_onion', 'seaweed']),
  dish('bibim_guksu', '비빔국수', ['noodle', 'gochujang', 'vinegar'], ['cucumber', 'egg', 'sugar', 'sesame_oil']),
  dish('cream_pasta', '크림 파스타', ['pasta', 'milk', 'salt'], ['bacon', 'mushroom', 'onion', 'cheese', 'butter', 'pepper']),
  dish('tomato_pasta', '토마토 파스타', ['pasta', 'tomato', 'salt'], ['onion', 'garlic', 'mushroom', 'bacon']),
  dish('french_toast', '프렌치토스트', ['bread', 'egg', 'milk'], ['butter', 'sugar']),
  dish('street_toast', '길거리 토스트', ['bread', 'egg', 'cabbage', 'oil'], ['ham', 'cheese', 'ketchup', 'sugar']),
  dish('squid_stirfry', '오징어볶음', ['squid', 'gochujang', 'oil'], ['onion', 'cabbage', 'carrot', 'green_onion']),
  dish('shrimp_fried_rice', '새우볶음밥', ['shrimp', 'rice', 'egg', 'oil', 'salt'], ['onion', 'carrot', 'green_onion', 'oyster_sauce']),
  dish('anchovy_stirfry', '멸치볶음', ['anchovy', 'soy_sauce', 'oil'], ['sugar', 'sesame']),
  dish('braised_mackerel', '고등어조림', ['mackerel', 'radish', 'gochugaru', 'soy_sauce'], ['onion', 'green_onion']),
  dish('gimbap', '김밥', ['rice', 'seaweed', 'egg', 'salt'], ['ham', 'carrot', 'cucumber', 'spinach', 'sesame_oil', 'tuna']),
  dish('candied_sweet_potato', '고구마맛탕', ['sweet_potato', 'sugar', 'oil'], ['sesame']),
  dish('corn_cheese', '콘치즈', ['corn', 'cheese', 'mayo'], ['butter', 'sugar']),
];
