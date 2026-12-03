/* BODY PROJECT V1.0
   RECIPE DATABASE - PART 1/3
*/
"use strict";

window.RECIPE_DATA = (() => {

const VERSION = 1;

const MEAL_TYPES = {
  breakfast:"아침",
  lunch:"점심",
  dinner:"저녁",
  snack:"간식"
};

const CATEGORIES = {
  korean:"한식",
  japanese:"일식",
  western:"양식",
  asian:"아시아 요리",
  simple:"간편식",
  bento:"도시락",
  soup:"국·찌개",
  side:"반찬",
  snack:"간식"
};

const DIFFICULTIES = {
  easy:"쉬움",
  normal:"보통",
  hard:"어려움"
};

function recipe(
  id,ko,ja,category,mealTypes,
  minutes,ingredients,instructions,
  options={}
){
  return {
    id,
    name:{ko,ja},
    category,
    mealTypes,
    minutes,
    servings:options.servings||1,
    difficulty:options.difficulty||"easy",
    ingredients:ingredients.map(
      ([foodId,grams])=>({foodId,grams})
    ),
    instructions,
    tags:options.tags||[],
    scalable:options.scalable!==false,
    mainProtein:options.mainProtein||null,
    storageNote:options.storageNote||
      "남은 음식은 신속히 냉장 또는 냉동하고 안전한 보관 여부를 확인한다.",
    estimated:true
  };
}

/* BREAKFAST - 아침 식사 */

const BREAKFAST = [

recipe(
"breakfast_01",
"그릭요거트 바나나 오트밀",
"ギリシャヨーグルトとバナナオートミール",
"simple",["breakfast"],5,
[
["greek_yogurt",150],
["banana",100],
["oatmeal",40],
["almond",10]
],
[
"그릭요거트에 오트밀을 넣는다.",
"바나나를 먹기 좋게 자른다.",
"아몬드를 올려 섞어 먹는다."
],
{tags:["quick","no_cook"]}
),

recipe(
"breakfast_02",
"계란 낫토 정식",
"卵と納豆の朝定食",
"japanese",["breakfast","lunch"],10,
[
["rice",150],
["egg",100],
["natto",45],
["tofu_silken",50],
["miso",10],
["wakame_dry",2]
],
[
"계란을 충분히 익힌다.",
"밥과 낫토를 준비한다.",
"물에 두부와 미역을 넣어 끓인다.",
"불을 낮추고 미소를 풀어 국을 완성한다."
],
{mainProtein:"egg"}
),

recipe(
"breakfast_03",
"닭가슴살 계란 토스트",
"チキンと卵のトースト",
"western",["breakfast","lunch"],15,
[
["whole_wheat_bread",100],
["chicken_breast",100],
["egg",50],
["lettuce",30],
["tomato",50],
["olive_oil",3]
],
[
"닭가슴살을 얇게 썰어 완전히 익힌다.",
"계란을 충분히 익힌다.",
"통밀빵을 굽는다.",
"빵에 채소와 닭가슴살, 계란을 넣는다."
],
{mainProtein:"chicken_breast",tags:["high_protein"]}
),

recipe(
"breakfast_04",
"참치 두부 덮밥",
"ツナと豆腐の丼",
"japanese",["breakfast","lunch"],10,
[
["rice",150],
["tuna_can_water",70],
["tofu_firm",100],
["green_onion",10],
["soy_sauce",5],
["sesame_oil",3],
["nori",2]
],
[
"참치캔의 물기를 제거한다.",
"두부를 먹기 좋게 으깬다.",
"밥 위에 참치와 두부를 올린다.",
"간장, 참기름, 대파, 김을 넣는다."
],
{mainProtein:"tuna_can_water"}
),

recipe(
"breakfast_05",
"단백질 오트밀",
"プロテインオートミール",
"simple",["breakfast"],7,
[
["oatmeal",50],
["low_fat_milk",200],
["whey_protein",25],
["blueberry",50]
],
[
"오트밀과 우유를 내열 용기에 담는다.",
"제품 설명에 맞게 전자레인지로 가열한다.",
"조금 식힌 뒤 프로틴 분말을 섞는다.",
"블루베리를 올린다."
],
{tags:["high_protein","quick"]}
),

recipe(
"breakfast_06",
"연어구이 아침 정식",
"焼き鮭の朝定食",
"japanese",["breakfast","lunch"],20,
[
["salmon",100],
["rice",150],
["egg",50],
["spinach",70],
["miso",10],
["tofu_silken",50]
],
[
"연어를 속까지 완전히 굽는다.",
"계란을 익히고 시금치를 데친다.",
"두부와 미소로 국을 만든다.",
"밥과 함께 담는다."
],
{mainProtein:"salmon"}
),

recipe(
"breakfast_07",
"고구마 계란 요거트",
"さつまいもと卵の朝食",
"simple",["breakfast"],15,
[
["sweet_potato",180],
["egg",100],
["greek_yogurt",100]
],
[
"고구마를 찌거나 완전히 익힌다.",
"계란을 삶는다.",
"그릭요거트와 함께 먹는다."
],
{mainProtein:"egg"}
),

recipe(
"breakfast_08",
"버섯 치즈 오믈렛",
"きのことチーズのオムレツ",
"western",["breakfast","lunch"],15,
[
["egg",100],
["shimeji",60],
["onion",40],
["cheese_slice",18],
["olive_oil",5],
["whole_wheat_bread",60]
],
[
"양파와 버섯을 잘게 자른다.",
"팬에 기름을 두르고 채소를 충분히 익힌다.",
"풀어 놓은 계란을 넣는다.",
"치즈를 올리고 계란을 완전히 익힌다.",
"통밀빵과 함께 먹는다."
],
{mainProtein:"egg"}
),

recipe(
"breakfast_09",
"두부 계란죽",
"豆腐と卵のお粥",
"korean",["breakfast","lunch"],15,
[
["rice",150],
["tofu_silken",150],
["egg",50],
["carrot",30],
["green_onion",10],
["soy_sauce",5],
["sesame_oil",3]
],
[
"냄비에 밥과 물을 넣는다.",
"당근을 잘게 썰어 넣고 끓인다.",
"두부를 으깨 넣는다.",
"계란을 넣고 충분히 익힌다.",
"간장과 참기름으로 마무리한다."
]
),

recipe(
"breakfast_10",
"사과 땅콩버터 요거트",
"りんごとピーナッツバターヨーグルト",
"simple",["breakfast","snack"],5,
[
["greek_yogurt",200],
["apple",150],
["peanut_butter",15],
["oatmeal",30]
],
[
"사과를 먹기 좋게 자른다.",
"그릭요거트와 오트밀을 섞는다.",
"사과와 땅콩버터를 올린다."
],
{tags:["quick","no_cook"]}
)

];

/* KOREAN MEALS - 한식 */

const KOREAN = [

recipe(
"korean_01",
"닭가슴살 김치볶음밥",
"鶏むね肉キムチチャーハン",
"korean",["lunch","dinner"],20,
[
["rice",150],
["chicken_breast",150],
["kimchi",80],
["onion",40],
["egg",50],
["sesame_oil",5],
["soy_sauce",5]
],
[
"닭가슴살과 양파를 잘게 썬다.",
"기름을 두른 팬에 닭가슴살을 완전히 익힌다.",
"양파와 김치를 넣어 볶는다.",
"밥과 간장을 넣어 볶는다.",
"계란을 충분히 익혀 곁들인다."
],
{mainProtein:"chicken_breast",tags:["high_protein","bento"]}
),

recipe(
"korean_02",
"돼지안심 간장구이 정식",
"豚ヒレ肉の醤油焼き定食",
"korean",["lunch","dinner"],25,
[
["pork_tenderloin",180],
["rice",150],
["cabbage",100],
["onion",50],
["soy_sauce",10],
["garlic",5],
["olive_oil",5],
["sesame_seed",3]
],
[
"돼지안심을 먹기 좋은 두께로 자른다.",
"간장과 마늘을 섞어 밑간한다.",
"팬에 기름을 두르고 고기를 완전히 익힌다.",
"양파와 양배추를 곁들여 익힌다.",
"밥과 함께 담고 참깨를 뿌린다."
],
{mainProtein:"pork_tenderloin",tags:["high_protein","bento"]}
),

recipe(
"korean_03",
"소고기 야채 비빔밥",
"牛肉と野菜のビビンバ",
"korean",["lunch","dinner"],25,
[
["rice",150],
["beef_round",130],
["spinach",70],
["carrot",50],
["bean_sprout",70],
["egg",50],
["gochujang",10],
["sesame_oil",5]
],
[
"시금치와 숙주를 충분히 데친다.",
"당근을 채 썰어 익힌다.",
"소고기를 완전히 익힌다.",
"계란을 충분히 익힌다.",
"밥 위에 재료를 올리고 고추장과 참기름을 넣는다."
],
{mainProtein:"beef_round"}
),

recipe(
"korean_04",
"닭안심 고추장볶음",
"鶏ささみのコチュジャン炒め",
"korean",["lunch","dinner"],20,
[
["chicken_tender",180],
["rice",150],
["onion",70],
["cabbage",100],
["gochujang",12],
["garlic",5],
["soy_sauce",5],
["canola_oil",5]
],
[
"닭안심을 한입 크기로 자른다.",
"고추장과 간장, 마늘을 섞는다.",
"팬에 기름을 두르고 닭고기를 익힌다.",
"채소와 양념을 넣어 볶는다.",
"닭고기가 속까지 익으면 밥과 함께 담는다."
],
{mainProtein:"chicken_tender",tags:["high_protein"]}
),

recipe(
"korean_05",
"참치 두부 김치찌개",
"ツナと豆腐のキムチチゲ",
"soup",["lunch","dinner"],20,
[
["tuna_can_water",100],
["tofu_firm",200],
["kimchi",100],
["onion",50],
["green_onion",20],
["garlic",5],
["chili_powder",3],
["rice",150]
],
[
"냄비에 김치와 양파, 물을 넣는다.",
"참치와 마늘을 넣고 끓인다.",
"두부를 먹기 좋게 잘라 넣는다.",
"재료를 충분히 가열한다.",
"대파를 넣고 밥과 함께 먹는다."
],
{mainProtein:"tuna_can_water"}
),

recipe(
"korean_06",
"소고기 된장찌개 정식",
"牛肉入りテンジャンチゲ",
"soup",["lunch","dinner"],25,
[
["beef_round",100],
["tofu_firm",150],
["zucchini",80],
["onion",50],
["shiitake",40],
["doenjang",18],
["garlic",5],
["rice",150]
],
[
"소고기와 채소를 먹기 좋게 자른다.",
"냄비에 물과 소고기를 넣고 끓인다.",
"채소와 된장을 넣는다.",
"두부를 넣고 고기가 완전히 익을 때까지 끓인다.",
"밥과 함께 담는다."
],
{mainProtein:"beef_round"}
),

recipe(
"korean_07",
"닭가슴살 채소 쌈밥",
"鶏むね肉の野菜包みご飯",
"korean",["lunch","dinner"],20,
[
["chicken_breast",180],
["rice",150],
["lettuce",100],
["cucumber",80],
["carrot",40],
["ssamjang",12],
["sesame_oil",5]
],
[
"닭가슴살을 속까지 완전히 굽는다.",
"쌈채소를 깨끗하게 씻는다.",
"오이와 당근을 채 썬다.",
"채소에 밥과 닭고기를 올려 쌈장과 먹는다."
],
{mainProtein:"chicken_breast"}
),

recipe(
"korean_08",
"돼지안심 김치볶음",
"豚ヒレ肉とキムチ炒め",
"korean",["lunch","dinner"],20,
[
["pork_tenderloin",150],
["kimchi",100],
["onion",60],
["tofu_firm",100],
["rice",150],
["sesame_oil",5],
["garlic",5]
],
[
"돼지안심을 얇게 자른다.",
"팬에 기름을 두르고 고기를 충분히 익힌다.",
"양파와 김치, 마늘을 넣어 볶는다.",
"두부는 따로 충분히 가열한다.",
"밥과 두부를 함께 담는다."
],
{mainProtein:"pork_tenderloin"}
),

recipe(
"korean_09",
"새우 계란볶음밥",
"エビと卵のチャーハン",
"korean",["lunch","dinner"],15,
[
["rice",170],
["shrimp",150],
["egg",100],
["carrot",50],
["green_onion",20],
["soy_sauce",5],
["canola_oil",5]
],
[
"새우의 물기를 제거한다.",
"팬에 기름을 두르고 새우와 채소를 익힌다.",
"계란을 넣고 충분히 익힌다.",
"밥과 간장을 넣어 볶는다."
],
{mainProtein:"shrimp",tags:["high_protein","quick"]}
),

recipe(
"korean_10",
"두부 소고기 덮밥",
"豆腐と牛肉の丼",
"korean",["lunch","dinner"],20,
[
["rice",150],
["beef_round",100],
["tofu_firm",150],
["onion",60],
["soy_sauce",10],
["garlic",5],
["sesame_oil",5]
],
[
"소고기와 양파를 자른다.",
"참기름을 두른 팬에 고기를 충분히 익힌다.",
"양파와 두부를 넣어 볶는다.",
"간장과 마늘을 넣고 가열한다.",
"밥 위에 올려 완성한다."
],
{mainProtein:"beef_round"}
),

recipe(
"korean_11",
"닭고기 미역국 정식",
"鶏肉わかめスープ定食",
"soup",["breakfast","lunch","dinner"],25,
[
["chicken_breast",150],
["wakame_dry",5],
["rice",150],
["garlic",5],
["soy_sauce",8],
["sesame_oil",5],
["egg",50]
],
[
"건미역을 물에 불린다.",
"냄비에 참기름과 닭고기를 넣어 볶는다.",
"미역과 물을 넣고 끓인다.",
"마늘과 간장을 넣고 닭고기를 완전히 익힌다.",
"익힌 계란과 밥을 곁들인다."
],
{mainProtein:"chicken_breast"}
),

recipe(
"korean_12",
"돼지안심 숙주볶음",
"豚ヒレ肉ともやし炒め",
"korean",["lunch","dinner"],15,
[
["pork_tenderloin",180],
["bean_sprout",150],
["onion",50],
["rice",150],
["soy_sauce",10],
["garlic",5],
["canola_oil",5]
],
[
"돼지안심을 가늘게 썬다.",
"팬에 기름을 두르고 고기를 완전히 익힌다.",
"양파와 숙주를 넣는다.",
"간장과 마늘을 넣고 숙주까지 충분히 익힌다.",
"밥과 함께 담는다."
],
{mainProtein:"pork_tenderloin",tags:["high_protein","quick"]}
),

recipe(
"korean_13",
"닭가슴살 카레덮밥",
"鶏むね肉のカレーライス",
"asian",["lunch","dinner"],30,
[
["chicken_breast",150],
["rice",150],
["potato",80],
["carrot",50],
["onion",70],
["curry_roux",15],
["canola_oil",3]
],
[
"고기와 채소를 한입 크기로 썬다.",
"냄비에 기름을 두르고 재료를 볶는다.",
"물을 넣고 재료가 완전히 익도록 끓인다.",
"카레 루를 넣고 충분히 가열한다.",
"밥 위에 올린다."
],
{mainProtein:"chicken_breast"}
),

recipe(
"korean_14",
"소고기 무국 정식",
"牛肉と大根のスープ定食",
"soup",["lunch","dinner"],30,
[
["beef_round",150],
["daikon",150],
["green_onion",20],
["garlic",5],
["soy_sauce",8],
["sesame_oil",3],
["rice",150]
],
[
"소고기와 무를 먹기 좋게 자른다.",
"냄비에 참기름을 두르고 소고기를 볶는다.",
"무와 물을 넣고 충분히 끓인다.",
"마늘과 간장, 대파를 넣는다.",
"소고기가 완전히 익으면 밥과 함께 먹는다."
],
{mainProtein:"beef_round"}
),

recipe(
"korean_15",
"매콤한 닭고기 양배추볶음",
"鶏肉とキャベツのピリ辛炒め",
"korean",["lunch","dinner"],20,
[
["chicken_thigh",160],
["cabbage",150],
["onion",60],
["sweet_potato",80],
["rice",120],
["gochujang",15],
["garlic",5],
["canola_oil",5]
],
[
"닭고기와 채소를 먹기 좋게 썬다.",
"고구마를 먼저 충분히 익힌다.",
"팬에 기름을 두르고 닭고기를 볶는다.",
"채소와 양념을 넣어 볶는다.",
"닭고기가 속까지 익으면 밥과 함께 담는다."
],
{mainProtein:"chicken_thigh"}
),

recipe(
"korean_16",
"고등어구이 두부 정식",
"さば焼きと豆腐の定食",
"korean",["lunch","dinner"],20,
[
["mackerel",120],
["tofu_firm",100],
["rice",150],
["kimchi",50],
["cucumber",80],
["lemon_juice",10]
],
[
"고등어를 속까지 완전히 굽는다.",
"두부를 충분히 가열한다.",
"오이를 씻어 먹기 좋게 자른다.",
"밥과 김치를 함께 담는다.",
"고등어에 레몬즙을 곁들인다."
],
{mainProtein:"mackerel"}
),

recipe(
"korean_17",
"닭안심 버섯 불고기",
"鶏ささみときのこのプルコギ",
"korean",["lunch","dinner"],20,
[
["chicken_tender",180],
["shimeji",80],
["onion",60],
["carrot",40],
["rice",150],
["soy_sauce",10],
["garlic",5],
["sesame_oil",5]
],
[
"닭안심과 채소를 가늘게 썬다.",
"간장과 마늘을 섞어 양념을 만든다.",
"팬에 기름을 두르고 닭고기를 충분히 익힌다.",
"버섯과 채소, 양념을 넣어 볶는다.",
"밥과 함께 담는다."
],
{mainProtein:"chicken_tender",tags:["high_protein","bento"]}
),

recipe(
"korean_18",
"새우 순두부찌개",
"エビ入りスンドゥブチゲ",
"soup",["lunch","dinner"],20,
[
["shrimp",130],
["tofu_silken",200],
["egg",50],
["onion",40],
["green_onion",20],
["chili_powder",4],
["garlic",5],
["sesame_oil",3],
["rice",150]
],
[
"냄비에 참기름과 양파, 고춧가루를 넣어 약하게 볶는다.",
"물과 두부, 새우를 넣어 끓인다.",
"마늘과 대파를 넣는다.",
"계란을 넣고 모든 재료를 완전히 익힌다.",
"밥과 함께 먹는다."
],
{mainProtein:"shrimp"}
),

recipe(
"korean_19",
"닭고기 계란 야채죽",
"鶏肉と卵の野菜粥",
"korean",["breakfast","lunch","dinner"],25,
[
["chicken_breast",130],
["rice",150],
["egg",50],
["carrot",40],
["onion",40],
["shiitake",30],
["sesame_oil",3],
["soy_sauce",5]
],
[
"닭고기와 채소를 잘게 썬다.",
"냄비에 참기름을 두르고 닭고기를 볶는다.",
"밥과 채소, 물을 넣고 끓인다.",
"계란을 넣고 닭고기와 계란을 충분히 익힌다.",
"간장으로 간을 맞춘다."
],
{mainProtein:"chicken_breast"}
),

recipe(
"korean_20",
"소고기 양배추 덮밥",
"牛肉とキャベツの丼",
"korean",["lunch","dinner"],15,
[
["beef_round",150],
["cabbage",150],
["rice",150],
["onion",50],
["soy_sauce",10],
["garlic",5],
["sesame_oil",5]
],
[
"소고기와 채소를 먹기 좋게 자른다.",
"팬에 참기름을 두르고 소고기를 충분히 익힌다.",
"양배추와 양파를 넣어 볶는다.",
"간장과 마늘을 넣는다.",
"밥 위에 올려 완성한다."
],
{mainProtein:"beef_round",tags:["quick","bento"]}
)

];

/* END PART 1/3 */
/* RECIPE DATABASE - PART 2/3 */

/* JAPANESE MEALS */

const JAPANESE = [

recipe("japanese_01","닭가슴살 데리야키 정식","鶏むね肉の照り焼き定食","japanese",["lunch","dinner"],20,
[["chicken_breast",180],["rice",150],["broccoli",100],["soy_sauce",10],["mirin",10],["ginger",5],["canola_oil",5]],
["닭가슴살을 먹기 좋게 자른다.","간장과 미림, 생강을 섞는다.","팬에 기름을 두르고 닭고기를 완전히 익힌다.","양념을 넣고 졸인다.","데친 브로콜리와 밥을 곁들인다."],
{mainProtein:"chicken_breast",tags:["high_protein","bento"]}),

recipe("japanese_02","돼지안심 생강구이","豚ヒレ肉の生姜焼き","japanese",["lunch","dinner"],20,
[["pork_tenderloin",180],["rice",150],["cabbage",120],["onion",50],["ginger",8],["soy_sauce",10],["mirin",10],["canola_oil",5]],
["돼지안심을 얇게 썬다.","생강과 간장, 미림을 섞는다.","팬에서 고기와 양파를 충분히 익힌다.","양념을 넣어 졸인다.","양배추와 밥을 곁들인다."],
{mainProtein:"pork_tenderloin",tags:["bento"]}),

recipe("japanese_03","연어 버섯 포일구이","鮭ときのこのホイル焼き","japanese",["lunch","dinner"],25,
[["salmon",150],["shimeji",80],["enoki",50],["onion",50],["rice",150],["butter",5],["ponzu",15]],
["알루미늄 포일에 양파와 버섯을 놓는다.","연어와 버터를 올려 감싼다.","팬이나 오븐에서 연어가 완전히 익도록 가열한다.","폰즈 소스와 밥을 곁들인다."],
{mainProtein:"salmon"}),

recipe("japanese_04","닭고기 계란 오야코동","親子丼","japanese",["lunch","dinner"],20,
[["chicken_thigh",150],["egg",100],["rice",170],["onion",60],["soy_sauce",8],["mirin",10],["dashi_powder",2]],
["양파와 닭고기를 자른다.","물과 양념을 팬에 넣는다.","양파와 닭고기를 넣어 완전히 익힌다.","계란을 풀어 넣고 충분히 익힌다.","밥 위에 올린다."],
{mainProtein:"chicken_thigh"}),

recipe("japanese_05","소고기 규동","赤身牛肉の牛丼","japanese",["lunch","dinner"],20,
[["beef_round",150],["rice",160],["onion",100],["soy_sauce",10],["mirin",10],["ginger",5],["dashi_powder",2]],
["양파와 소고기를 얇게 자른다.","냄비에 물과 양념을 넣는다.","양파를 끓인 뒤 소고기를 넣어 완전히 익힌다.","밥 위에 올린다."],
{mainProtein:"beef_round"}),

recipe("japanese_06","대구 두부 나베","たらと豆腐の鍋","japanese",["lunch","dinner"],25,
[["cod",180],["tofu_firm",150],["napa_cabbage",150],["shimeji",80],["green_onion",30],["rice",150],["white_dashi",15]],
["채소와 두부를 먹기 좋게 자른다.","냄비에 물과 시로다시를 넣는다.","채소와 두부, 대구를 넣는다.","대구가 완전히 익을 때까지 끓인다.","밥과 함께 먹는다."],
{mainProtein:"cod",tags:["high_protein"]}),

recipe("japanese_07","고등어 미소조림","さばの味噌煮","japanese",["lunch","dinner"],25,
[["mackerel",130],["rice",150],["spinach",100],["miso",15],["mirin",10],["ginger",5],["soy_sauce",5]],
["고등어를 손질한다.","냄비에 물과 생강, 양념을 넣는다.","고등어를 넣어 완전히 익힌다.","시금치를 데친다.","밥과 함께 담는다."],
{mainProtein:"mackerel"}),

recipe("japanese_08","닭안심 메밀국수","鶏ささみそば","japanese",["lunch","dinner"],15,
[["soba_cooked",220],["chicken_tender",150],["green_onion",20],["wakame_dry",3],["mentsuyu",20],["egg",50]],
["닭안심과 계란을 충분히 익힌다.","메밀면을 제품 설명에 따라 준비한다.","멘쓰유를 물에 희석한다.","면에 닭안심과 계란, 미역, 대파를 올린다."],
{mainProtein:"chicken_tender"}),

recipe("japanese_09","새우 야채 우동","エビと野菜のうどん","japanese",["lunch","dinner"],15,
[["udon",250],["shrimp",150],["napa_cabbage",80],["carrot",40],["shimeji",50],["white_dashi",15],["egg",50]],
["냄비에 물과 시로다시를 넣는다.","채소와 새우를 넣어 끓인다.","우동면을 넣는다.","계란과 새우가 완전히 익도록 가열한다."],
{mainProtein:"shrimp"}),

recipe("japanese_10","참치 아보카도 덮밥","ツナとアボカドの丼","japanese",["lunch","dinner"],10,
[["tuna_can_water",140],["rice",150],["avocado",60],["cucumber",70],["soy_sauce",8],["nori",3]],
["참치캔의 물기를 제거한다.","아보카도와 오이를 자른다.","밥 위에 참치와 채소를 올린다.","간장과 김을 곁들인다."],
{mainProtein:"tuna_can_water",tags:["quick","no_cook"]}),

recipe("japanese_11","돼지고기 야채 샤브샤브","豚赤身肉の野菜しゃぶしゃぶ","japanese",["lunch","dinner"],20,
[["pork_loin_lean",150],["rice",150],["cabbage",150],["enoki",80],["tofu_firm",100],["ponzu",20]],
["물을 끓여 채소와 두부를 익힌다.","돼지고기를 한 장씩 넣어 완전히 익힌다.","폰즈와 밥을 곁들인다."],
{mainProtein:"pork_loin_lean"}),

recipe("japanese_12","두부 닭고기 함박스테이크","豆腐チキンハンバーグ","japanese",["lunch","dinner"],25,
[["ground_chicken",150],["tofu_firm",100],["onion",50],["egg",25],["starch",8],["rice",150],["canola_oil",5],["ponzu",15]],
["두부의 물기를 제거한다.","닭고기와 두부, 양파, 계란, 전분을 섞는다.","패티 모양으로 만든다.","팬에서 중심부까지 완전히 익힌다.","폰즈와 밥을 곁들인다."],
{mainProtein:"ground_chicken",tags:["bento"]}),

recipe("japanese_13","연어 낫토 덮밥","焼き鮭と納豆の丼","japanese",["breakfast","lunch","dinner"],20,
[["salmon",100],["natto",45],["rice",150],["nori",3],["green_onion",10],["soy_sauce",5]],
["연어를 완전히 구워 가시를 제거한다.","밥 위에 연어와 낫토를 올린다.","대파와 김, 간장을 곁들인다."],
{mainProtein:"salmon"}),

recipe("japanese_14","닭고기 버섯 솥밥 스타일","鶏肉ときのこの炊き込みご飯風","japanese",["lunch","dinner"],20,
[["rice",180],["chicken_breast",150],["carrot",40],["shiitake",50],["shimeji",50],["soy_sauce",8],["mirin",8],["dashi_powder",2]],
["닭고기와 채소를 잘게 자른다.","물과 양념을 넣어 닭고기와 채소를 완전히 익힌다.","조리된 밥을 넣어 골고루 섞는다."],
{mainProtein:"chicken_breast",tags:["bento"]}),

recipe("japanese_15","고등어 통조림 두부덮밥","さば缶と豆腐の丼","japanese",["lunch","dinner"],10,
[["mackerel_can",100],["tofu_firm",150],["rice",150],["green_onion",15],["ginger",5],["ponzu",10]],
["고등어 통조림과 두부를 팬에 넣는다.","생강을 넣고 충분히 가열한다.","밥 위에 올리고 대파와 폰즈를 넣는다."],
{mainProtein:"mackerel_can",tags:["quick"]}),

recipe("japanese_16","닭안심 폰즈 샐러드 정식","鶏ささみのポン酢サラダ定食","japanese",["lunch","dinner"],15,
[["chicken_tender",180],["rice",150],["lettuce",100],["tomato",100],["cucumber",80],["ponzu",15],["sesame_seed",5]],
["닭안심을 충분히 삶는다.","채소를 깨끗하게 씻고 자른다.","닭고기를 잘게 찢어 채소에 올린다.","폰즈와 참깨를 넣고 밥을 곁들인다."],
{mainProtein:"chicken_tender"}),

recipe("japanese_17","소고기 두부 스키야키 스타일","牛赤身肉と豆腐のすき焼き風","japanese",["lunch","dinner"],25,
[["beef_round",130],["tofu_firm",150],["napa_cabbage",120],["shirataki",100],["shimeji",80],["rice",150],["soy_sauce",12],["mirin",12]],
["재료를 손질한다.","냄비에 물과 양념을 넣는다.","채소와 두부, 실곤약을 익힌다.","소고기를 넣어 완전히 익힌다.","밥과 함께 먹는다."],
{mainProtein:"beef_round"}),

recipe("japanese_18","연어 브로콜리 정식","鮭とブロッコリーの定食","japanese",["lunch","dinner"],20,
[["salmon",150],["broccoli",150],["rice",150],["tofu_silken",80],["miso",10],["lemon_juice",10]],
["연어를 완전히 굽는다.","브로콜리를 데친다.","두부와 미소로 국을 끓인다.","연어에 레몬즙을 뿌리고 밥을 곁들인다."],
{mainProtein:"salmon"}),

recipe("japanese_19","닭고기 오로시 폰즈","鶏むね肉のおろしポン酢","japanese",["lunch","dinner"],20,
[["chicken_breast",180],["daikon",100],["rice",150],["komatsuna",100],["ponzu",15],["canola_oil",5]],
["닭가슴살을 완전히 굽는다.","무를 갈아 물기를 가볍게 제거한다.","고마쓰나를 데친다.","닭고기에 간 무와 폰즈를 올린다.","밥과 채소를 곁들인다."],
{mainProtein:"chicken_breast"}),

recipe("japanese_20","돼지안심 미소볶음","豚ヒレ肉の味噌炒め","japanese",["lunch","dinner"],20,
[["pork_tenderloin",170],["cabbage",120],["bell_pepper",70],["rice",150],["miso",12],["mirin",10],["canola_oil",5]],
["고기와 채소를 자른다.","미소와 미림을 섞는다.","팬에서 돼지고기를 완전히 익힌다.","채소와 양념을 넣어 볶는다.","밥과 함께 담는다."],
{mainProtein:"pork_tenderloin",tags:["bento"]})

];

/* WESTERN / ASIAN MEALS */

const WESTERN = [

recipe("western_01","닭가슴살 토마토 파스타","鶏むね肉のトマトパスタ","western",["lunch","dinner"],25,
[["pasta_dry",80],["chicken_breast",150],["tomato_can",150],["onion",50],["garlic",5],["olive_oil",5]],
["파스타면을 삶는다.","닭가슴살과 양파를 자른다.","올리브오일에 닭고기를 완전히 익힌다.","토마토와 양파를 넣어 소스를 만든다.","파스타면과 섞는다."],
{mainProtein:"chicken_breast"}),

recipe("western_02","새우 마늘 오일 파스타","エビのガーリックパスタ","western",["lunch","dinner"],20,
[["pasta_dry",80],["shrimp",170],["garlic",10],["broccoli",100],["olive_oil",10],["salt",1]],
["파스타면을 삶는다.","팬에 올리브오일과 마늘을 넣는다.","새우와 브로콜리를 충분히 익힌다.","삶은 면과 소금을 넣어 섞는다."],
{mainProtein:"shrimp"}),

recipe("western_03","돼지안심 스테이크","豚ヒレステーキ","western",["lunch","dinner"],25,
[["pork_tenderloin",180],["potato",200],["broccoli",100],["carrot",60],["olive_oil",8],["garlic",5],["pepper",1]],
["감자와 채소를 손질해 익힌다.","돼지안심에 마늘과 후추로 밑간한다.","팬에 기름을 두르고 고기를 안전하게 익힌다.","감자와 채소를 함께 담는다."],
{mainProtein:"pork_tenderloin",tags:["high_protein"]}),

recipe("western_04","소고기 스테이크 감자 정식","赤身ステーキとポテト","western",["lunch","dinner"],25,
[["beef_round",180],["potato",200],["asparagus",100],["olive_oil",8],["garlic",5],["pepper",1]],
["감자를 충분히 익힌다.","소고기를 안전하게 가열한다.","아스파라거스를 볶는다.","마늘과 후추로 간을 맞추고 함께 담는다."],
{mainProtein:"beef_round"}),

recipe("western_05","닭고기 토마토 스튜","鶏肉のトマト煮込み","western",["lunch","dinner"],30,
[["chicken_breast",170],["tomato_can",200],["onion",80],["carrot",60],["potato",150],["olive_oil",5],["consomme",3]],
["재료를 한입 크기로 썬다.","닭고기와 양파를 볶는다.","토마토와 채소, 물을 넣는다.","닭고기와 감자가 완전히 익도록 끓인다."],
{mainProtein:"chicken_breast"}),

recipe("western_06","연어 아보카도 샐러드볼","サーモンとアボカドのサラダボウル","western",["lunch","dinner"],20,
[["salmon",150],["avocado",60],["lettuce",100],["tomato",100],["rice",120],["olive_oil",5],["lemon_juice",10]],
["연어를 완전히 굽는다.","채소와 아보카도를 손질한다.","밥과 채소, 연어를 그릇에 담는다.","올리브오일과 레몬즙을 넣는다."],
{mainProtein:"salmon"}),

recipe("western_07","닭고기 통밀 샌드위치","チキン全粒粉サンド","western",["breakfast","lunch"],15,
[["whole_wheat_bread",120],["chicken_breast",150],["lettuce",40],["tomato",60],["light_mayonnaise",10],["mustard",5]],
["닭가슴살을 완전히 익혀 얇게 썬다.","빵에 소스를 바른다.","씻은 채소와 닭고기를 넣는다."],
{mainProtein:"chicken_breast",tags:["bento"]}),

recipe("western_08","참치 계란 샌드위치","ツナ卵サンド","western",["breakfast","lunch"],15,
[["whole_wheat_bread",120],["tuna_can_water",100],["egg",100],["lettuce",40],["light_mayonnaise",10]],
["계란을 삶아 으깬다.","참치의 물기를 제거한다.","참치와 계란, 마요네즈를 섞는다.","빵에 양상추와 속재료를 넣는다."],
{mainProtein:"tuna_can_water"}),

recipe("western_09","닭안심 카레볶음","鶏ささみのカレー炒め","asian",["lunch","dinner"],20,
[["chicken_tender",180],["rice",150],["bell_pepper",80],["onion",60],["curry_powder",4],["olive_oil",5],["salt",1]],
["닭안심과 채소를 자른다.","팬에 기름을 두른다.","닭고기를 완전히 익힌다.","채소와 카레가루를 넣어 볶는다.","밥과 함께 먹는다."],
{mainProtein:"chicken_tender"}),

recipe("western_10","닭고기 토르티야 랩","チキントルティーヤラップ","western",["lunch","dinner"],20,
[["tortilla",100],["chicken_breast",150],["lettuce",50],["tomato",70],["avocado",40],["plain_yogurt",30]],
["닭가슴살을 충분히 익힌다.","채소를 손질한다.","토르티야를 제품 설명대로 데운다.","재료와 요거트를 넣고 말아준다."],
{mainProtein:"chicken_breast"}),

recipe("western_11","두부 토마토 리소토","豆腐のトマトリゾット","western",["lunch","dinner"],20,
[["rice",180],["tofu_firm",200],["tomato_can",150],["onion",60],["cheese_slice",18],["olive_oil",5]],
["양파와 두부를 볶는다.","토마토와 물을 넣는다.","밥을 넣어 끓인다.","치즈를 넣어 녹인다."],
{mainProtein:"tofu_firm"}),

recipe("western_12","대구 레몬버터 구이","たらのレモンバター焼き","western",["lunch","dinner"],20,
[["cod",200],["potato",200],["green_beans",100],["butter",8],["lemon_juice",15],["garlic",5]],
["감자와 그린빈을 익힌다.","팬에 버터와 마늘을 넣는다.","대구를 속까지 완전히 익힌다.","레몬즙을 뿌리고 채소와 함께 담는다."],
{mainProtein:"cod"}),

recipe("western_13","새우 토마토 리소토","エビのトマトリゾット","western",["lunch","dinner"],20,
[["shrimp",180],["rice",170],["tomato_can",150],["onion",60],["olive_oil",5],["cheese_slice",18]],
["양파와 새우를 볶는다.","토마토와 물을 넣고 끓인다.","밥과 치즈를 넣는다.","새우를 완전히 익힌다."],
{mainProtein:"shrimp"}),

recipe("western_14","소고기 파프리카 볶음밥","牛肉とパプリカの炒飯","asian",["lunch","dinner"],20,
[["beef_round",150],["rice",170],["bell_pepper",100],["onion",50],["egg",50],["soy_sauce",8],["canola_oil",5]],
["소고기와 채소를 자른다.","팬에서 소고기를 충분히 익힌다.","채소와 계란을 넣고 익힌다.","밥과 간장을 넣어 볶는다."],
{mainProtein:"beef_round"}),

recipe("western_15","닭고기 쌀국수","鶏肉のフォー","asian",["lunch","dinner"],25,
[["rice_noodle_dry",80],["chicken_breast",150],["bean_sprout",100],["onion",50],["green_onion",20],["chicken_stock",3],["lemon_juice",10]],
["쌀국수면을 제품 설명대로 준비한다.","물과 치킨스톡, 닭고기를 넣어 끓인다.","닭고기를 완전히 익힌다.","채소와 면을 넣고 숙주까지 가열한다.","레몬즙을 곁들인다."],
{mainProtein:"chicken_breast"})

];

/* BENTO / QUICK MEALS */

const BENTO = [

recipe("bento_01","닭가슴살 브로콜리 도시락","鶏むね肉とブロッコリー弁当","bento",["lunch","dinner"],20,
[["chicken_breast",180],["rice",160],["broccoli",120],["egg",50],["olive_oil",5],["salt",1]],
["닭가슴살을 완전히 굽는다.","브로콜리와 계란을 충분히 익힌다.","밥과 반찬을 담고 신속히 식혀 냉장한다."],
{mainProtein:"chicken_breast",tags:["meal_prep","high_protein"]}),

recipe("bento_02","돼지안심 버섯 도시락","豚ヒレ肉ときのこ弁当","bento",["lunch","dinner"],20,
[["pork_tenderloin",170],["rice",150],["shimeji",100],["carrot",50],["soy_sauce",10],["canola_oil",5]],
["고기와 채소를 자른다.","팬에서 돼지고기를 완전히 익힌다.","버섯과 당근, 간장을 넣어 볶는다.","밥과 함께 담고 신속히 냉장한다."],
{mainProtein:"pork_tenderloin",tags:["meal_prep"]}),

recipe("bento_03","연어 계란 도시락","鮭と卵のお弁当","bento",["lunch","dinner"],20,
[["salmon",130],["rice",150],["egg",100],["spinach",80],["soy_sauce",5]],
["연어와 계란을 완전히 익힌다.","시금치를 데쳐 물기를 제거한다.","밥과 함께 담고 신속히 냉장한다."],
{mainProtein:"salmon",tags:["meal_prep"]}),

recipe("bento_04","소고기 피망 도시락","牛赤身肉とピーマン弁当","bento",["lunch","dinner"],20,
[["beef_round",160],["rice",150],["green_pepper",100],["onion",50],["soy_sauce",10],["sesame_oil",5]],
["고기와 채소를 손질한다.","팬에서 고기를 완전히 익힌다.","채소와 양념을 넣어 볶는다.","밥과 함께 담고 신속히 냉장한다."],
{mainProtein:"beef_round",tags:["meal_prep"]}),

recipe("bento_05","닭안심 고구마 도시락","鶏ささみとさつまいも弁当","bento",["lunch","dinner"],25,
[["chicken_tender",180],["sweet_potato",200],["broccoli",120],["egg",50],["olive_oil",5]],
["고구마와 브로콜리를 충분히 익힌다.","닭안심과 계란을 완전히 익힌다.","도시락에 담고 신속히 냉장한다."],
{mainProtein:"chicken_tender",tags:["meal_prep"]}),

recipe("bento_06","새우 두부 도시락","エビと豆腐のお弁当","bento",["lunch","dinner"],20,
[["shrimp",150],["tofu_firm",150],["rice",150],["broccoli",100],["soy_sauce",8],["canola_oil",5]],
["새우와 두부를 팬에서 충분히 익힌다.","간장으로 간을 맞춘다.","브로콜리와 밥을 곁들여 담고 냉장한다."],
{mainProtein:"shrimp",tags:["meal_prep"]}),

recipe("simple_01","편의점 샐러드 치킨 정식","コンビニサラダチキンセット","simple",["lunch","dinner"],5,
[["salad_chicken",110],["onigiri_salmon",110],["boiled_egg",50],["salad_mix",100],["instant_miso_soup",180]],
["제품의 소비기한을 확인한다.","미소시루를 제품 설명대로 준비한다.","나머지 식품과 함께 먹는다."],
{mainProtein:"salad_chicken",tags:["convenience","quick"]}),

recipe("simple_02","참치 낫토 즉석밥","ツナ納豆パックごはん","simple",["lunch","dinner"],5,
[["tuna_can_water",140],["natto",45],["rice_pack",150],["nori",3],["soy_sauce",5]],
["즉석밥을 제품 설명대로 데운다.","참치와 낫토를 올린다.","김과 간장을 넣는다."],
{mainProtein:"tuna_can_water",tags:["quick"]}),

recipe("simple_03","고등어캔 즉석밥 정식","さば缶ごはんセット","simple",["lunch","dinner"],5,
[["mackerel_can",150],["rice_pack",150],["salad_mix",100],["instant_miso_soup",180]],
["즉석밥과 미소시루를 준비한다.","고등어 통조림과 샐러드를 곁들인다."],
{mainProtein:"mackerel_can",tags:["quick"]}),

recipe("simple_04","냉동 브로콜리 닭가슴살","鶏むね肉と冷凍ブロッコリー","simple",["lunch","dinner"],15,
[["chicken_breast",180],["frozen_broccoli",150],["rice",150],["ponzu",15],["olive_oil",5]],
["닭가슴살을 팬에서 완전히 익힌다.","냉동 브로콜리를 제품 설명대로 가열한다.","밥과 폰즈를 곁들인다."],
{mainProtein:"chicken_breast",tags:["quick"]}),

recipe("simple_05","계란 두부 덮밥","卵と豆腐の丼","simple",["lunch","dinner"],10,
[["egg",100],["tofu_firm",150],["rice",150],["green_onion",15],["soy_sauce",8],["sesame_oil",3]],
["두부를 팬에 넣어 익힌다.","계란을 넣고 완전히 익힌다.","밥 위에 올려 간장과 참기름을 곁들인다."],
{mainProtein:"egg",tags:["quick"]}),

recipe("simple_06","샐러드 치킨 고구마 세트","サラダチキンと焼き芋","simple",["lunch","dinner"],5,
[["salad_chicken",150],["roasted_sweet_potato",200],["salad_mix",100],["greek_yogurt",100]],
["각 제품의 소비기한과 보관 조건을 확인한다.","고구마를 필요에 따라 데운다.","나머지 식품과 함께 먹는다."],
{mainProtein:"salad_chicken",tags:["convenience"]})

];

/* SOUP / SIDE DISHES */

const SIDES = [

recipe("side_01","두부 미역 미소시루","豆腐とわかめの味噌汁","soup",[],10,
[["tofu_silken",70],["wakame_dry",2],["miso",12],["dashi_powder",1],["green_onion",10]],
["물과 다시를 끓인다.","두부와 미역을 넣는다.","충분히 가열하고 미소를 풀어 완성한다."],
{tags:["side","soup"]}),

recipe("side_02","버섯 미소시루","きのこの味噌汁","soup",[],10,
[["shimeji",50],["enoki",40],["miso",12],["dashi_powder",1],["green_onion",10]],
["버섯을 손질한다.","물과 다시를 넣고 버섯을 충분히 익힌다.","미소와 대파를 넣는다."],
{tags:["side","soup"]}),

recipe("side_03","양배추 계란국","キャベツと卵のスープ","soup",[],10,
[["cabbage",100],["egg",50],["chicken_stock",2],["green_onion",10]],
["물과 치킨스톡을 끓인다.","양배추를 넣어 익힌다.","계란을 풀어 넣고 완전히 익힌다."],
{tags:["side","soup"]}),

recipe("side_04","콩나물국","大豆もやしスープ","soup",[],15,
[["soybean_sprout",100],["garlic",3],["green_onion",10],["soy_sauce",5]],
["콩나물을 씻는다.","물과 콩나물, 마늘을 넣는다.","콩나물을 충분히 익히고 간장과 대파를 넣는다."],
{tags:["side","soup"]}),

recipe("side_05","시금치나물","ほうれん草のナムル","side",[],10,
[["spinach",100],["sesame_oil",3],["garlic",2],["sesame_seed",3],["soy_sauce",3]],
["시금치를 데쳐 물기를 제거한다.","나머지 재료를 넣고 무친다."],
{tags:["side"]}),

recipe("side_06","숙주나물","もやしのナムル","side",[],10,
[["bean_sprout",120],["sesame_oil",3],["garlic",2],["sesame_seed",3],["soy_sauce",3]],
["숙주를 충분히 익힌다.","물기를 제거하고 양념을 넣어 무친다."],
{tags:["side"]}),

recipe("side_07","오이 초무침","きゅうりの酢の物","side",[],5,
[["cucumber",120],["vinegar",10],["sesame_seed",3],["soy_sauce",3]],
["오이를 깨끗하게 씻어 자른다.","식초와 간장, 참깨를 넣어 무친다."],
{tags:["side","no_cook"]}),

recipe("side_08","두부구이","焼き豆腐","side",[],10,
[["tofu_firm",150],["canola_oil",4],["soy_sauce",5],["green_onion",10]],
["두부의 물기를 제거한다.","팬에 기름을 두르고 양면을 충분히 굽는다.","간장과 대파를 곁들인다."],
{tags:["side"]}),

recipe("side_09","버섯 마늘볶음","きのこのガーリック炒め","side",[],10,
[["shimeji",80],["king_oyster",70],["garlic",4],["olive_oil",5],["soy_sauce",3]],
["버섯과 마늘을 손질한다.","팬에 기름을 두르고 충분히 볶는다.","간장으로 마무리한다."],
{tags:["side"]}),

recipe("side_10","계란찜","韓国風茶碗蒸し","side",[],12,
[["egg",100],["carrot",20],["green_onion",10],["salt",0.5]],
["계란과 채소를 섞고 물을 조금 넣는다.","내열 용기에 담아 찐다.","중심부까지 완전히 익힌다."],
{tags:["side"]}),

recipe("side_11","양배추 참깨 샐러드","キャベツのごまサラダ","side",[],5,
[["cabbage",120],["carrot",30],["sesame_dressing",10]],
["양배추와 당근을 깨끗하게 씻는다.","가늘게 썰어 드레싱과 섞는다."],
{tags:["side","no_cook"]}),

recipe("side_12","단호박 조림","かぼちゃの煮物","side",[],15,
[["pumpkin",120],["soy_sauce",5],["mirin",5]],
["단호박을 먹기 좋게 자른다.","물과 양념을 넣는다.","단호박이 부드러워질 때까지 끓인다."],
{tags:["side"]})

];

/* SNACKS */

const SNACKS = [

recipe("snack_01","그릭요거트 블루베리","ギリシャヨーグルトとブルーベリー","snack",["snack"],3,
[["greek_yogurt",150],["blueberry",80]],
["요거트에 씻은 블루베리를 올린다."],
{tags:["quick","no_cook"]}),

recipe("snack_02","바나나 프로틴","バナナプロテイン","snack",["snack"],3,
[["banana",100],["whey_protein",25],["water",250]],
["프로틴을 제품 설명대로 물에 섞는다.","바나나와 함께 먹는다."],
{tags:["high_protein","quick"]}),

recipe("snack_03","삶은 계란과 귤","ゆで卵とみかん","snack",["snack"],10,
[["egg",100],["mandarin",100]],
["계란을 완전히 삶는다.","귤과 함께 먹는다."]),

recipe("snack_04","사과 아몬드","りんごとアーモンド","snack",["snack"],3,
[["apple",150],["almond",15]],
["사과를 씻어 먹기 좋게 자른다.","아몬드와 함께 먹는다."],
{tags:["no_cook"]}),

recipe("snack_05","고구마 요거트","焼き芋とヨーグルト","snack",["snack"],5,
[["roasted_sweet_potato",120],["greek_yogurt",100]],
["고구마를 필요에 따라 데운다.","요거트와 함께 먹는다."]),

recipe("snack_06","무가당 두유와 바나나","無調整豆乳とバナナ","snack",["snack"],3,
[["soy_milk",200],["banana",100]],
["두유와 바나나를 준비한다."],
{tags:["no_cook"]}),

recipe("snack_07","코티지 치즈 토마토","カッテージチーズとトマト","snack",["snack"],5,
[["cottage_cheese",100],["cherry_tomato",100]],
["방울토마토를 씻는다.","코티지 치즈와 함께 담는다."],
{tags:["no_cook"]}),

recipe("snack_08","그릭요거트 견과류","ギリシャヨーグルトとナッツ","snack",["snack"],3,
[["greek_yogurt",150],["mixed_nuts",15]],
["요거트 위에 견과류를 올린다."],
{tags:["no_cook"]}),

recipe("snack_09","풋콩과 계란","枝豆とゆで卵","snack",["snack"],10,
[["edamame",80],["egg",50]],
["풋콩을 제품 설명대로 가열한다.","계란을 완전히 삶는다."]),

recipe("snack_10","키위 요거트","キウイヨーグルト","snack",["snack"],5,
[["kiwi",100],["greek_yogurt",150]],
["키위의 껍질을 벗기고 자른다.","요거트에 올린다."],
{tags:["no_cook"]}),

recipe("snack_11","오트밀 프로틴 간식","プロテインオーツ","snack",["snack"],5,
[["oatmeal",25],["whey_protein",20],["low_fat_milk",120]],
["오트밀과 우유를 충분히 가열한다.","조금 식힌 후 프로틴을 섞는다."]),

recipe("snack_12","다크 초콜릿 요거트","高カカオチョコヨーグルト","snack",["snack"],3,
[["dark_chocolate",10],["greek_yogurt",150]],
["초콜릿을 잘게 부순다.","요거트에 올린다."]),

recipe("snack_13","딸기 우유","いちごミルク","snack",["snack"],5,
[["strawberry",150],["low_fat_milk",200]],
["딸기를 깨끗하게 씻는다.","우유와 함께 먹거나 갈아서 마신다."]),

recipe("snack_14","참치 오이 간식","ツナときゅうり","snack",["snack"],5,
[["tuna_can_water",70],["cucumber",100],["ponzu",5]],
["참치의 물기를 제거한다.","오이를 씻어 자르고 참치와 폰즈를 넣는다."],
{mainProtein:"tuna_can_water"}),

recipe("snack_15","통밀 땅콩버터 토스트","全粒粉ピーナッツバタートースト","snack",["breakfast","snack"],5,
[["whole_wheat_bread",60],["peanut_butter",15],["banana",50]],
["통밀빵을 굽는다.","땅콩버터를 바른다.","자른 바나나를 올린다."])

];

/* ALL RECIPE COLLECTIONS */

const RECIPES = [
  ...BREAKFAST,
  ...KOREAN,
  ...JAPANESE,
  ...WESTERN,
  ...BENTO,
  ...SIDES,
  ...SNACKS
];

const BY_ID = Object.fromEntries(
  RECIPES.map(item=>[item.id,item])
);

/* END PART 2/3 */
/* RECIPE DATABASE - PART 3/3 */

/* COMMON UTILITIES */

function clone(value){
  return value===undefined
    ? undefined
    : JSON.parse(JSON.stringify(value));
}

function round(value,digits=1){
  const factor=10**digits;
  return Math.round(value*factor)/factor;
}

function own(object,key){
  return Object.prototype.hasOwnProperty.call(object,key);
}

function normalizeText(value){
  return String(value||"")
    .trim().toLowerCase().replace(/\s+/g,"");
}

function deepFreeze(value){
  if(value && typeof value==="object" &&
     !Object.isFrozen(value)){
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

function getFoodDB(){
  if(!window.FOOD_DATA){
    throw new Error("식재료 데이터 연결 오류");
  }
  return window.FOOD_DATA;
}

/* RECIPE VALIDATION */

function validateRecipe(item,customFoods={}){
  const errors=[];

  if(!item || typeof item!=="object"){
    return ["잘못된 레시피 데이터"];
  }

  if(typeof item.id!=="string" ||
     !/^[a-zA-Z0-9_-]+$/.test(item.id) ||
     ["__proto__","constructor","prototype"].includes(item.id)){
    errors.push("레시피 ID 오류");
  }

  if(!item.name?.ko || !item.name?.ja){
    errors.push("레시피 이름 누락");
  }

  if(!own(CATEGORIES,item.category)){
    errors.push("레시피 분류 오류");
  }

  if(!Array.isArray(item.mealTypes) ||
     item.mealTypes.some(type=>!own(MEAL_TYPES,type))){
    errors.push("식사 유형 오류");
  }

  if(!Number.isFinite(item.minutes)||item.minutes<0){
    errors.push("조리시간 오류");
  }

  if(!Number.isFinite(item.servings)||item.servings<=0){
    errors.push("인분 오류");
  }

  if(!Array.isArray(item.ingredients)||
     item.ingredients.length===0){
    errors.push("식재료 누락");
  }else{
    for(const ingredient of item.ingredients){
      if(!getFoodDB().getFood(
        ingredient.foodId,customFoods
      )){
        errors.push(
          "등록되지 않은 식재료: "+ingredient.foodId
        );
      }

      if(typeof ingredient.grams!=="number"||
         !Number.isFinite(ingredient.grams)||
         ingredient.grams<=0){
        errors.push(
          "식재료 중량 오류: "+ingredient.foodId
        );
      }
    }
  }

  if(!Array.isArray(item.instructions)||
     item.instructions.length===0){
    errors.push("조리 방법 누락");
  }

  return errors;
}

/* RECIPE LOOKUP */

function getRecipe(id,customRecipes={}){
  if(own(customRecipes,id)){
    return clone(customRecipes[id]);
  }

  return own(BY_ID,id)
    ?clone(BY_ID[id]):null;
}

function getAll(customRecipes={}){
  const items=new Map(
    RECIPES.map(item=>[item.id,item])
  );

  for(const item of Object.values(customRecipes)){
    if(item && typeof item.id==="string"){
      items.set(item.id,item);
    }
  }

  return clone(Array.from(items.values()));
}

function getByCategory(category,customRecipes={}){
  return getAll(customRecipes).filter(
    item=>item.category===category
  );
}

function getByMealType(mealType,customRecipes={}){
  return getAll(customRecipes).filter(item=>
    item.mealTypes?.includes(mealType)
  );
}

function search(query="",options={}){
  const word=normalizeText(query);

  const customFoods=options.customFoods||{};
  const customRecipes=options.customRecipes||{};

  return getAll(customRecipes).filter(item=>{

    if(options.category &&
       item.category!==options.category){
      return false;
    }

    if(options.mealType &&
       !item.mealTypes.includes(options.mealType)){
      return false;
    }

    if(options.maxMinutes!=null &&
       item.minutes>options.maxMinutes){
      return false;
    }

    const ingredients=item.ingredients.flatMap(i=>{
      const food=getFoodDB().getFood(
        i.foodId,customFoods
      );
      return food
        ?[food.id,food.name.ko,food.name.ja]
        :[i.foodId];
    });

    return [
      item.id,item.name.ko,item.name.ja,
      ...(item.tags||[]),
      ...ingredients
    ].some(value=>
      normalizeText(value).includes(word)
    );
  });
}

/* RECIPE NUTRITION */

function resolveRecipe(value,options={}){
  return typeof value==="string"
    ?getRecipe(value,options.customRecipes||{})
    :clone(value);
}

function calculateNutrition(value,options={}){
  const item=resolveRecipe(value,options);

  if(!item) return null;

  return getFoodDB().calculateTotal(
    item.ingredients,
    options.customFoods||{}
  );
}

function getRecipeDetail(id,options={}){
  const item=getRecipe(
    id,options.customRecipes||{}
  );

  if(!item) return null;

  const customFoods=options.customFoods||{};

  return {
    ...item,
    nutrition:calculateNutrition(item,options),
    ingredientDetails:item.ingredients.map(i=>{
      const food=getFoodDB().getFood(
        i.foodId,customFoods
      );

      return {
        ...i,
        name:food?.name||{
          ko:i.foodId,ja:""
        },
        state:food?.state||null,
        nutrition:getFoodDB().calculateNutrition(
          i.foodId,i.grams,customFoods
        ),
        storage:getFoodDB().getStorageInfo(
          i.foodId,customFoods
        )
      };
    })
  };
}

/* PORTION SCALING */

function scaleRecipe(value,multiplier=1,options={}){
  const item=resolveRecipe(value,options);

  const ratio=Number(multiplier);

  if(!item ||
     !Number.isFinite(ratio)||
     ratio<=0||ratio>20){
    return null;
  }

  if(item.scalable===false && ratio!==1){
    return null;
  }

  const ingredients=getFoodDB().scaleIngredients(
    item.ingredients,ratio
  );

  return {
    ...item,
    ingredients,
    servings:round(item.servings*ratio,2),
    portionMultiplier:ratio,
    nutrition:getFoodDB().calculateTotal(
      ingredients,options.customFoods||{}
    )
  };
}

function scaleToCalories(value,targetCalories,options={}){
  const item=resolveRecipe(value,options);

  const target=Number(targetCalories);

  if(!item||!Number.isFinite(target)||target<=0){
    return null;
  }

  const base=calculateNutrition(item,options);

  if(!base?.complete||!base.kcal){
    return null;
  }

  const minRatio=0.65;
  const maxRatio=1.8;

  const ratio=item.scalable===false
    ?1
    :Math.max(
      minRatio,
      Math.min(maxRatio,target/base.kcal)
    );

  const result=scaleRecipe(
    item,round(ratio,3),options
  );

  if(!result) return null;

  result.targetCalories=target;

  result.calorieDifference=round(
    result.nutrition.kcal-target
  );

  result.withinTarget=
    Math.abs(result.calorieDifference)<=
    Math.max(50,target*0.15);

  return result;
}

/* DIETARY RESTRICTIONS */

function isAllowed(value,options={}){
  const item=resolveRecipe(value,options);

  if(!item) return false;

  const custom=options.customFoods||{};

  return item.ingredients.every(i=>{
    const food=getFoodDB().getFood(
      i.foodId,custom
    );

    return food &&
      getFoodDB().isAllowed(food,options);
  });
}

/* INGREDIENT SUBSTITUTION */

function getSubstitutes(
  recipeId,foodId,options={}
){
  const item=getRecipe(
    recipeId,options.customRecipes||{}
  );

  if(!item||
     !item.ingredients.some(i=>i.foodId===foodId)){
    return [];
  }

  return getFoodDB().getSubstitutes(
    foodId,options,options.customFoods||{}
  );
}

function replaceIngredient(
  value,originalId,replacementId,
  grams=null,options={}
){
  const item=resolveRecipe(value,options);

  if(!item) return null;

  const custom=options.customFoods||{};

  const replacement=getFoodDB().getFood(
    replacementId,custom
  );

  if(!replacement||
     !getFoodDB().isAllowed(replacement,options)){
    return null;
  }

  const original=item.ingredients.find(
    i=>i.foodId===originalId
  );

  if(!original) return null;

  const amount=grams===null
    ?original.grams:Number(grams);

  if(!Number.isFinite(amount)||amount<=0){
    return null;
  }

  const ingredients=item.ingredients.map(i=>
    i.foodId===originalId
      ?{
        foodId:replacementId,
        grams:amount
      }
      :clone(i)
  );

  const updated={
    ...item,
    ingredients,
    modified:true,
    instructionsRequireReview:true,
    substitutionNote:
      "재료 변경에 맞게 조리시간과 조리법을 확인해주세요.",
    mainProtein:item.mainProtein===originalId
      ?replacementId:item.mainProtein
  };

  if(!isAllowed(updated,options)){
    return null;
  }

  return {
    ...updated,
    nutrition:calculateNutrition(updated,options)
  };
}

/* SAFE INVENTORY ALLOCATION */

/*
  Actual inventory is not modified.
  Allocation results are used for recommendations.
*/

function allocateInventory(
  ingredients=[],
  inventory={},
  options={}
){
  const foodDB=getFoodDB();

  const date=options.date||DB.today();

  const custom=options.customFoods||{};

  const lots=foodDB.getUsableInventory(
    inventory,date
  ).map((item,index)=>({
    ...clone(item),
    lotId:item.id||"stock_"+index,
    grams:Number(item.grams)
  }));

  const required=foodDB.aggregateIngredients(
    ingredients.filter(i=>i.foodId!=="water")
  );

  const allocations=[];
  const shortages=[];

  let totalRequired=0;
  let totalCovered=0;
  let urgentUsed=0;

  function take(foodId,grams){

    let remaining=grams;

    for(const lot of lots){

      if(lot.foodId!==foodId||
         lot.grams<=0||
         remaining<=0) continue;

      const amount=Math.min(
        remaining,lot.grams
      );

      remaining-=amount;
      lot.grams-=amount;

      const status=foodDB.getExpiryStatus(
        lot.expiryDate,date
      ).status;

      allocations.push({
        lotId:lot.lotId,
        foodId,
        grams:round(amount,4),
        expiryDate:lot.expiryDate||null
      });

      if(status==="today"||status==="soon"){
        urgentUsed+=amount;
      }
    }

    return Math.max(0,remaining);
  }

  for(const ingredient of required){

    const amount=ingredient.grams;

    totalRequired+=amount;

    let remaining=take(
      ingredient.foodId,amount
    );

    totalCovered+=amount-remaining;

    if(remaining<=0.0001) continue;

    const conversion=foodDB.COOKING_YIELDS[
      ingredient.foodId
    ];

    if(conversion){

      const rawNeeded=
        remaining/conversion.yield;

      const rawRemaining=take(
        conversion.foodId,rawNeeded
      );

      totalCovered+=
        (rawNeeded-rawRemaining)*
        conversion.yield;

      if(rawRemaining>0.0001){
        shortages.push({
          foodId:conversion.foodId,
          grams:round(rawRemaining,4),
          estimated:true
        });
      }

    }else{

      shortages.push({
        foodId:ingredient.foodId,
        grams:round(remaining,4),
        estimated:false
      });

    }
  }

  return {
    allocations,
    shortages:foodDB.aggregateIngredients(
      shortages
    ),
    inventoryCoverage:totalRequired>0
      ?Math.min(1,totalCovered/totalRequired)
      :1,
    urgentUsed:round(urgentUsed),
    remainingInventory:lots.map(item=>({
      ...item,
      grams:round(item.grams,4)
    }))
  };
}

function getInventoryMatch(value,inventory={},options={}){
  const item=resolveRecipe(value,options);

  if(!item) return null;

  return allocateInventory(
    item.ingredients,inventory,options
  );
}

/* NUTRITION TARGET SCORING */

function nutritionScore(nutrition,target={}){
  if(!nutrition?.complete||
     nutrition.kcal===null){
    return Infinity;
  }

  let score=0;

  const weights={
    kcal:4,
    protein:3,
    carbs:1,
    fat:1
  };

  for(const key of Object.keys(weights)){
    if(typeof target[key]!=="number"||
       !Number.isFinite(target[key])||
       target[key]<=0) continue;

    const difference=
      (nutrition[key]-target[key])/target[key];

    let weight=weights[key];

    if(key==="protein" && difference<0){
      weight*=1.5;
    }

    score+=Math.abs(difference)*weight;
  }

  return score;
}

/* RECIPE RECOMMENDATION */

function recommendRecipes(options={}){

  const customRecipes=options.customRecipes||{};

  const mealType=options.mealType||"lunch";

  const target=options.target||{};

  const inventory=options.inventory||{};

  const recentIds=options.recentRecipeIds||[];

  const recentProteins=options.recentProteins||[];

  const preferredCuisine=options.cuisine||
    "korean_japanese";

  const maxMinutes=options.maxMinutes??60;

  const prioritizeInventory=
    options.prioritizeInventory!==false;

  const result=[];

  for(const original of getByMealType(
    mealType,customRecipes
  )){

    if(original.minutes>maxMinutes){
      continue;
    }

    if(!isAllowed(original,options)){
      continue;
    }

    if((options.excludedRecipeIds||[])
      .includes(original.id)){
      continue;
    }

    let item;

    if(Number.isFinite(target.kcal)&&target.kcal>0){

      item=scaleToCalories(
        original,target.kcal,options
      );

    }else{

      item=scaleRecipe(original,1,options);

    }

    if(!item?.nutrition?.complete){
      continue;
    }

    const nutritionPenalty=nutritionScore(
      item.nutrition,target
    );

    if(!Number.isFinite(nutritionPenalty)){
      continue;
    }

    const match=getInventoryMatch(
      item,inventory,options
    );

    const recentCount=recentIds.filter(
      id=>id===item.id
    ).length;

    const proteinCount=item.mainProtein
      ?recentProteins.filter(
        id=>id===item.mainProtein
      ).length
      :0;

    let cuisinePenalty=0;

    if(preferredCuisine==="korean_japanese" &&
       ["western","asian"].includes(item.category)){
      cuisinePenalty=0.25;
    }

    if(preferredCuisine==="korean" &&
       item.category==="japanese"){
      cuisinePenalty=0.4;
    }

    if(preferredCuisine==="japanese" &&
       item.category==="korean"){
      cuisinePenalty=0.4;
    }

    const inventoryBonus=prioritizeInventory
      ?match.inventoryCoverage*1.5+
        Math.min(1,match.urgentUsed/150)
      :0;

    const score=
      nutritionPenalty*2+
      recentCount*1.2+
      proteinCount*0.35+
      cuisinePenalty+
      item.minutes/180-
      inventoryBonus;

    const reasons=[];

    if(item.withinTarget){
      reasons.push("목표 칼로리에 적합");
    }

    if(target.protein &&
       item.nutrition.protein>=target.protein*0.9){
      reasons.push("단백질 목표에 적합");
    }

    if(match.inventoryCoverage>=0.5){
      reasons.push("보유 식재료 활용 가능");
    }

    if(match.urgentUsed>0){
      reasons.push("기한이 임박한 재료 활용");
    }

    if(recentCount===0){
      reasons.push("최근 메뉴와 중복되지 않음");
    }

    if(item.minutes<=15){
      reasons.push("빠른 조리 가능");
    }

    result.push({
      ...item,
      score:round(score,4),
      inventoryMatch:match,
      reasons
    });
  }

  const limit=Math.max(
    1,Math.min(100,options.limit??10)
  );

  return result
    .sort((a,b)=>a.score-b.score)
    .slice(0,limit);
}

/* DAILY NUTRITION TARGET DISTRIBUTION */

function distributeTargets(target={},options={}){

  const snackEnabled=options.snackEnabled!==false;

  const ratios=snackEnabled
    ?{
      breakfast:0.25,
      lunch:0.35,
      dinner:0.30,
      snack:0.10
    }
    :{
      breakfast:0.28,
      lunch:0.36,
      dinner:0.36
    };

  const result={};

  for(const [mealType,ratio] of
      Object.entries(ratios)){

    result[mealType]={};

    for(const key of [
      "kcal","protein","carbs","fat"
    ]){

      result[mealType][key]=
        typeof target[key]==="number"&&
        Number.isFinite(target[key])&&
        target[key]>=0
          ?round(target[key]*ratio)
          :null;
    }
  }

  return result;
}

/* DAILY MEAL PLAN GENERATOR */

function buildDailyMealPlan(options={}){

  const date=options.date||DB.today();

  const targets=options.mealTargets||
    distributeTargets(
      options.target||{},options
    );

  const meals={};

  const recentIds=[
    ...(options.recentRecipeIds||[])
  ];

  const recentProteins=[
    ...(options.recentProteins||[])
  ];

  let inventory=clone(
    options.inventory||{}
  );

  const freeMeals=new Set(
    options.freeMeals||[]
  );

  for(const mealType of [
    "breakfast","lunch","dinner","snack"
  ]){

    if(mealType==="snack"&&
       options.snackEnabled===false){
      continue;
    }

    if(!targets[mealType]) continue;

    if(freeMeals.has(mealType)){

      meals[mealType]={
        mealType,
        date,
        freeMeal:true,
        planned:true,
        completed:false,
        recipeId:null,
        ingredients:[],
        nutrition:null
      };

      continue;
    }

    const recommendation=recommendRecipes({
      ...options,
      date,
      mealType,
      target:targets[mealType],
      recentRecipeIds:recentIds,
      recentProteins,
      inventory,
      limit:1
    })[0];

    if(!recommendation){

      meals[mealType]={
        mealType,
        date,
        planned:false,
        completed:false,
        reason:"조건에 맞는 레시피 없음",
        nutrition:null
      };

      continue;
    }

    meals[mealType]={
      mealType,
      date,
      recipeId:recommendation.id,
      name:clone(recommendation.name),
      ingredients:clone(
        recommendation.ingredients
      ),
      instructions:clone(
        recommendation.instructions
      ),
      nutrition:clone(
        recommendation.nutrition
      ),
      mainProtein:recommendation.mainProtein,
      minutes:recommendation.minutes,
      portionMultiplier:
        recommendation.portionMultiplier||1,
      target:clone(targets[mealType]),
      planned:true,
      completed:false,
      freeMeal:false,
      reasons:recommendation.reasons
    };

    recentIds.push(recommendation.id);

    if(recommendation.mainProtein){
      recentProteins.push(
        recommendation.mainProtein
      );
    }

    inventory=Object.fromEntries(
      recommendation.inventoryMatch
        .remainingInventory.map(item=>[
          item.lotId,item
        ])
    );
  }

  return {
    date,
    target:clone(options.target||{}),
    mealTargets:clone(targets),
    meals,
    nutrition:calculateDailyNutrition(meals),
    remainingInventory:inventory
  };
}

/* DAILY NUTRITION TOTAL */

function calculateDailyNutrition(meals={}){

  const items=Array.isArray(meals)
    ?meals:Object.values(meals);

  const result={
    kcal:0,
    protein:0,
    carbs:0,
    fat:0,
    estimated:false,
    complete:true,
    unknownMeals:[]
  };

  for(const meal of items){

    if(!meal) continue;

    const nutrition=meal.nutrition;

    if(!nutrition||
       nutrition.complete===false||
       ["kcal","protein","carbs","fat"].some(
         key=>typeof nutrition[key]!=="number"||
           !Number.isFinite(nutrition[key])
       )){

      result.complete=false;

      result.unknownMeals.push(
        meal.mealType||"unknown"
      );

      continue;
    }

    for(const key of [
      "kcal","protein","carbs","fat"
    ]){
      result[key]+=nutrition[key];
    }

    if(nutrition.estimated){
      result.estimated=true;
    }
  }

  const knownSubtotal={};

  for(const key of [
    "kcal","protein","carbs","fat"
  ]){

    knownSubtotal[key]=round(result[key]);

    result[key]=result.complete
      ?knownSubtotal[key]:null;
  }

  result.knownSubtotal=knownSubtotal;

  return result;
}

/* SHOPPING LIST BY PLANNED MEALS */

function collectIngredients(plans=[]){

  const ingredients=[];

  for(const plan of plans){

    const meals=Array.isArray(plan.meals)
      ?plan.meals:Object.values(plan.meals||{});

    for(const meal of meals){

      if(!meal||meal.freeMeal||
         meal.completed===true||
         meal.planned===false){
        continue;
      }

      for(const ingredient of
          meal.ingredients||[]){

        if(ingredient.foodId==="water"){
          continue;
        }

        ingredients.push(clone(ingredient));
      }
    }
  }

  return getFoodDB().aggregateIngredients(
    ingredients
  );
}

function buildShoppingList(
  plans=[],inventory={},options={}
){

  const foodDB=getFoodDB();

  const customFoods=options.customFoods||{};

  let remainingInventory=clone(inventory);

  const missing=[];

  const ordered=clone(plans).sort(
    (a,b)=>a.date.localeCompare(b.date)
  );

  for(const plan of ordered){

    const ingredients=collectIngredients([plan]);

    const match=allocateInventory(
      ingredients,
      remainingInventory,
      {
        ...options,
        date:plan.date
      }
    );

    missing.push(...match.shortages);

    remainingInventory=Object.fromEntries(
      match.remainingInventory.map(item=>[
        item.lotId,item
      ])
    );
  }

  const required=foodDB.aggregateIngredients(
    missing
  );

  const items=[];

  for(const entry of required){

    const food=foodDB.getFood(
      entry.foodId,customFoods
    );

    if(!food) continue;

    const pack=food.purchaseSize;

    const packages=
      Number.isFinite(pack)&&pack>0
        ?Math.ceil(entry.grams/pack)
        :null;

    items.push({
      id:DB.uid(),
      foodId:entry.foodId,
      name:clone(food.name),
      category:food.category,
      missingGrams:entry.grams,
      suggestedPurchaseGrams:packages!==null
        ?packages*pack:round(entry.grams),
      packages,
      completed:false,
      storage:foodDB.getStorageInfo(
        entry.foodId,customFoods
      )
    });
  }

  return {
    items,
    additional:options.recommendAdditionalFoods===false
      ?[]
      :foodDB.recommendAdditionalFoods(
        inventory,
        {
          ...options,
          shoppingIds:items.map(
            item=>item.foodId
          )
        }
      )
  };
}

/* CUSTOM RECIPE MANAGEMENT */

function createCustomRecipe(data){

  const item={
    id:data.id||"recipe_"+DB.uid(),
    name:{
      ko:String(data.name?.ko||"").trim(),
      ja:String(
        data.name?.ja||data.name?.ko||""
      ).trim()
    },
    category:data.category||"korean",
    mealTypes:clone(
      data.mealTypes||["lunch","dinner"]
    ),
    minutes:Number(data.minutes??15),
    servings:Number(data.servings??1),
    difficulty:data.difficulty||"easy",
    ingredients:(data.ingredients||[]).map(
      i=>({
        ...clone(i),
        foodId:i.foodId,
        grams:Number(i.grams)
      })
    ),
    instructions:Array.isArray(data.instructions)
      ?clone(data.instructions)
      :String(data.instructions||"")
        .split("\n").filter(Boolean),
    tags:clone(data.tags||[]),
    scalable:data.scalable!==false,
    mainProtein:data.mainProtein||null,
    storageNote:data.storageNote||
      "실제 보관 조건과 소비기한을 확인한다.",
    custom:true,
    estimated:true
  };

  const errors=validateRecipe(
    item,data.customFoods||{}
  );

  if(errors.length){
    throw new Error(errors.join("\n"));
  }

  return item;
}

async function saveCustomRecipe(data){

  const state=await DB.getState();

  const item=createCustomRecipe({
    ...data,
    customFoods:state.customFoods
  });

  await DB.put(
    "customRecipes",item.id,item
  );

  return item;
}

async function deleteCustomRecipe(id){

  if(!id.startsWith("recipe_")){
    throw new Error(
      "기본 레시피는 삭제할 수 없습니다."
    );
  }

  return DB.remove("customRecipes",id);
}

/* DATABASE STATISTICS */

function getStatistics(){

  const categories={};
  const meals={};

  for(const key of Object.keys(CATEGORIES)){
    categories[key]=0;
  }

  for(const key of Object.keys(MEAL_TYPES)){
    meals[key]=0;
  }

  for(const item of RECIPES){

    categories[item.category]++;

    for(const type of item.mealTypes){
      meals[type]++;
    }
  }

  return {
    total:RECIPES.length,
    categories,
    meals
  };
}

/* DATABASE VALIDATION */

function validate(){

  const errors=[];
  const ids=new Set();

  for(const item of RECIPES){

    if(ids.has(item.id)){
      errors.push(
        "Duplicate recipe: "+item.id
      );
    }

    ids.add(item.id);

    for(const error of validateRecipe(item)){
      errors.push(item.id+": "+error);
    }

    const nutrition=calculateNutrition(item);

    if(!nutrition?.complete){
      errors.push(
        item.id+": Nutrition calculation error"
      );
    }
  }

  return {
    valid:errors.length===0,
    recipeCount:RECIPES.length,
    errors
  };
}

/* PUBLIC API */

return deepFreeze({

  VERSION,

  MEAL_TYPES,
  CATEGORIES,
  DIFFICULTIES,

  BREAKFAST,
  KOREAN,
  JAPANESE,
  WESTERN,
  BENTO,
  SIDES,
  SNACKS,

  RECIPES,
  BY_ID,

  getRecipe,
  getAll,
  getByCategory,
  getByMealType,
  search,

  calculateNutrition,
  getRecipeDetail,

  scaleRecipe,
  scaleToCalories,

  isAllowed,
  getSubstitutes,
  replaceIngredient,

  allocateInventory,
  getInventoryMatch,

  nutritionScore,
  recommendRecipes,

  distributeTargets,
  buildDailyMealPlan,
  calculateDailyNutrition,

  collectIngredients,
  buildShoppingList,

  createCustomRecipe,
  saveCustomRecipe,
  deleteCustomRecipe,

  getStatistics,
  validate

});

})();

/* END PART 3/3 */
/* END OF RECIPE-DATA.JS */
