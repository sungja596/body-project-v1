/* BODY PROJECT V1.0
   FOOD DATABASE - PART 1/3
   Nutrition estimates per 100g
*/
"use strict";

window.FOOD_DATA = (() => {

const VERSION = 1;

const REFERENCE = {
  name: "日本食品標準成分表",
  url: "https://fooddb.mext.go.jp/",
  verified: false,
  note: "100g 기준 대표 추정값. 실제 상품 표시 우선."
};

const CATEGORIES = {
  meat: "육류",
  fish: "생선",
  seafood: "해산물",
  egg: "달걀",
  soy: "콩·두부",
  dairy: "유제품",
  grain: "곡류·밥",
  noodle: "면류",
  bread: "빵",
  vegetable: "채소",
  mushroom: "버섯",
  potato: "감자·고구마",
  fruit: "과일",
  seaweed: "해조류",
  nut: "견과류",
  oil: "기름",
  seasoning: "양념·소스",
  prepared: "가공·간편식",
  drink: "음료",
  snack: "간식"
};

const STORAGE = {
  fresh_meat: {
    location:"refrigerator",
    ko:"냉장 또는 냉동",
    guide:"밀봉하여 소비기한 내 사용. 장기 보관 시 소분 냉동."
  },
  fresh_fish: {
    location:"refrigerator",
    ko:"냉장 또는 냉동",
    guide:"저온 보관하고 소비기한 내 신속하게 사용."
  },
  frozen: {
    location:"freezer",
    ko:"냉동",
    guide:"제품에 표시된 냉동 보관 조건 준수."
  },
  chilled: {
    location:"refrigerator",
    ko:"냉장",
    guide:"개봉 여부와 소비기한을 확인."
  },
  vegetable: {
    location:"refrigerator",
    ko:"채소실",
    guide:"식재료별 적절한 온도와 습도로 보관."
  },
  room: {
    location:"pantry",
    ko:"실온",
    guide:"직사광선과 습기를 피하고 제품 표시 우선."
  },
  cooked: {
    location:"refrigerator",
    ko:"냉장 또는 냉동",
    guide:"조리 후 신속히 냉각하고 냉장 또는 소분 냉동."
  },
  sauce: {
    location:"pantry",
    ko:"제품 표시 기준",
    guide:"개봉 후 냉장 여부를 제품 표시에서 확인."
  }
};

function food(
  id,ko,ja,category,
  kcal,protein,carbs,fat,storage,
  options={}
){
  return {
    id,
    name:{ko,ja},
    category,
    state:options.state||"raw",
    nutrition:{
      kcal,protein,carbs,fat,
      fiber:options.fiber??null
    },
    nutritionBasis:100,
    unit:"g",
    estimated:true,
    source:"representative_estimate",
    storage,
    purchaseUnit:options.purchaseUnit||"g",
    purchaseSize:options.purchaseSize??null,
    servingGrams:options.servingGrams??null,
    allergens:options.allergens||[],
    tags:options.tags||[],
    aliases:options.aliases||[],
    inventoryId:options.inventoryId||id
  };
}

/* MEAT - 육류 */

const MEAT = [
food("chicken_breast","닭가슴살","鶏むね肉（皮なし）","meat",105,23.3,0.1,1.9,"fresh_meat",{purchaseSize:300,tags:["lean","high_protein"]}),
food("chicken_breast_cooked","익힌 닭가슴살","加熱済み鶏むね肉","meat",165,31,0,3.6,"cooked",{state:"cooked",tags:["high_protein"]}),
food("chicken_thigh","닭다리살(껍질 제거)","鶏もも肉（皮なし）","meat",113,19,0,5,"fresh_meat",{purchaseSize:300}),
food("chicken_thigh_skin","닭다리살(껍질 포함)","鶏もも肉（皮つき）","meat",190,16.6,0,14.2,"fresh_meat"),
food("chicken_tender","닭안심","鶏ささみ","meat",98,23.9,0.1,0.8,"fresh_meat",{purchaseSize:250,tags:["lean","high_protein"]}),
food("ground_chicken","닭고기 다짐육","鶏ひき肉","meat",171,17.5,0,12,"fresh_meat"),
food("chicken_wing","닭날개","手羽先","meat",207,17.4,0,16.2,"fresh_meat"),
food("chicken_liver","닭간","鶏レバー","meat",100,18.9,0.6,3.1,"fresh_meat"),
food("chicken_gizzard","닭근위","砂肝","meat",86,18.3,0,1.8,"fresh_meat"),
food("pork_tenderloin","돼지고기 안심","豚ヒレ肉","meat",118,22.2,0.3,3.7,"fresh_meat",{purchaseSize:250,tags:["lean","high_protein"]}),
food("pork_loin_lean","돼지고기 등심(지방 제거)","豚ロース赤身","meat",140,22.7,0.3,5.6,"fresh_meat"),
food("pork_loin","돼지고기 등심","豚ロース","meat",248,19.3,0.2,19.2,"fresh_meat"),
food("pork_thigh","돼지고기 뒷다리살","豚もも赤身","meat",119,22.1,0.2,3.6,"fresh_meat"),
food("pork_shoulder","돼지고기 목살","豚肩ロース","meat",237,17.1,0.1,19.2,"fresh_meat"),
food("pork_belly","삼겹살","豚バラ肉","meat",366,14.4,0.1,35.4,"fresh_meat"),
food("ground_pork","돼지고기 다짐육","豚ひき肉","meat",209,17.7,0.1,17.2,"fresh_meat"),
food("beef_round","소고기 우둔살","牛もも赤身","meat",140,21.5,0.5,5.5,"fresh_meat",{tags:["lean","high_protein"]}),
food("beef_tenderloin","소고기 안심","牛ヒレ肉","meat",177,20.5,0.3,10,"fresh_meat"),
food("beef_sirloin","소고기 등심","牛サーロイン","meat",273,17.5,0.3,23.7,"fresh_meat"),
food("ground_beef","소고기 다짐육","牛ひき肉","meat",224,17.1,0.3,19,"fresh_meat"),
food("mixed_ground_meat","혼합 다짐육","合いびき肉","meat",220,17,0.3,18,"fresh_meat"),
food("roast_beef","로스트 비프","ローストビーフ","meat",190,26,0.5,9,"chilled",{state:"cooked"}),
food("ham","슬라이스 햄","ロースハム","prepared",211,18.6,1.3,14.5,"chilled",{state:"processed"}),
food("bacon","베이컨","ベーコン","prepared",400,12.9,0.3,39.1,"chilled",{state:"processed"}),
food("sausage","소시지","ウインナー","prepared",319,11.5,3.3,30,"chilled",{state:"processed"})
];

/* FISH - 생선 및 해산물 */

const FISH = [
food("salmon","연어","鮭","fish",150,21,0.1,7,"fresh_fish",{allergens:["fish"],purchaseSize:200}),
food("atlantic_salmon","아틀란틱 연어","アトランティックサーモン","fish",218,20,0.1,16,"fresh_fish",{allergens:["fish"]}),
food("grilled_salmon","구운 연어","焼き鮭","fish",190,25,0,10,"cooked",{state:"cooked",allergens:["fish"]}),
food("mackerel","고등어","さば","fish",211,20.6,0.3,16.8,"fresh_fish",{allergens:["fish"]}),
food("cod","대구","たら","fish",72,17.6,0.1,0.2,"fresh_fish",{allergens:["fish"],tags:["lean"]}),
food("tuna","참치 적신","まぐろ赤身","fish",115,26.4,0.1,1.4,"fresh_fish",{allergens:["fish"]}),
food("tuna_can_water","참치캔(물 담금)","ツナ水煮缶","fish",70,16,0.2,0.7,"room",{state:"processed",allergens:["fish"],purchaseSize:70}),
food("tuna_can_oil","참치캔(기름 담금)","ツナ油漬け缶","fish",265,18.8,0.1,21.7,"room",{state:"processed",allergens:["fish"]}),
food("mackerel_can","고등어 통조림","さば水煮缶","fish",174,20.9,0.2,10.7,"room",{state:"processed",allergens:["fish"]}),
food("sardine","정어리","いわし","fish",156,19.2,0.2,9.2,"fresh_fish",{allergens:["fish"]}),
food("horse_mackerel","전갱이","あじ","fish",112,19.7,0.1,4.5,"fresh_fish",{allergens:["fish"]}),
food("yellowtail","방어","ぶり","fish",222,21.4,0.3,17.6,"fresh_fish",{allergens:["fish"]}),
food("sea_bream","참돔","真鯛","fish",129,20.6,0.1,5.8,"fresh_fish",{allergens:["fish"]}),
food("bonito","가다랑어","かつお","fish",108,25.8,0.1,0.5,"fresh_fish",{allergens:["fish"]}),
food("flounder","광어","ひらめ","fish",96,20,0,2,"fresh_fish",{allergens:["fish"]}),
food("shrimp","새우","えび","seafood",82,18.4,0.1,0.6,"fresh_fish",{allergens:["shrimp","crustacean"]}),
food("frozen_shrimp","냉동 새우","冷凍むきえび","seafood",82,18.4,0.1,0.6,"frozen",{allergens:["shrimp","crustacean"]}),
food("squid","오징어","いか","seafood",76,17.9,0.1,0.8,"fresh_fish",{allergens:["mollusc"]}),
food("octopus","문어","たこ","seafood",76,16.4,0.1,0.7,"fresh_fish",{allergens:["mollusc"]}),
food("scallop","가리비","ほたて","seafood",66,13.5,1.5,0.9,"fresh_fish",{allergens:["mollusc"]}),
food("clam","바지락","あさり","seafood",27,6,0.4,0.3,"fresh_fish",{allergens:["mollusc"]}),
food("oyster","굴","牡蠣","seafood",58,6.9,4.9,2.2,"fresh_fish",{allergens:["mollusc"]}),
food("crab_stick","맛살","カニカマ","prepared",90,12,9,0.5,"chilled",{state:"processed",allergens:["fish","egg"]}),
food("chikuwa","치쿠와 어묵","ちくわ","prepared",119,12.2,13.5,2,"chilled",{state:"processed",allergens:["fish"]}),
food("kamaboko","가마보코 어묵","かまぼこ","prepared",93,12,10,0.9,"chilled",{state:"processed",allergens:["fish"]})
];

/* EGGS - 달걀 */

const EGGS = [
food("egg","달걀","卵","egg",142,12.2,0.4,10.2,"chilled",{servingGrams:50,allergens:["egg"],aliases:["계란"]}),
food("boiled_egg","삶은 달걀","ゆで卵","egg",134,12.5,0.3,10.4,"cooked",{state:"cooked",servingGrams:50,allergens:["egg"]}),
food("egg_white","달걀 흰자","卵白","egg",44,10.1,0.5,0,"chilled",{allergens:["egg"]}),
food("egg_yolk","달걀 노른자","卵黄","egg",336,16.5,0.1,34.3,"chilled",{allergens:["egg"]})
];

/* SOY - 콩 및 두부 */

const SOY = [
food("tofu_silken","연두부","絹ごし豆腐","soy",56,5.3,2,3.5,"chilled",{allergens:["soy"],purchaseSize:150}),
food("tofu_firm","부침용 두부","木綿豆腐","soy",73,7,1.5,4.9,"chilled",{allergens:["soy"],purchaseSize:300}),
food("natto","낫토","納豆","soy",184,16.5,12.1,10,"chilled",{allergens:["soy"],servingGrams:45}),
food("edamame","풋콩","枝豆","soy",118,11.5,8.9,6.1,"frozen",{state:"cooked",allergens:["soy"]}),
food("soy_milk","무가당 두유","無調整豆乳","soy",43,3.6,2.3,2.8,"chilled",{allergens:["soy"]}),
food("aburaage","유부","油揚げ","soy",377,23.4,0.4,34.4,"chilled",{state:"processed",allergens:["soy"]}),
food("atsuage","두꺼운 유부","厚揚げ","soy",143,10.7,0.9,11.3,"chilled",{state:"processed",allergens:["soy"]}),
food("soybeans_cooked","삶은 대두","大豆水煮","soy",163,14.8,8.4,9.8,"chilled",{state:"cooked",allergens:["soy"]}),
food("chickpeas","병아리콩","ひよこ豆水煮","soy",149,9.5,27.4,2.5,"room",{state:"cooked"}),
food("lentils","렌틸콩","レンズ豆水煮","soy",116,9,20.1,0.4,"room",{state:"cooked"}),
food("kidney_beans","강낭콩","金時豆水煮","soy",127,8.7,22.8,0.5,"room",{state:"cooked"}),
food("bean_mix","혼합 콩","ミックスビーンズ","soy",130,8,20,2,"room",{state:"cooked"})
];

/* DAIRY - 유제품 */

const DAIRY = [
food("milk","우유","牛乳","dairy",61,3.3,4.8,3.8,"chilled",{allergens:["milk"]}),
food("low_fat_milk","저지방 우유","低脂肪乳","dairy",42,3.8,5.5,1,"chilled",{allergens:["milk"]}),
food("skim_milk","무지방 우유","無脂肪乳","dairy",34,3.4,5,0.2,"chilled",{allergens:["milk"]}),
food("plain_yogurt","플레인 요구르트","プレーンヨーグルト","dairy",56,3.6,4.9,3,"chilled",{allergens:["milk"],purchaseSize:400}),
food("greek_yogurt","무가당 그릭요거트","無糖ギリシャヨーグルト","dairy",73,10,4,2,"chilled",{allergens:["milk"],tags:["high_protein"]}),
food("greek_yogurt_zero","무지방 그릭요거트","脂肪ゼロギリシャヨーグルト","dairy",59,10.3,3.6,0.4,"chilled",{allergens:["milk"]}),
food("cottage_cheese","코티지 치즈","カッテージチーズ","dairy",99,13.3,1.9,4.5,"chilled",{allergens:["milk"]}),
food("mozzarella","모차렐라 치즈","モッツァレラチーズ","dairy",269,18.4,4.2,19.9,"chilled",{allergens:["milk"]}),
food("cheese_slice","슬라이스 치즈","スライスチーズ","dairy",313,22.7,1.3,26,"chilled",{servingGrams:18,allergens:["milk"]}),
food("cream_cheese","크림치즈","クリームチーズ","dairy",313,8.2,2.3,33,"chilled",{allergens:["milk"]}),
food("whey_protein","웨이 프로틴 분말","ホエイプロテイン","dairy",390,75,10,5,"room",{servingGrams:30,allergens:["milk"],state:"processed"})
];

/* GRAINS - 곡류 및 밥 */

const GRAINS = [
food("white_rice_raw","백미(생쌀)","白米","grain",342,6.1,77.6,0.9,"room",{purchaseSize:2000}),
food("rice","흰쌀밥","白ごはん","grain",156,2.5,37.1,0.3,"cooked",{state:"cooked",servingGrams:150}),
food("brown_rice_raw","현미(생쌀)","玄米","grain",346,6.8,74.3,2.7,"room"),
food("brown_rice","현미밥","玄米ごはん","grain",152,2.8,35.6,1,"cooked",{state:"cooked",servingGrams:150}),
food("multigrain_rice","잡곡밥","雑穀ごはん","grain",155,3,35.5,1,"cooked",{state:"cooked"}),
food("barley_rice","보리밥","麦ごはん","grain",150,2.8,34,0.5,"cooked",{state:"cooked"}),
food("oatmeal","오트밀","オートミール","grain",350,13.7,69.1,5.7,"room",{state:"dry",servingGrams:40,fiber:9.4}),
food("quinoa_raw","퀴노아(건조)","キヌア","grain",368,14.1,64.2,6.1,"room",{state:"dry"}),
food("quinoa_cooked","익힌 퀴노아","炊いたキヌア","grain",120,4.4,21.3,1.9,"cooked",{state:"cooked"}),
food("cornflakes","콘플레이크","コーンフレーク","grain",380,7.8,84,1.7,"room",{state:"processed"}),
food("granola","그래놀라","グラノーラ","grain",450,8,65,18,"room",{state:"processed"}),
food("flour","밀가루","小麦粉","grain",349,8.3,75.8,1.5,"room",{allergens:["wheat"],state:"dry"}),
food("starch","감자전분","片栗粉","grain",338,0.1,81.6,0.1,"room",{state:"dry"}),
food("rice_flour","쌀가루","米粉","grain",356,6,81,0.8,"room",{state:"dry"}),
food("mochi","일본 떡","切り餅","grain",223,4,50.3,0.6,"room",{state:"processed"})
];

/* NOODLES - 면류 */

const NOODLES = [
food("soba_dry","메밀면(건면)","そば乾麺","noodle",344,14,66.7,2.3,"room",{state:"dry",allergens:["buckwheat","wheat"]}),
food("soba_cooked","삶은 메밀면","ゆでそば","noodle",130,4.8,26,1,"cooked",{state:"cooked",allergens:["buckwheat","wheat"]}),
food("udon","삶은 우동면","ゆでうどん","noodle",95,2.6,21.6,0.4,"chilled",{state:"cooked",allergens:["wheat"]}),
food("frozen_udon","냉동 우동","冷凍うどん","noodle",125,3.2,27.5,0.5,"frozen",{state:"cooked",allergens:["wheat"]}),
food("somen_dry","소면(건면)","そうめん","noodle",333,9.5,72.7,1.1,"room",{state:"dry",allergens:["wheat"]}),
food("pasta_dry","파스타면(건면)","スパゲッティ乾麺","noodle",347,12.9,73.1,1.8,"room",{state:"dry",allergens:["wheat"]}),
food("pasta_cooked","삶은 파스타면","ゆでスパゲッティ","noodle",150,5.8,32.2,0.9,"cooked",{state:"cooked",allergens:["wheat"]}),
food("ramen_noodle","중화면","中華麺","noodle",249,8.6,52,1.2,"chilled",{allergens:["wheat","egg"]}),
food("glass_noodle","당면(건면)","春雨","noodle",346,0.2,85,0.4,"room",{state:"dry"}),
food("shirataki","실곤약","しらたき","noodle",7,0.2,3,0,"chilled"),
food("konjac_noodle","곤약면","こんにゃく麺","noodle",10,0.2,3,0,"chilled"),
food("rice_noodle_dry","쌀국수면","ライスヌードル","noodle",360,6,80,0.6,"room",{state:"dry"})
];

/* BREAD - 빵 */

const BREAD = [
food("white_bread","식빵","食パン","bread",248,8.9,46.4,4.1,"room",{servingGrams:60,allergens:["wheat"]}),
food("whole_wheat_bread","통밀빵","全粒粉パン","bread",250,10,44,4,"room",{allergens:["wheat"]}),
food("rye_bread","호밀빵","ライ麦パン","bread",252,8.4,52.7,2.2,"room",{allergens:["wheat","rye"]}),
food("bagel","베이글","ベーグル","bread",270,10,53,1.5,"room",{allergens:["wheat"]}),
food("tortilla","토르티야","トルティーヤ","bread",310,8,52,8,"room",{allergens:["wheat"]})
];

/* END PART 1/3 */
/* FOOD DATABASE - PART 2/3 */

/* VEGETABLES - 채소 */

const VEGETABLES = [
food("cabbage","양배추","キャベツ","vegetable",23,1.3,5.2,0.2,"vegetable",{fiber:1.8,purchaseSize:500}),
food("napa_cabbage","배추","白菜","vegetable",13,0.8,3.2,0.1,"vegetable"),
food("broccoli","브로콜리","ブロッコリー","vegetable",37,5.4,6.6,0.6,"vegetable",{fiber:5.1}),
food("frozen_broccoli","냉동 브로콜리","冷凍ブロッコリー","vegetable",30,3.5,5.2,0.4,"frozen",{purchaseSize:500}),
food("spinach","시금치","ほうれん草","vegetable",18,2.2,3.1,0.4,"vegetable"),
food("komatsuna","고마쓰나","小松菜","vegetable",13,1.5,2.4,0.2,"vegetable"),
food("lettuce","양상추","レタス","vegetable",11,0.6,2.8,0.1,"vegetable"),
food("romaine","로메인","ロメインレタス","vegetable",17,1.2,3.3,0.3,"vegetable"),
food("onion","양파","玉ねぎ","vegetable",33,1,8.4,0.1,"vegetable"),
food("green_onion","대파","長ねぎ","vegetable",35,1.4,8.3,0.1,"vegetable"),
food("spring_onion","쪽파","小ねぎ","vegetable",27,2,5.5,0.3,"vegetable"),
food("carrot","당근","にんじん","vegetable",35,0.7,9.3,0.2,"vegetable"),
food("cucumber","오이","きゅうり","vegetable",13,1,3,0.1,"vegetable"),
food("tomato","토마토","トマト","vegetable",20,0.7,4.7,0.1,"vegetable"),
food("cherry_tomato","방울토마토","ミニトマト","vegetable",30,1.1,7.2,0.1,"vegetable"),
food("bell_pepper","파프리카","パプリカ","vegetable",28,1,7,0.2,"vegetable"),
food("green_pepper","피망","ピーマン","vegetable",20,0.9,5.1,0.2,"vegetable"),
food("eggplant","가지","なす","vegetable",18,1.1,5.1,0.1,"vegetable"),
food("zucchini","주키니 호박","ズッキーニ","vegetable",16,1.3,2.8,0.1,"vegetable"),
food("daikon","무","大根","vegetable",15,0.5,4.1,0.1,"vegetable"),
food("bean_sprout","숙주나물","もやし","vegetable",15,1.7,2.6,0.1,"vegetable"),
food("soybean_sprout","콩나물","大豆もやし","vegetable",29,3.7,2.3,1.5,"vegetable",{allergens:["soy"]}),
food("asparagus","아스파라거스","アスパラガス","vegetable",21,2.6,3.9,0.2,"vegetable"),
food("celery","셀러리","セロリ","vegetable",12,0.4,3.6,0.1,"vegetable"),
food("okra","오크라","オクラ","vegetable",26,2.1,6.6,0.2,"vegetable"),
food("pumpkin","단호박","かぼちゃ","vegetable",78,1.9,20.6,0.3,"vegetable"),
food("cauliflower","콜리플라워","カリフラワー","vegetable",28,3,5.2,0.1,"vegetable"),
food("burdock","우엉","ごぼう","vegetable",58,1.8,15.4,0.1,"vegetable",{fiber:5.7}),
food("lotus_root","연근","れんこん","vegetable",66,1.9,15.5,0.1,"vegetable"),
food("garlic","마늘","にんにく","vegetable",129,6.4,27.5,0.9,"vegetable"),
food("ginger","생강","しょうが","vegetable",28,0.9,6.6,0.3,"vegetable"),
food("nira","부추","ニラ","vegetable",18,1.7,4,0.3,"vegetable"),
food("mizuna","미즈나","水菜","vegetable",23,2.2,4.8,0.1,"vegetable"),
food("bok_choy","청경채","チンゲン菜","vegetable",9,0.6,2,0.1,"vegetable"),
food("shungiku","쑥갓","春菊","vegetable",20,2.3,3.9,0.3,"vegetable"),
food("green_beans","그린빈","いんげん","vegetable",23,1.8,5.1,0.1,"vegetable"),
food("green_peas","완두콩","グリーンピース","vegetable",76,6.9,15.3,0.4,"frozen"),
food("sweet_corn","옥수수","とうもろこし","vegetable",89,3.6,16.8,1.7,"vegetable"),
food("frozen_mixed_vegetables","냉동 혼합 채소","冷凍ミックスベジタブル","vegetable",70,3,13,0.5,"frozen"),
food("frozen_spinach","냉동 시금치","冷凍ほうれん草","vegetable",23,3,3.5,0.4,"frozen"),
food("salad_mix","샐러드용 채소","カットサラダ","vegetable",17,1.1,3.7,0.2,"chilled"),
food("shiso","시소","大葉","vegetable",32,3.9,7.5,0.1,"vegetable"),
food("radish","래디시","ラディッシュ","vegetable",13,0.8,3.1,0.1,"vegetable"),
food("turnip","순무","かぶ","vegetable",18,0.7,4.6,0.1,"vegetable")
];

/* MUSHROOMS - 버섯 */

const MUSHROOMS = [
food("enoki","팽이버섯","えのき","mushroom",34,2.7,7.6,0.2,"vegetable"),
food("shimeji","만가닥버섯","ぶなしめじ","mushroom",26,2.7,4.8,0.6,"vegetable"),
food("shiitake","표고버섯","しいたけ","mushroom",25,3.1,6.4,0.3,"vegetable"),
food("king_oyster","새송이버섯","エリンギ","mushroom",31,2.8,7.4,0.4,"vegetable"),
food("maitake","잎새버섯","まいたけ","mushroom",22,2,4.4,0.5,"vegetable"),
food("button_mushroom","양송이버섯","マッシュルーム","mushroom",15,2.9,2.1,0.3,"vegetable"),
food("nameko","나메코버섯","なめこ","mushroom",21,1.8,5.4,0.2,"vegetable"),
food("dried_shiitake","건표고버섯","干ししいたけ","mushroom",258,21.2,62.5,2.8,"room",{state:"dry"})
];

/* POTATOES - 감자 및 고구마 */

const POTATOES = [
food("potato","감자","じゃがいも","potato",59,1.8,17.3,0.1,"room"),
food("boiled_potato","삶은 감자","ゆでじゃがいも","potato",71,1.7,18,0.1,"cooked",{state:"cooked"}),
food("sweet_potato","고구마","さつまいも","potato",126,1.2,31.9,0.2,"room"),
food("roasted_sweet_potato","군고구마","焼きいも","potato",151,1.4,39,0.2,"cooked",{state:"cooked"}),
food("taro","토란","里芋","potato",53,1.5,13.1,0.1,"room"),
food("nagaimo","마","長芋","potato",64,2.2,13.9,0.3,"vegetable"),
food("konjac","곤약","こんにゃく","potato",5,0.1,2.3,0,"chilled")
];

/* FRUITS - 과일 */

const FRUITS = [
food("banana","바나나","バナナ","fruit",93,1.1,22.5,0.2,"room",{servingGrams:100}),
food("apple","사과","りんご","fruit",56,0.2,16.2,0.3,"vegetable"),
food("orange","오렌지","オレンジ","fruit",48,1,11.8,0.2,"vegetable"),
food("mandarin","귤","みかん","fruit",49,0.7,12,0.1,"vegetable"),
food("kiwi","키위","キウイ","fruit",51,1,13.4,0.2,"vegetable"),
food("gold_kiwi","골드키위","ゴールドキウイ","fruit",63,1.1,14.9,0.2,"vegetable"),
food("strawberry","딸기","いちご","fruit",31,0.9,8.5,0.1,"vegetable"),
food("blueberry","블루베리","ブルーベリー","fruit",48,0.5,12.9,0.1,"vegetable"),
food("frozen_blueberry","냉동 블루베리","冷凍ブルーベリー","fruit",50,0.6,13,0.3,"frozen"),
food("frozen_mixed_berries","냉동 혼합 베리","冷凍ミックスベリー","fruit",45,0.8,11,0.3,"frozen"),
food("grape","포도","ぶどう","fruit",58,0.4,15.7,0.1,"vegetable"),
food("pineapple","파인애플","パイナップル","fruit",54,0.6,13.7,0.1,"vegetable"),
food("mango","망고","マンゴー","fruit",68,0.6,16.9,0.1,"vegetable"),
food("peach","복숭아","桃","fruit",38,0.6,10.2,0.1,"vegetable"),
food("pear","배","梨","fruit",38,0.3,11.3,0.1,"vegetable"),
food("grapefruit","자몽","グレープフルーツ","fruit",40,0.9,9.6,0.1,"vegetable"),
food("watermelon","수박","すいか","fruit",41,0.6,9.5,0.1,"vegetable"),
food("melon","멜론","メロン","fruit",40,1,10.4,0.1,"vegetable"),
food("avocado","아보카도","アボカド","fruit",176,2.1,7.9,17.5,"vegetable"),
food("lemon","레몬","レモン","fruit",43,0.9,12.5,0.7,"vegetable")
];

/* SEAWEEDS - 해조류 */

const SEAWEEDS = [
food("wakame_dry","건미역","乾燥わかめ","seaweed",164,17.3,42.1,4.5,"room",{state:"dry"}),
food("wakame_rehydrated","불린 미역","戻しわかめ","seaweed",16,1.9,3.2,0.2,"chilled",{state:"rehydrated"}),
food("nori","김","焼きのり","seaweed",297,41.4,44.3,3.7,"room",{state:"dry",servingGrams:3}),
food("kombu","다시마","昆布","seaweed",170,8,61,1.5,"room",{state:"dry"}),
food("hijiki_cooked","불린 톳","ひじき水戻し","seaweed",12,0.7,3.4,0.1,"chilled",{state:"rehydrated"}),
food("mozuku","모즈쿠","もずく","seaweed",4,0.2,2,0.1,"chilled"),
food("mekabu","메카부","めかぶ","seaweed",14,0.9,3.4,0.6,"chilled")
];

/* NUTS - 견과류 */

const NUTS = [
food("almond","아몬드","アーモンド","nut",608,20.3,20.7,54.1,"room",{servingGrams:15,allergens:["almond","tree_nut"]}),
food("walnut","호두","くるみ","nut",713,14.6,11.7,68.8,"room",{allergens:["walnut","tree_nut"]}),
food("cashew","캐슈넛","カシューナッツ","nut",591,19.8,26.7,47.6,"room",{allergens:["cashew","tree_nut"]}),
food("peanut","땅콩","落花生","nut",572,25,19,47,"room",{allergens:["peanut"]}),
food("mixed_nuts","혼합 견과류","ミックスナッツ","nut",630,18,18,56,"room",{servingGrams:20,allergens:["tree_nut"]}),
food("sesame_seed","참깨","ごま","nut",605,20.3,18.5,54.2,"room",{allergens:["sesame"]}),
food("chia_seed","치아씨드","チアシード","nut",486,16.5,42.1,30.7,"room"),
food("peanut_butter","땅콩버터","ピーナッツバター","nut",590,25,20,50,"room",{allergens:["peanut"]})
];

/* OILS - 조리용 기름 */

const OILS = [
food("olive_oil","올리브오일","オリーブオイル","oil",894,0,0,100,"sauce",{servingGrams:5}),
food("sesame_oil","참기름","ごま油","oil",890,0,0,100,"sauce",{servingGrams:5,allergens:["sesame"]}),
food("canola_oil","카놀라유","キャノーラ油","oil",887,0,0,100,"sauce",{servingGrams:5}),
food("rice_oil","쌀겨유","米油","oil",886,0,0,100,"sauce"),
food("vegetable_oil","식용유","サラダ油","oil",890,0,0,100,"sauce"),
food("butter","버터","バター","oil",700,0.6,0.2,81,"chilled",{allergens:["milk"]})
];

/* SEASONINGS - 양념 및 소스 */

const SEASONINGS = [
food("soy_sauce","간장","しょうゆ","seasoning",76,7.7,7.9,0,"sauce",{allergens:["soy","wheat"]}),
food("low_salt_soy_sauce","저염 간장","減塩しょうゆ","seasoning",70,7,8,0,"sauce",{allergens:["soy","wheat"]}),
food("miso","미소 된장","味噌","seasoning",182,12.5,21.9,6,"sauce",{allergens:["soy"]}),
food("doenjang","한국 된장","韓国味噌","seasoning",190,13,22,6,"sauce",{allergens:["soy"]}),
food("gochujang","고추장","コチュジャン","seasoning",230,5,46,3,"sauce",{allergens:["soy"]}),
food("ssamjang","쌈장","サムジャン","seasoning",190,8,30,5,"sauce",{allergens:["soy"]}),
food("chili_powder","고춧가루","粉唐辛子","seasoning",280,13,55,10,"room",{state:"dry"}),
food("salt","소금","塩","seasoning",0,0,0,0,"room"),
food("pepper","후추","こしょう","seasoning",251,10,64,3.3,"room"),
food("sugar","설탕","砂糖","seasoning",391,0,100,0,"room"),
food("honey","꿀","はちみつ","seasoning",329,0.3,81.9,0,"room"),
food("vinegar","식초","酢","seasoning",25,0.1,2.4,0,"sauce"),
food("rice_vinegar","쌀식초","米酢","seasoning",46,0.2,7.4,0,"sauce"),
food("mirin","미림","みりん","seasoning",241,0.3,43.2,0,"sauce"),
food("cooking_sake","요리술","料理酒","seasoning",105,0.5,3.5,0,"sauce"),
food("ponzu","폰즈 소스","ポン酢","seasoning",60,3.4,10.5,0,"sauce",{allergens:["soy","wheat"]}),
food("mentsuyu","멘쓰유","めんつゆ","seasoning",100,4,20,0,"sauce",{allergens:["soy","wheat","fish"]}),
food("white_dashi","시로다시","白だし","seasoning",40,2,8,0,"sauce",{allergens:["soy","wheat","fish"]}),
food("dashi_powder","다시 분말","だしの素","seasoning",230,20,35,0.5,"room",{allergens:["fish"]}),
food("chicken_stock","닭 육수 분말","鶏ガラスープの素","seasoning",220,12,37,3,"room"),
food("consomme","콘소메","コンソメ","seasoning",230,8,42,3,"room"),
food("oyster_sauce","굴소스","オイスターソース","seasoning",110,4,23,0.5,"sauce",{allergens:["mollusc","soy","wheat"]}),
food("ketchup","케첩","ケチャップ","seasoning",104,1.6,27.6,0.2,"sauce"),
food("mayonnaise","마요네즈","マヨネーズ","seasoning",668,1.5,3.6,76,"sauce",{allergens:["egg"]}),
food("light_mayonnaise","저칼로리 마요네즈","カロリーハーフマヨネーズ","seasoning",320,2,8,32,"sauce",{allergens:["egg"]}),
food("non_oil_dressing","논오일 드레싱","ノンオイルドレッシング","seasoning",70,2,15,0.5,"sauce"),
food("sesame_dressing","참깨 드레싱","ごまドレッシング","seasoning",400,3,15,37,"sauce",{allergens:["sesame","soy","egg"]}),
food("curry_powder","카레가루","カレー粉","seasoning",338,13,64,12,"room"),
food("curry_roux","고형 카레","カレールー","seasoning",480,6,45,32,"room",{allergens:["wheat"]}),
food("mustard","머스터드","マスタード","seasoning",66,4.4,5.8,4,"sauce"),
food("wasabi","와사비","わさび","seasoning",260,3,45,9,"sauce"),
food("lemon_juice","레몬즙","レモン果汁","seasoning",26,0.4,8.6,0.2,"sauce"),
food("tomato_can","토마토 통조림","トマト缶","vegetable",21,1,4.4,0.2,"room",{state:"processed"}),
food("tomato_paste","토마토 페이스트","トマトペースト","seasoning",94,4.2,20,0.2,"sauce"),
food("kimchi","김치","キムチ","prepared",27,2.3,5.4,0.1,"chilled",{state:"processed",allergens:["fish","shrimp"]}),
food("takuan","단무지","たくあん","prepared",40,1,9,0.2,"chilled",{state:"processed"})
];

/* PREPARED - 간편식 */

const PREPARED = [
food("salad_chicken","샐러드 치킨","サラダチキン","prepared",110,23,1,1.5,"chilled",{state:"cooked",servingGrams:110}),
food("rice_pack","즉석밥","パックごはん","prepared",156,2.5,37.1,0.3,"room",{state:"cooked",servingGrams:150}),
food("onigiri_salmon","연어 주먹밥","鮭おにぎり","prepared",175,4.5,35,2,"chilled",{state:"cooked",servingGrams:110,allergens:["fish"]}),
food("onigiri_tuna","참치마요 주먹밥","ツナマヨおにぎり","prepared",195,4.5,33,5.8,"chilled",{state:"cooked",allergens:["fish","egg"]}),
food("onigiri_plain","소금 주먹밥","塩おにぎり","prepared",160,2.6,37,0.4,"chilled",{state:"cooked"}),
food("instant_miso_soup","즉석 미소시루","即席味噌汁","prepared",25,1.8,2.5,0.8,"cooked",{state:"cooked",allergens:["soy","fish"]}),
food("protein_bar","프로틴바","プロテインバー","snack",420,30,35,18,"room",{state:"processed",servingGrams:40}),
food("fish_sausage","생선 소시지","魚肉ソーセージ","prepared",158,11.5,12.7,7.2,"room",{state:"processed",allergens:["fish"]}),
food("frozen_gyoza","냉동 만두","冷凍餃子","prepared",200,8,23,9,"frozen",{allergens:["wheat","soy","sesame"]}),
food("shumai","슈마이","シュウマイ","prepared",190,9,18,9,"frozen",{allergens:["wheat","soy"]}),
food("karaage","가라아게","唐揚げ","prepared",290,20,13,18,"cooked",{state:"cooked",allergens:["wheat","soy"]}),
food("tonkatsu","돈가스","とんかつ","prepared",350,20,18,23,"cooked",{state:"cooked",allergens:["wheat","egg"]}),
food("croquette","고로케","コロッケ","prepared",230,5,29,11,"cooked",{state:"cooked",allergens:["wheat","egg"]}),
food("yakitori","닭꼬치","焼き鳥","prepared",190,20,5,10,"cooked",{state:"cooked"}),
food("hamburg","함박스테이크","ハンバーグ","prepared",220,14,9,15,"cooked",{state:"cooked",allergens:["wheat","egg"]}),
food("oden_daikon","오뎅 무","おでん大根","prepared",20,0.8,4,0.1,"cooked",{state:"cooked"}),
food("potato_salad","감자 샐러드","ポテトサラダ","prepared",170,3,18,10,"chilled",{state:"cooked",allergens:["egg"]}),
food("macaroni_salad","마카로니 샐러드","マカロニサラダ","prepared",190,4,20,10,"chilled",{state:"cooked",allergens:["wheat","egg"]})
];

/* DRINKS AND SNACKS - 음료 및 간식 */

const DRINKS = [
food("water","물","水","drink",0,0,0,0,"room"),
food("sparkling_water","무가당 탄산수","無糖炭酸水","drink",0,0,0,0,"room"),
food("green_tea","녹차","緑茶","drink",0,0,0,0,"room"),
food("black_coffee","블랙커피","ブラックコーヒー","drink",4,0.2,0.7,0,"room"),
food("barley_tea","보리차","麦茶","drink",1,0,0.3,0,"room"),
food("oolong_tea","우롱차","ウーロン茶","drink",0,0,0,0,"room"),
food("orange_juice","오렌지주스","オレンジジュース","drink",45,0.7,10.7,0.2,"chilled"),
food("apple_juice","사과주스","りんごジュース","drink",46,0.1,11.3,0.1,"chilled"),
food("tomato_juice","토마토주스","トマトジュース","drink",18,0.8,4,0.1,"chilled"),
food("protein_drink","프로틴 음료","プロテインドリンク","drink",45,7,3.5,0.3,"chilled",{allergens:["milk"]}),
food("sports_drink","스포츠 음료","スポーツドリンク","drink",25,0,6.2,0,"room"),
food("dark_chocolate","다크 초콜릿","高カカオチョコレート","snack",580,8,46,42,"room",{servingGrams:10}),
food("rice_cracker","쌀과자","せんべい","snack",380,7,84,1,"room"),
food("dried_sweet_potato","말린 고구마","干し芋","snack",277,3.1,71.9,0.6,"room",{state:"processed"}),
food("dried_raisins","건포도","レーズン","snack",324,2.7,80.3,0.2,"room",{state:"dry"}),
food("popcorn_plain","팝콘","ポップコーン","snack",390,12,78,4.5,"room",{state:"processed"}),
food("konjac_jelly","곤약젤리","こんにゃくゼリー","snack",70,0,18,0,"room",{state:"processed"})
];

/* FULL FOOD DATABASE */

const FOODS = [
  ...MEAT,
  ...FISH,
  ...EGGS,
  ...SOY,
  ...DAIRY,
  ...GRAINS,
  ...NOODLES,
  ...BREAD,
  ...VEGETABLES,
  ...MUSHROOMS,
  ...POTATOES,
  ...FRUITS,
  ...SEAWEEDS,
  ...NUTS,
  ...OILS,
  ...SEASONINGS,
  ...PREPARED,
  ...DRINKS
];

const BY_ID = Object.fromEntries(
  FOODS.map(item => [item.id,item])
);

const NUTRIENT_KEYS = [
  "kcal",
  "protein",
  "carbs",
  "fat",
  "fiber"
];

/* END PART 2/3 */
/* FOOD DATABASE - PART 3/3 */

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

function validNumber(value){
  return typeof value==="number" &&
    Number.isFinite(value) && value>=0;
}

function validGrams(value){
  return value!==null &&
    value!==undefined &&
    value!=="" &&
    typeof value!=="boolean" &&
    Number.isFinite(Number(value)) &&
    Number(value)>=0 &&
    Number(value)<=100000;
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

/* FOOD VALIDATION */

function validateFood(item){
  const errors=[];
  if(!item || typeof item!=="object"){
    return ["잘못된 식재료 데이터"];
  }

  if(typeof item.id!=="string" ||
     !/^[a-zA-Z0-9_-]+$/.test(item.id) ||
     ["__proto__","constructor","prototype"].includes(item.id)){
    errors.push("잘못된 식재료 ID");
  }

  if(typeof item.name?.ko!=="string" ||
     !item.name.ko.trim()){
    errors.push("식재료명 누락");
  }

  if(!own(CATEGORIES,item.category)){
    errors.push("식재료 분류 오류");
  }

  if(!own(STORAGE,item.storage)){
    errors.push("보관 방식 오류");
  }

  for(const key of ["kcal","protein","carbs","fat"]){
    if(!validNumber(item.nutrition?.[key])){
      errors.push("영양값 오류: "+key);
    }else if(item.nutrition[key]>(key==="kcal"?1000:100)){
      errors.push("영양값 범위 오류: "+key);
    }
  }

  if(item.nutritionBasis!==100){
    errors.push("100g 기준 데이터 필요");
  }

  if(item.nutrition?.fiber!=null &&
     !validNumber(item.nutrition.fiber)){
    errors.push("식이섬유 값 오류");
  }

  return errors;
}

/* FOOD LOOKUP */

function getFood(id,customFoods={}){
  if(own(customFoods,id)){
    const custom=customFoods[id];
    return validateFood(custom).length===0
      ? clone(custom):null;
  }
  return own(BY_ID,id)?clone(BY_ID[id]):null;
}

function getAll(customFoods={}){
  const items=new Map(
    FOODS.map(item=>[item.id,item])
  );
  for(const item of Object.values(customFoods)){
    if(validateFood(item).length===0){
      items.set(item.id,item);
    }
  }
  return clone(Array.from(items.values()));
}

function getByCategory(category,customFoods={}){
  return getAll(customFoods).filter(
    item=>item.category===category
  );
}

function search(query="",customFoods={}){
  const word=normalizeText(query);
  return getAll(customFoods).filter(item=>
    [
      item.id,
      item.name.ko,
      item.name.ja,
      CATEGORIES[item.category],
      ...(item.aliases||[])
    ].some(value=>
      normalizeText(value).includes(word)
    )
  );
}

/* NUTRITION CALCULATION */

function emptyNutrition(){
  return {
    kcal:0,protein:0,carbs:0,fat:0,fiber:0,
    estimated:false,complete:true,missing:[]
  };
}

function calculateNutrition(foodId,grams,customFoods={}){
  const item=getFood(foodId,customFoods);
  if(!item || !validGrams(grams)) return null;

  const amount=Number(grams);
  const ratio=amount/100;

  const result={
    foodId,
    grams:amount,
    estimated:item.estimated!==false,
    complete:true
  };

  for(const key of NUTRIENT_KEYS){
    const value=item.nutrition[key];
    result[key]=validNumber(value)
      ? value*ratio:null;
  }
  return result;
}

function calculateFromLabel(label,grams){
  if(!label || !validGrams(grams) ||
     !validGrams(label.basisGrams) ||
     Number(label.basisGrams)<=0){
    return null;
  }

  const ratio=Number(grams)/Number(label.basisGrams);
  const result={
    grams:Number(grams),
    estimated:false,
    complete:true
  };

  for(const key of ["kcal","protein","carbs","fat"]){
    if(label[key]==null || label[key]==="" ||
       !Number.isFinite(Number(label[key])) ||
       Number(label[key])<0){
      return null;
    }
    result[key]=Number(label[key])*ratio;
  }

  result.fiber=validNumber(label.fiber)
    ? label.fiber*ratio:null;

  return result;
}

function calculateTotal(ingredients=[],customFoods={}){
  if(!Array.isArray(ingredients)) return null;

  const total=emptyNutrition();

  for(const ingredient of ingredients){
    const result=ingredient.labelNutrition
      ? calculateFromLabel(
          ingredient.labelNutrition,ingredient.grams
        )
      : calculateNutrition(
          ingredient.foodId,ingredient.grams,customFoods
        );

    if(!result){
      total.complete=false;
      total.missing.push(
        ingredient.foodId||"unknown"
      );
      continue;
    }

    if(result.estimated) total.estimated=true;

    for(const key of NUTRIENT_KEYS){
      total[key]=total[key]===null || result[key]===null
        ? null:total[key]+result[key];
    }
  }

  if(!total.complete){
    for(const key of NUTRIENT_KEYS){
      total[key]=null;
    }
    return total;
  }

  for(const key of NUTRIENT_KEYS){
    if(total[key]!==null){
      total[key]=round(total[key]);
    }
  }
  return total;
}

function calculateServing(foodId,servings=1,customFoods={}){
  const item=getFood(foodId,customFoods);
  if(!item || !item.servingGrams ||
     !validGrams(servings)) return null;

  return calculateNutrition(
    foodId,item.servingGrams*Number(servings),customFoods
  );
}

function scaleIngredients(ingredients,multiplier){
  const ratio=Number(multiplier);

  if(!Number.isFinite(ratio)||ratio<=0||ratio>100){
    throw new Error("식사 분량을 확인해주세요.");
  }

  return ingredients.map(item=>{
    if(!validGrams(item.grams)){
      throw new Error("식재료 중량 오류");
    }
    return {
      ...clone(item),
      grams:round(Number(item.grams)*ratio)
    };
  });
}

/* CUSTOM FOOD */

function createCustomFood(data){
  if(!data || !data.name?.ko){
    throw new Error("식재료명을 입력해주세요.");
  }

  const basis=Number(data.basisGrams??100);

  if(!Number.isFinite(basis)||basis<=0){
    throw new Error("영양성분 기준량 오류");
  }

  const nutrition={};

  for(const key of ["kcal","protein","carbs","fat"]){
    const value=data.nutrition?.[key];

    if(value==null||value===""||
       !Number.isFinite(Number(value))||
       Number(value)<0){
      throw new Error("영양성분 입력 오류: "+key);
    }

    nutrition[key]=round(Number(value)*100/basis,4);
  }

  const fiber=data.nutrition?.fiber;

  nutrition.fiber=fiber==null||fiber===""
    ? null:round(Number(fiber)*100/basis,4);

  const id=data.id||"custom_"+DB.uid();

  const item={
    id,
    name:{
      ko:String(data.name.ko),
      ja:String(data.name.ja||"")
    },
    category:data.category||"prepared",
    state:data.state||"processed",
    nutrition,
    nutritionBasis:100,
    unit:"g",
    estimated:data.estimated!==false,
    source:data.estimated===false
      ?"product_label":"user_estimate",
    storage:data.storage||"chilled",
    purchaseUnit:"g",
    purchaseSize:data.purchaseSize??null,
    servingGrams:data.servingGrams??null,
    allergens:Array.isArray(data.allergens)
      ?data.allergens:[],
    tags:[],
    aliases:[],
    inventoryId:data.inventoryId||id
  };

  const errors=validateFood(item);

  if(errors.length){
    throw new Error(errors.join("\n"));
  }

  return item;
}

async function saveCustomFood(data){
  const item=createCustomFood(data);
  await DB.put("customFoods",item.id,item);
  return item;
}

/* ALLERGY AND FOOD EXCLUSION */

const ALLERGEN_ALIASES={
  egg:["egg","달걀","계란","卵"],
  milk:["milk","우유","유제품","乳"],
  wheat:["wheat","밀","小麦"],
  soy:["soy","대두","콩","大豆"],
  fish:["fish","생선","魚"],
  shrimp:["shrimp","새우","えび"],
  crustacean:["crustacean","갑각류","甲殻類"],
  mollusc:["mollusc","조개류","貝類"],
  buckwheat:["buckwheat","메밀","そば"],
  peanut:["peanut","땅콩","落花生"],
  tree_nut:["tree_nut","견과류","ナッツ"],
  walnut:["walnut","호두","くるみ"],
  almond:["almond","아몬드","アーモンド"],
  cashew:["cashew","캐슈넛","カシューナッツ"],
  sesame:["sesame","참깨","ごま"],
  rye:["rye","호밀","ライ麦"]
};

function isAllowed(item,options={}){
  if(!item) return false;

  const names=[
    item.id,item.name.ko,item.name.ja,
    ...(item.aliases||[])
  ].map(normalizeText);

  const excluded=Array.isArray(options.excludedFoods)
    ?options.excludedFoods:[];

  if(excluded.some(value=>{
    const key=normalizeText(value);
    return key && names.some(name=>name.includes(key));
  })) return false;

  const allergies=Array.isArray(options.allergies)
    ?options.allergies:[];

  const keys=new Set();

  for(const allergy of allergies){
    const word=normalizeText(allergy);
    if(!word) continue;

    if(names.some(name=>name.includes(word))){
      return false;
    }

    let recognized=false;

    for(const [key,aliases] of Object.entries(ALLERGEN_ALIASES)){
      if(aliases.map(normalizeText).includes(word)){
        keys.add(key);
        recognized=true;
      }
    }

    if(!recognized) return false;
  }

  if(keys.has("tree_nut")){
    ["walnut","almond","cashew"].forEach(
      key=>keys.add(key)
    );
  }

  if(keys.has("walnut")||keys.has("almond")||
     keys.has("cashew")){
    keys.add("tree_nut");
  }

  if(keys.has("crustacean")) keys.add("shrimp");

  if((item.allergens||[]).some(key=>keys.has(key))){
    return false;
  }

  if(keys.size>0 && (
    ["prepared","seasoning","snack"].includes(item.category)||
    ["processed","cooked"].includes(item.state)||
    item.id==="mixed_nuts"||
    item.id==="whey_protein"
  )){
    return false;
  }

  return true;
}

function getAllowedFoods(options={},customFoods={}){
  return getAll(customFoods).filter(
    item=>isAllowed(item,options)
  );
}

/* SUBSTITUTE RECOMMENDATION */

function getSubstitutes(foodId,options={},customFoods={}){
  const original=getFood(foodId,customFoods);
  if(!original) return [];

  const related={
    meat:["meat","fish","seafood","soy","egg"],
    fish:["fish","seafood","meat"],
    seafood:["seafood","fish","meat"],
    soy:["soy","egg"],
    grain:["grain","potato","noodle","bread"],
    noodle:["noodle","grain"],
    bread:["bread","grain"],
    potato:["potato","grain"],
    vegetable:["vegetable","mushroom"],
    mushroom:["mushroom","vegetable"],
    dairy:["dairy"],
    fruit:["fruit"]
  };

  const categories=related[original.category]||
    [original.category];

  return getAllowedFoods(options,customFoods)
    .filter(item=>
      item.id!==original.id &&
      categories.includes(item.category) &&
      item.state===original.state
    )
    .map(item=>{
      const a=original.nutrition;
      const b=item.nutrition;

      return {
        ...item,
        similarityScore:
          Math.abs(a.kcal-b.kcal)/100+
          Math.abs(a.protein-b.protein)/10+
          Math.abs(a.carbs-b.carbs)/20+
          Math.abs(a.fat-b.fat)/10+
          (item.category===original.category?0:1)
      };
    })
    .sort((a,b)=>a.similarityScore-b.similarityScore)
    .slice(0,10);
}

/* RAW AND COOKED WEIGHT CONVERSION */

const COOKING_YIELDS={
  rice:{foodId:"white_rice_raw",yield:2.2},
  brown_rice:{foodId:"brown_rice_raw",yield:2.2},
  chicken_breast_cooked:{
    foodId:"chicken_breast",yield:0.75
  },
  grilled_salmon:{foodId:"salmon",yield:0.8},
  boiled_egg:{foodId:"egg",yield:1},
  pasta_cooked:{foodId:"pasta_dry",yield:2.3},
  soba_cooked:{foodId:"soba_dry",yield:2.5},
  quinoa_cooked:{foodId:"quinoa_raw",yield:3},
  boiled_potato:{foodId:"potato",yield:0.9},
  roasted_sweet_potato:{
    foodId:"sweet_potato",yield:0.85
  },
  wakame_rehydrated:{
    foodId:"wakame_dry",yield:10
  }
};

function toInventoryAmount(foodId,grams,customFoods={}){
  const item=getFood(foodId,customFoods);
  if(!item||!validGrams(grams)) return null;

  const conversion=COOKING_YIELDS[foodId];

  if(conversion){
    return {
      foodId:conversion.foodId,
      grams:round(Number(grams)/conversion.yield,2),
      estimated:true
    };
  }

  return {
    foodId:item.id,
    grams:Number(grams),
    estimated:false
  };
}

function aggregateIngredients(ingredients=[]){
  const totals=new Map();

  for(const item of ingredients){
    if(!item.foodId||!validGrams(item.grams)||
       Number(item.grams)<=0) continue;

    totals.set(
      item.foodId,
      (totals.get(item.foodId)||0)+Number(item.grams)
    );
  }

  return Array.from(totals.entries()).map(
    ([foodId,grams])=>({
      foodId,grams:round(grams,2)
    })
  );
}

function toInventoryIngredients(ingredients=[],customFoods={}){
  const converted=[];
  const missing=[];
  let estimated=false;

  for(const item of ingredients){
    const result=toInventoryAmount(
      item.foodId,item.grams,customFoods
    );

    if(!result){
      missing.push(item.foodId||"unknown");
      continue;
    }

    converted.push(result);
    if(result.estimated) estimated=true;
  }

  return {
    ingredients:aggregateIngredients(converted),
    estimated,
    complete:missing.length===0,
    unknownItems:missing
  };
}

/* STORAGE AND EXPIRY */

function getStorageInfo(foodId,customFoods={}){
  const item=getFood(foodId,customFoods);
  return item?clone(STORAGE[item.storage]):null;
}

function getExpiryStatus(expiryDate,currentDate=DB.today()){
  if(!expiryDate){
    return {
      status:"unknown",
      label:"기한 미등록",
      daysRemaining:null
    };
  }

  let days;

  try{
    days=DB.daysBetween(currentDate,expiryDate);
  }catch(error){
    return {
      status:"unknown",
      label:"기한 확인 필요",
      daysRemaining:null
    };
  }

  if(days<0){
    return {
      status:"expired",
      label:"기한 경과 · 사용 제외",
      daysRemaining:days
    };
  }

  if(days===0){
    return {
      status:"today",
      label:"오늘까지 · 상태 확인",
      daysRemaining:0
    };
  }

  return {
    status:days<=2?"soon":"normal",
    label:days+"일 남음",
    daysRemaining:days
  };
}

function sortInventoryByExpiry(inventory=[]){
  return clone(
    Array.isArray(inventory)
      ?inventory:Object.values(inventory)
  ).sort((a,b)=>
    (a.expiryDate||"9999-12-31").localeCompare(
      b.expiryDate||"9999-12-31"
    )
  );
}

function getUsableInventory(inventory={},date=DB.today()){
  return sortInventoryByExpiry(inventory).filter(item=>{
    if(item.usable===false||item.unsafe===true||
       item.discarded===true||
       !validGrams(item.grams)||
       Number(item.grams)<=0) return false;

    const status=getExpiryStatus(item.expiryDate,date);

    if(status.status==="unknown"){
      return item.safetyConfirmed===true &&
        !item.expiryDate;
    }

    return status.status!=="expired";
  });
}

function getInventoryTotals(inventory={},date=DB.today()){
  const totals=Object.create(null);

  for(const item of getUsableInventory(inventory,date)){
    totals[item.foodId]=round(
      (totals[item.foodId]||0)+Number(item.grams),2
    );
  }

  return totals;
}

/* SHOPPING CALCULATOR */

function calculateShoppingNeeds(
  ingredients=[],
  inventory=[],
  customFoods={},
  currentDate=DB.today()
){
  const available=getInventoryTotals(inventory,currentDate);
  const required=aggregateIngredients(ingredients);
  const result=[];

  for(const requirement of required){
    const item=getFood(requirement.foodId,customFoods);
    if(!item) continue;

    const stock=available[item.id]||0;
    const missing=Math.max(0,requirement.grams-stock);

    if(missing<=0) continue;

    const packageSize=validNumber(item.purchaseSize)&&
      item.purchaseSize>0
        ?item.purchaseSize:null;

    const packages=packageSize
      ?Math.ceil(missing/packageSize):null;

    result.push({
      foodId:item.id,
      name:clone(item.name),
      category:item.category,
      requiredGrams:requirement.grams,
      availableGrams:round(stock,2),
      missingGrams:round(missing,2),
      suggestedPurchaseGrams:packageSize
        ?packages*packageSize:round(missing,2),
      packageSize,
      packages,
      storage:getStorageInfo(item.id,customFoods),
      completed:false
    });
  }

  return result;
}

function calculateShopping(
  ingredients=[],
  inventory={},
  options={}
){
  const custom=options.customFoods||{};
  const date=options.date||DB.today();
  const totals=getInventoryTotals(inventory,date);

  const remaining=[];

  for(const item of aggregateIngredients(ingredients)){
    const stock=totals[item.foodId]||0;
    const used=Math.min(stock,item.grams);

    totals[item.foodId]=stock-used;

    if(item.grams>used){
      remaining.push({
        foodId:item.foodId,
        grams:item.grams-used
      });
    }
  }

  const converted=toInventoryIngredients(remaining,custom);

  const remainingStock=Object.entries(totals).map(
    ([foodId,grams])=>({
      foodId,grams,safetyConfirmed:true
    })
  );

  return {
    items:calculateShoppingNeeds(
      converted.ingredients,
      remainingStock,
      custom,
      date
    ),
    complete:converted.complete,
    estimated:converted.estimated,
    unknownItems:converted.unknownItems
  };
}

/* ADDITIONAL FOOD RECOMMENDATION */

const ESSENTIAL_FOODS=[
  "chicken_breast","chicken_tender",
  "pork_tenderloin","salmon","cod",
  "tuna_can_water","egg","tofu_firm",
  "natto","white_rice_raw","oatmeal",
  "frozen_broccoli","frozen_spinach",
  "cabbage","onion","carrot","shimeji",
  "banana","greek_yogurt","miso",
  "wakame_dry","olive_oil"
];

function recommendAdditionalFoods(inventory={},options={}){
  const custom=options.customFoods||{};
  const totals=getInventoryTotals(
    inventory,options.date||DB.today()
  );

  const shoppingIds=options.shoppingIds||[];

  return ESSENTIAL_FOODS
    .map(id=>getFood(id,custom))
    .filter(item=>
      item &&
      isAllowed(item,options) &&
      !shoppingIds.includes(item.id) &&
      (totals[item.id]||0)<(item.servingGrams||100)
    )
    .slice(0,Math.max(0,Math.min(20,options.limit??6)))
    .map(item=>({
      foodId:item.id,
      name:clone(item.name),
      category:item.category,
      suggestedPurchaseGrams:
        item.purchaseSize||item.servingGrams||100,
      reason:"다양한 식단에 활용 가능한 기본 식재료",
      optional:true
    }));
}

/* DATABASE STATISTICS */

function getStatistics(){
  const categories={};

  for(const key of Object.keys(CATEGORIES)){
    categories[key]=0;
  }

  for(const item of FOODS){
    categories[item.category]++;
  }

  return {
    total:FOODS.length,
    categories,
    estimated:FOODS.filter(item=>item.estimated).length
  };
}

function validate(){
  const errors=[];
  const ids=new Set();

  for(const item of FOODS){
    if(ids.has(item.id)){
      errors.push("Duplicate ID: "+item.id);
    }

    ids.add(item.id);

    for(const error of validateFood(item)){
      errors.push(item.id+": "+error);
    }
  }

  for(const [id,conversion] of Object.entries(COOKING_YIELDS)){
    if(!own(BY_ID,id)||
       !own(BY_ID,conversion.foodId)||
       conversion.yield<=0){
      errors.push("Cooking conversion error: "+id);
    }
  }

  return {
    valid:errors.length===0,
    foodCount:FOODS.length,
    errors,
    nutritionVerified:false
  };
}

/* PUBLIC API */

return deepFreeze({
  VERSION,
  REFERENCE,
  CATEGORIES,
  STORAGE,
  FOODS,
  BY_ID,
  NUTRIENT_KEYS,

  MEAT,FISH,EGGS,SOY,DAIRY,
  GRAINS,NOODLES,BREAD,
  VEGETABLES,MUSHROOMS,POTATOES,
  FRUITS,SEAWEEDS,NUTS,OILS,
  SEASONINGS,PREPARED,DRINKS,

  ALLERGEN_ALIASES,
  COOKING_YIELDS,
  ESSENTIAL_FOODS,

  getFood,
  getAll,
  getByCategory,
  search,

  emptyNutrition,
  calculateNutrition,
  calculateTotal,
  calculateServing,
  calculateFromLabel,
  scaleIngredients,

  calculate:calculateNutrition,
  sumNutrition:calculateTotal,

  createCustomFood,
  saveCustomFood,

  isAllowed,
  getAllowedFoods,
  getSubstitutes,

  toInventoryAmount,
  toInventoryIngredients,
  aggregateIngredients,

  getStorageInfo,
  getExpiryStatus,
  sortInventoryByExpiry,
  getUsableInventory,
  getInventoryTotals,

  calculateShoppingNeeds,
  calculateShopping,
  recommendAdditionalFoods,

  getStatistics,
  validate
});

})();

/* END PART 3/3 */
/* END OF FOOD-DATA.JS */


