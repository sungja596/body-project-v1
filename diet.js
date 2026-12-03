/* BODY PROJECT V1.0 - DIET V3 */
/* PART 1/4 */
"use strict";

window.DIET = (() => {

const VERSION=3;
const START_DATE="2026-12-01";
const END_DATE="2027-12-31";

const COLORS={
  accent:"#b7f536",
  calorie:"#b7f536",
  protein:"#60a5fa",
  carbs:"#fbbf24",
  fat:"#c084fc",
  warning:"#fbbf24",
  muted:"#9ca69c",
  card:"#202420",
  background:"#101210"
};

const MEAL_TYPES={
  breakfast:"아침 식사",
  lunch:"점심 식사",
  dinner:"저녁 식사",
  snack:"간식"
};

const TABS={
  daily:"오늘 식단",
  weekly:"주간 식단",
  inventory:"냉장고",
  shopping:"장보기"
};

const STORAGE_TYPES={
  refrigerated:"냉장",
  frozen:"냉동",
  room:"상온"
};

const WEEKDAYS=[
  "일","월","화","수","목","금","토"
];

const NUTRIENTS=[
  "kcal","protein","carbs","fat"
];

let adapter=null;
let selectedDate=null;
let selectedTab="daily";
let selectedMeal=null;
let currentState=null;
let currentPlan=null;
let currentTargets=null;
let expandedMeals=new Set();
let shoppingDays=3;
let shoppingStartDate=null;
let shoppingList=null;
let calendarMonth=null;
let inventoryFilter="all";
let inventorySearch="";
let foodSearch="";
let busy=false;
let renderToken=0;

/* COMMON UTILITIES */

function clone(value){
  return value===undefined
    ?undefined
    :JSON.parse(JSON.stringify(value));
}

function esc(value){
  return String(value??"").replace(
    /[&<>"']/g,
    c=>({
      "&":"&amp;",
      "<":"&lt;",
      ">":"&gt;",
      '"':"&quot;",
      "'":"&#39;"
    }[c])
  );
}

function num(value){
  if(value===null||
     value===undefined||
     value===""||
     typeof value==="boolean"){
    return null;
  }

  const n=Number(value);

  return Number.isFinite(n)?n:null;
}

function fmt(value,digits=1){
  const n=num(value);

  return n===null?"—":
    n.toLocaleString("ko-KR",{
      maximumFractionDigits:digits
    });
}

function round(value,digits=1){
  return SMART_COACH.round(value,digits);
}

function clamp(value,min,max){
  return Math.max(min,Math.min(max,value));
}

function values(data){
  return Array.isArray(data)
    ?data:Object.values(data||{});
}

function entries(data){
  if(Array.isArray(data)){
    return data.map((item,index)=>[
      item.id||String(index),item
    ]);
  }

  return Object.entries(data||{});
}

function today(){
  return SMART_COACH.today();
}

function validDate(date){
  return SMART_COACH.validDate(date);
}

function addDays(date,days){
  return SMART_COACH.addDays(date,days);
}

function daysBetween(start,end){
  return SMART_COACH.daysBetween(start,end);
}

function weekday(date){
  return new Date(
    date+"T00:00:00Z"
  ).getUTCDay();
}

function clampDate(date){
  if(!validDate(date)) date=today();

  if(date<START_DATE) return START_DATE;
  if(date>END_DATE) return END_DATE;

  return date;
}

function dateLabel(date){
  return date.replaceAll("-",".")+
    " ("+WEEKDAYS[weekday(date)]+")";
}

function uid(){
  if(window.DB&&typeof DB.uid==="function"){
    return DB.uid();
  }

  return globalThis.crypto?.randomUUID?.()||
    Date.now()+"_"+Math.random()
      .toString(36).slice(2);
}

function getRoot(){
  return document.getElementById("page-diet");
}

function canEdit(){
  return selectedDate<=today();
}

function emptyNutrition(){
  return {
    kcal:0,
    protein:0,
    carbs:0,
    fat:0
  };
}

/* SVG ICONS */

function icon(name,size=22){
  const paths={
    left:'<path d="m15 18-6-6 6-6"/>',
    right:'<path d="m9 18 6-6-6-6"/>',
    up:'<path d="m6 15 6-6 6 6"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    minus:'<path d="M5 12h14"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    food:'<path d="M4 3v6a4 4 0 0 0 8 0V3M8 3v18M20 3c-3 3-4 6-4 10h4M20 3v18"/>',
    flame:'<path d="M12 2c2 6 7 8 7 14a7 7 0 0 1-14 0c0-4 3-7 4-9 0 4 2 4 3 5 2-4 1-7 0-10Z"/>',
    fridge:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 10h14M8 5v3M8 13v4"/>',
    cart:'<path d="M2 3h3l3 12h11l3-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
    search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    warning:'<path d="M12 3 2 21h20L12 3ZM12 9v5M12 17h.01"/>',
    edit:'<path d="m15 4 5 5M4 20l5-1L21 7l-5-5L4 14Z"/>',
    trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>',
    copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
    refresh:'<path d="M3 12a9 9 0 1 1 3 7M3 5v7h7"/>',
    chart:'<path d="M3 3v18h18M7 15l5-5 4 3 5-7"/>',
    box:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M9 14h6"/>'
  };

  return `<svg width="${size}" height="${size}"
    viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round"
    aria-hidden="true">
    ${paths[name]||""}
  </svg>`;
}

/* APPLICATION CONNECTION */

function configure(options={}){
  adapter={...adapter,...options};
}

async function loadState(){
  if(adapter?.getState){
    return await adapter.getState();
  }

  if(window.DB&&
     typeof DB.getState==="function"){
    return await DB.getState();
  }

  throw new Error("데이터베이스 연결 필요");
}

async function dispatch(action,payload={}){
  if(!adapter?.dispatch){
    throw new Error("식단 저장 기능 연결 필요");
  }

  return adapter.dispatch(action,{
    date:selectedDate,
    ...payload
  });
}

function navigate(page,params={}){
  if(adapter?.navigate){
    return adapter.navigate(page,params);
  }

  document.dispatchEvent(
    new CustomEvent("bodyproject:navigate",{
      detail:{page,...params}
    })
  );
}

function notify(message){
  if(adapter?.toast){
    return adapter.toast(message);
  }

  const toast=document.getElementById("toast");

  if(!toast) return;

  toast.textContent=message;
  toast.hidden=false;

  clearTimeout(notify.timer);

  notify.timer=setTimeout(()=>{
    toast.hidden=true;
  },2500);
}

/* STATE ACCESS */

function getProfile(state=currentState||{}){
  return SMART_PLAN.normalizeProfile(
    state.profile||{}
  );
}

function getSchedule(state=currentState||{}){
  return SMART_PLAN.dateMap(
    state.schedule??state.plans??{}
  );
}

function getInventory(state=currentState||{}){
  return state.inventory??state.pantry??{};
}

function getCustomFoods(state=currentState||{}){
  return state.customFoods||{};
}

function getCustomRecipes(state=currentState||{}){
  return state.customRecipes||{};
}

function getWeight(state=currentState||{},date=today()){
  const records=SMART_COACH
    .normalizeWeightRecords(
      state.weights??state.weightRecords??{}
    )
    .filter(item=>item.date<=date);

  const profile=getProfile(state);

  return records.at(-1)?.weight??
    profile.currentWeight??
    profile.startWeight??null;
}

/* FOOD DATABASE ADAPTER */

function normalizeFoodName(item={}){
  if(typeof item.name==="string"){
    return {
      ko:item.name,
      ja:item.nameJa||item.ja||"",
      en:item.nameEn||item.en||""
    };
  }

  return {
    ko:item.name?.ko||
      item.nameKo||item.ko||item.id||"",
    ja:item.name?.ja||
      item.nameJa||item.ja||"",
    en:item.name?.en||
      item.nameEn||item.en||""
  };
}

function getFoodCatalog(state=currentState||{}){
  const source=window.FOOD_DATA;

  let catalog=[];

  if(Array.isArray(source)){
    catalog=source;

  }else if(source){

    for(const key of [
      "FOODS","foods","ITEMS","items","BY_ID"
    ]){
      if(source[key]){
        catalog=values(source[key]);
        if(catalog.length) break;
      }
    }

    if(!catalog.length&&
       typeof source.getAll==="function"){
      catalog=values(source.getAll());
    }
  }

  const result=new Map();

  for(const item of [
    ...catalog,
    ...values(getCustomFoods(state))
  ]){
    if(!item||!item.id) continue;

    result.set(item.id,{
      ...clone(item),
      name:normalizeFoodName(item)
    });
  }

  return Array.from(result.values());
}

function getFood(id,state=currentState||{}){
  if(!id) return null;

  const custom=getCustomFoods(state);

  const customItem=values(custom).find(
    item=>item.id===id
  );

  if(customItem){
    return {
      ...clone(customItem),
      name:normalizeFoodName(customItem)
    };
  }

  return getFoodCatalog(state).find(
    item=>item.id===id
  )||null;
}

function searchFoods(query="",state=currentState||{}){
  const q=String(query).trim().toLowerCase();

  const catalog=getFoodCatalog(state);

  if(!q) return catalog.slice(0,40);

  return catalog.filter(item=>{

    const names=normalizeFoodName(item);

    const text=[
      item.id,
      names.ko,
      names.ja,
      names.en,
      item.category,
      ...(Array.isArray(item.aliases)
        ?item.aliases:[])
    ].join(" ").toLowerCase();

    return q.split(/\s+/).every(
      word=>text.includes(word)
    );
  }).slice(0,80);
}

/* RECIPE DATABASE ADAPTER */

function getRecipeCatalog(state=currentState||{}){
  const source=window.RECIPE_DATA;

  let catalog=[];

  if(Array.isArray(source)){
    catalog=source;

  }else if(source){

    for(const key of [
      "RECIPES","recipes","ITEMS","items","BY_ID"
    ]){
      if(source[key]){
        catalog=values(source[key]);

        if(catalog.length) break;
      }
    }

    if(!catalog.length&&
       typeof source.getAll==="function"){
      catalog=values(source.getAll());
    }
  }

  const result=new Map();

  for(const item of [
    ...catalog,
    ...values(getCustomRecipes(state))
  ]){
    if(!item||!item.id) continue;

    result.set(item.id,clone(item));
  }

  return Array.from(result.values());
}

function getRecipe(id,state=currentState||{}){
  return getRecipeCatalog(state).find(
    item=>item.id===id
  )||null;
}

function getMealName(meal={}){
  if(meal.freeMeal===true){
    return "자유 식사";
  }

  if(meal.externalMeal===true){
    return "외식 · 개인 일정 식사";
  }

  if(typeof meal.name==="string"){
    return meal.name;
  }

  const recipe=getRecipe(meal.recipeId);

  return meal.name?.ko||
    meal.nameKo||
    recipe?.name?.ko||
    (
      typeof recipe?.name==="string"
        ?recipe.name:null
    )||"추천 식단 미정";
}

/* INGREDIENT NORMALIZATION */

function normalizeIngredient(item={}){
  const id=item.foodId??item.id??null;

  const food=getFood(id);

  const grams=num(
    item.grams??item.weightGrams??item.amountGrams??
    (
      item.unit==="g"
        ?item.amount:null
    )
  );

  const names=food
    ?normalizeFoodName(food)
    :normalizeFoodName(item);

  return {
    ...clone(item),
    foodId:id,
    grams:grams!==null&&grams>=0
      ?grams:null,
    name:names,
    state:item.state??
      food?.state??null
  };
}

function getIngredients(meal={}){
  const source=meal.ingredients||
    getRecipe(meal.recipeId)?.ingredients||[];

  return values(source)
    .map(normalizeIngredient);
}

/* NUTRITION CALCULATION */

function getNutrition100(food){
  if(!food) return null;

  const source=
    food.nutritionPer100g??
    food.per100g??
    food.nutrition??food;

  const result={
    kcal:num(source.kcal??source.calories),
    protein:num(source.protein??source.proteinG),
    carbs:num(
      source.carbs??
      source.carbohydrates??
      source.carbsG
    ),
    fat:num(source.fat??source.fatG)
  };

  if(Object.values(result).some(
    value=>value===null||value<0
  )){
    return null;
  }

  return result;
}

function calculateIngredientNutrition(
  ingredient
){
  const item=normalizeIngredient(ingredient);

  if(item.grams===null){
    return null;
  }

  const food=getFood(item.foodId);

  const base=getNutrition100(food);

  if(!base) return null;

  const result={};

  for(const key of NUTRIENTS){
    result[key]=round(
      base[key]*item.grams/100,2
    );
  }

  return {
    ...result,
    complete:true,
    estimated:true
  };
}

function calculateIngredientsNutrition(
  ingredients=[]
){
  const totals=emptyNutrition();

  let unknown=0;
  let known=0;

  for(const item of ingredients){

    const nutrition=
      calculateIngredientNutrition(item);

    if(!nutrition){
      unknown++;
      continue;
    }

    known++;

    for(const key of NUTRIENTS){
      totals[key]+=nutrition[key];
    }
  }

  for(const key of NUTRIENTS){
    totals[key]=round(totals[key],1);
  }

  return {
    ...totals,
    complete:
      ingredients.length>0&&unknown===0,
    knownIngredients:known,
    unknownIngredients:unknown,
    estimated:true
  };
}

/* PERSONAL NUTRITION TARGETS */

function getNutritionTargets(
  date=selectedDate||today(),
  state=currentState||{},
  plan=currentPlan
){

  const saved=plan?.target;

  if(saved&&num(saved.kcal)>0){
    return {
      ...clone(saved),
      complete:true
    };
  }

  const profile=getProfile(state);

  const weight=getWeight(state,date);

  return SMART_COACH
    .calculateNutritionTargets(
      profile,weight
    );
}

/* MEAL RECORD LOOKUP */

function getMealRecord(mealType){
  return currentPlan?.meals?.[mealType]||null;
}

function getMeals(plan=currentPlan){
  const source=plan?.meals||{};

  if(Array.isArray(source)){
    return Object.fromEntries(
      source.filter(item=>item.mealType)
        .map(item=>[
          item.mealType,item
        ])
    );
  }

  return source;
}

/* PLANNED AND ACTUAL NUTRITION */

function normalizeNutrition(value){
  if(!value||value.complete===false){
    return null;
  }

  const result={};

  for(const key of NUTRIENTS){

    const n=num(value[key]);

    if(n===null||n<0){
      return null;
    }

    result[key]=n;
  }

  return {
    ...result,
    estimated:value.estimated!==false,
    complete:true
  };
}

function getPlannedNutrition(meal={}){
  if(meal.freeMeal||meal.externalMeal){
    return null;
  }

  const nutrition=normalizeNutrition(
    meal.nutrition
  );

  if(nutrition) return nutrition;

  const calculated=
    calculateIngredientsNutrition(
      getIngredients(meal)
    );

  return calculated.complete
    ?calculated:null;
}

function getActualNutrition(meal={}){
  return SMART_COACH
    .getActualMealNutrition(meal);
}

function summarizeNutrition(
  plan=currentPlan,
  type="actual"
){
  const meals=Object.entries(
    getMeals(plan)
  ).filter(([key,meal])=>
    meal&&meal.disabled!==true
  );

  const totals=emptyNutrition();

  let knownMeals=0;
  let unknownMeals=0;
  let completedMeals=0;
  let freeMeals=0;
  let estimated=false;

  for(const [key,meal] of meals){

    if(meal.freeMeal===true){
      freeMeals++;
    }

    if(meal.completed===true){
      completedMeals++;
    }

    if(type==="planned"&&
       meal.planned===false){
      continue;
    }

    const nutrition=type==="actual"
      ?getActualNutrition(meal)
      :getPlannedNutrition(meal);

    if(!nutrition){
      if(meal.planned!==false||
         meal.completed===true){
        unknownMeals++;
      }
      continue;
    }

    knownMeals++;

    for(const key of NUTRIENTS){
      totals[key]+=nutrition[key];
    }

    estimated||=nutrition.estimated===true;
  }

  for(const key of NUTRIENTS){
    totals[key]=knownMeals
      ?round(totals[key],1):null;
  }

  return {
    ...totals,
    type,
    knownMeals,
    unknownMeals,
    completedMeals,
    freeMeals,
    estimated,
    complete:
      knownMeals>0&&
      unknownMeals===0&&
      (
        type==="planned"||
        plan?.dayConfirmed===true
      )
  };
}

/* DAILY PLAN RESOLUTION */

async function resolvePlan(
  date,state
){
  const schedule=getSchedule(state);

  if(schedule[date]){
    return clone(schedule[date]);
  }

  if(date<today()){
    return null;
  }

  if(adapter?.ensurePlan){
    return await adapter.ensurePlan(date);
  }

  return await SMART_PLAN.getDailyPlan(date);
}

/* REUSABLE DISPLAY COMPONENTS */

function sectionTitle(title,subtitle=""){
  return `
    <div style="margin-bottom:14px">

      <strong style="font-size:16px">
        ${esc(title)}
      </strong>

      ${subtitle?`
        <div style="font-size:10px;
          color:#9ca69c;margin-top:4px">
          ${esc(subtitle)}
        </div>`:""}

    </div>`;
}

function emptyState(message){
  return `
    <div style="text-align:center;
      color:#9ca69c;padding:30px 10px;
      font-size:13px;line-height:1.7">

      <div style="color:#b7f536;
        margin-bottom:12px">
        ${icon("food",34)}
      </div>

      ${esc(message)}

    </div>`;
}

function primaryButton(
  label,action,extra=""
){
  return `
    <button type="button"
      data-diet-action="${action}"
      ${extra}
      style="display:flex;align-items:center;
      justify-content:center;width:100%;
      background:#b7f536;color:#101210;
      border:0;border-radius:10px;
      padding:13px;font-size:13px;
      font-weight:700">

      ${esc(label)}

    </button>`;
}

function secondaryButton(
  label,action,extra=""
){
  return `
    <button type="button"
      data-diet-action="${action}"
      ${extra}
      style="background:#151815;
      color:#b7f536;border:1px solid #353d35;
      border-radius:10px;padding:12px;
      font-size:12px;font-weight:600">

      ${esc(label)}

    </button>`;
}

/* PAGE HEADER */

function renderHeader(){
  return `
    <div style="margin-bottom:18px">

      <small style="font-size:10px;
        letter-spacing:1.5px;color:#b7f536">
        PERSONAL NUTRITION
      </small>

      <h2 style="font-size:25px;margin:6px 0">
        식단 관리
      </h2>

      <small style="font-size:12px;
        color:#9ca69c">
        개인 맞춤 식단 및 식재료 관리
      </small>

    </div>`;
}

/* DIET MENU TABS */

function renderTabs(){
  return `
    <div style="display:grid;
      grid-template-columns:repeat(4,minmax(0,1fr));
      gap:4px;background:#202420;
      border-radius:12px;padding:5px;
      margin-bottom:15px">

      ${Object.entries(TABS)
        .map(([key,label])=>`

          <button type="button"
            data-diet-action="tab"
            data-tab="${key}"
            aria-pressed="${selectedTab===key}"
            style="padding:12px 2px;
            border:0;border-radius:8px;
            font-size:12px;font-weight:700;
            background:${selectedTab===key
              ?"#b7f536":"transparent"};
            color:${selectedTab===key
              ?"#101210":"#aab2aa"}">

            ${label}

          </button>

        `).join("")}

    </div>`;
}

/* DATE HEADER */

function renderDateHeader(){
  return `
    <div style="display:flex;
      align-items:center;
      justify-content:space-between;
      gap:8px;margin-bottom:15px">

      <button type="button"
        class="icon-button"
        data-diet-action="previous-day"
        ${selectedDate<=START_DATE?"disabled":""}
        aria-label="이전 날짜">
        ${icon("left")}
      </button>

      <button type="button"
        data-diet-action="calendar"
        style="display:flex;align-items:center;
        gap:8px;background:transparent;
        color:inherit;border:0;
        font-size:15px;font-weight:700">

        ${esc(dateLabel(selectedDate))}

        ${icon("calendar",18)}

      </button>

      <button type="button"
        class="icon-button"
        data-diet-action="next-day"
        ${selectedDate>=END_DATE?"disabled":""}
        aria-label="다음 날짜">
        ${icon("right")}
      </button>

    </div>

    ${selectedDate!==today()?`
      <button type="button"
        data-diet-action="today"
        style="display:block;margin:0 auto 12px;
        border:0;background:transparent;
        color:#b7f536;font-size:12px">
        오늘로 이동
      </button>`:""}`;
}

/* NUTRIENT PROGRESS COMPONENT */

function renderNutrient(
  label,actual,target,planned,color,unit="g"
){
  const a=num(actual);
  const t=num(target);
  const p=num(planned);

  const percent=a!==null&&t!==null&&t>0
    ?clamp(a/t*100,0,100):0;

  return `
    <div style="background:#151815;
      border-radius:10px;padding:12px;
      min-width:0">

      <div style="color:${color};
        font-size:12px;font-weight:700">

        ${esc(label)}

      </div>

      <div style="font-size:20px;
        font-weight:800;margin-top:7px">

        ${fmt(a)}

        <small style="font-size:10px;
          color:#9ca69c">${unit}</small>

      </div>

      <div style="font-size:10px;
        color:#9ca69c;margin-top:5px">

        목표 ${fmt(t)}${unit}

      </div>

      <div style="height:6px;
        border-radius:6px;overflow:hidden;
        background:#353d35;margin-top:10px">

        <div style="height:100%;
          width:${percent}%;
          background:${color};
          border-radius:6px">
        </div>

      </div>

      <div style="font-size:10px;
        color:#9ca69c;margin-top:7px">

        추천 ${fmt(p)}${unit}

      </div>

    </div>`;
}

/* DAILY CALORIE RING */

function renderCalorieRing(
  actual,target
){
  const a=num(actual);
  const t=num(target);

  const ratio=a!==null&&t>0
    ?clamp(a/t,0,1):0;

  const circumference=2*Math.PI*66;

  const percent=a!==null&&t>0
    ?round(a/t*100,0):null;

  return `
    <div style="display:flex;
      justify-content:center;align-items:center;
      margin:16px 0">

      <div style="width:175px;height:175px;
        position:relative">

        <svg viewBox="0 0 160 160"
          width="175" height="175">

          <circle cx="80" cy="80" r="66"
            fill="none" stroke="#353d35"
            stroke-width="9"/>

          <circle cx="80" cy="80" r="66"
            fill="none" stroke="#b7f536"
            stroke-width="9"
            stroke-linecap="round"
            stroke-dasharray="${circumference}"
            stroke-dashoffset="${circumference*(1-ratio)}"
            transform="rotate(-90 80 80)"/>

        </svg>

        <div style="position:absolute;inset:0;
          display:flex;flex-direction:column;
          justify-content:center;
          align-items:center">

          <small style="color:#9ca69c;
            font-size:11px">
            기록된 섭취량
          </small>

          <strong style="font-size:30px;
            font-weight:800;
            color:#b7f536;margin-top:4px">
            ${fmt(a,0)}
          </strong>

          <small style="font-size:12px;
            color:#aab2aa">
            / ${fmt(t,0)} kcal
          </small>

          ${percent!==null?`
            <small style="font-size:11px;
              margin-top:7px;color:#9ca69c">
              목표 대비 ${percent}%
            </small>`:""}

        </div>

      </div>

    </div>`;
}

/* DAILY NUTRITION SUMMARY */

function renderNutritionSummary(){
  const target=currentTargets||{};

  const actual=summarizeNutrition(
    currentPlan,"actual"
  );

  const planned=summarizeNutrition(
    currentPlan,"planned"
  );

  return `
  <section class="card"
    style="margin-bottom:15px">

    <div style="display:flex;
      align-items:center;gap:8px">

      <span style="color:#b7f536">
        ${icon("flame",20)}
      </span>

      <div style="flex:1">

        <strong>오늘의 영양 관리</strong>

        <div style="font-size:10px;
          color:#9ca69c;margin-top:4px">
          DAILY NUTRITION
        </div>

      </div>

      <button type="button"
        data-diet-action="profile"
        style="background:transparent;
        border:0;color:#b7f536;
        font-size:11px">

        목표 설정 ›

      </button>

    </div>

    ${renderCalorieRing(
      actual.kcal,target.kcal
    )}

    <div style="display:grid;
      grid-template-columns:repeat(2,minmax(0,1fr));
      gap:8px;margin-bottom:12px">

      <div style="background:#151815;
        border-radius:10px;padding:12px">

        <small style="font-size:11px;
          color:#9ca69c">
          추천 식단 열량${planned.complete?"":" (부분)"}
        </small>

        <div style="font-weight:800;
          font-size:21px;margin-top:6px">
          ${fmt(planned.kcal,0)}
          <small style="font-size:10px">kcal</small>
        </div>

      </div>

      <div style="background:#151815;
        border-radius:10px;padding:12px">

        <small style="font-size:11px;
          color:#9ca69c">
          ${actual.complete
            ?"목표와 실제 차이"
            :"실제 식사 기록"}
        </small>

        <div style="font-weight:800;
          font-size:21px;margin-top:6px">

          ${actual.complete&&num(target.kcal)!==null
            ?fmt(target.kcal-actual.kcal,0)
            :actual.knownMeals}

          <small style="font-size:10px">
            ${actual.complete&&num(target.kcal)!==null
              ?"kcal":"끼"}
          </small>

        </div>

      </div>

    </div>

    <div style="display:grid;
      grid-template-columns:repeat(3,minmax(0,1fr));
      gap:6px">

      ${renderNutrient(
        "탄수화물",actual.carbs,
        target.carbs,planned.carbs,
        COLORS.carbs
      )}

      ${renderNutrient(
        "단백질",actual.protein,
        target.protein,planned.protein,
        COLORS.protein
      )}

      ${renderNutrient(
        "지방",actual.fat,
        target.fat,planned.fat,
        COLORS.fat
      )}

    </div>

    ${target.complete===false?`
      <div style="font-size:12px;
        color:#fbbf24;line-height:1.7;
        margin-top:13px">

        개인 설정에서 키, 나이,
        체중 및 활동량을 확인해주세요.

      </div>`:""}

    <small style="display:block;
      font-size:11px;color:#9ca69c;
      line-height:1.7;margin-top:13px">

      ${actual.complete
        ?"확정된 실제 식사 기록입니다."
        :"현재까지 입력한 실제 섭취량만 표시합니다."}

      ${actual.unknownMeals>0
        ?" 미입력 식사 "+actual.unknownMeals+"끼.":""}

      추천 식단은 실제 섭취량과 구분되며,
      영양 수치는 식재료와 조리 방법에 따른 추정값입니다.

    </small>

  </section>`;
}

/* FREE MEAL NOTICE */

function renderFreeMealNotice(){
  const meals=getMeals();

  const free=Object.entries(meals)
    .filter(([key,item])=>
      item.freeMeal===true
    );

  if(!free.length&&
     currentPlan?.freeMeal!==true){
    return "";
  }

  const names=free.length
    ?free.map(([key])=>
      MEAL_TYPES[key]||key
    ).join(" · ")
    :"자유 식사";

  return `
    <section class="card"
      style="margin-bottom:15px;
      border:1px solid #8a6526">

      <div style="display:flex;
        align-items:center;gap:10px">

        <span style="color:#fbbf24">
          ${icon("food",24)}
        </span>

        <div style="flex:1">
          <strong style="color:#fbbf24">
            FREE MEAL
          </strong>
          <div style="font-size:12px;
            margin-top:4px">
            ${esc(names)}
          </div>
        </div>

      </div>

      <p style="font-size:12px;
        line-height:1.7;color:#aab2aa;
        margin:12px 0 0">

        자유 식사를 즐기고,
        다음 끼니부터 평소 식단으로 돌아오세요.
        별도의 보상 단식이나 추가 운동은
        필요하지 않습니다.

      </p>

    </section>`;
}

/* END PART 1/4 */
/* DIET V3 - PART 2/4 */

/* MEAL DISPLAY */

function mealNutritionRow(nutrition){
  if(!nutrition){
    return `<small style="color:#9ca69c">
      영양 정보 미입력
    </small>`;
  }

  return `
    <div style="display:flex;flex-wrap:wrap;
      gap:10px;font-size:11px;margin-top:9px">

      <strong style="color:#b7f536">
        ${fmt(nutrition.kcal,0)} kcal
      </strong>

      <span style="color:#fbbf24">
        탄 ${fmt(nutrition.carbs)}g
      </span>

      <span style="color:#60a5fa">
        단 ${fmt(nutrition.protein)}g
      </span>

      <span style="color:#c084fc">
        지 ${fmt(nutrition.fat)}g
      </span>

    </div>`;
}

/* INGREDIENT TABLE */

function renderIngredients(ingredients=[]){
  if(!ingredients.length){
    return emptyState("등록된 식재료 정보가 없습니다.");
  }

  return `
    <div style="display:grid;
      grid-template-columns:1fr 75px;
      color:#9ca69c;font-size:11px;
      padding:12px 0">

      <span>식재료</span>
      <span style="text-align:right">사용량</span>

    </div>

    ${ingredients.map(raw=>{

      const item=normalizeIngredient(raw);

      return `
        <div style="display:flex;
          align-items:center;justify-content:space-between;
          gap:8px;padding:12px 0;
          border-top:1px solid #353d35">

          <div style="flex:1">

            <strong style="font-size:13px">
              ${esc(item.name.ko)}
            </strong>

            <div style="font-size:11px;
              color:#9ca69c;margin-top:4px">

              ${esc(item.name.ja)}

            </div>

            ${item.state?`
              <small style="color:#9ca69c">
                ${esc(item.state)}
              </small>`:""}

          </div>

          <strong style="color:#b7f536;
            font-size:14px">

            ${item.grams===null
              ?"미정":fmt(item.grams)+"g"}

          </strong>

        </div>`;
    }).join("")}`;
}

/* COOKING INSTRUCTIONS */

function getCookingSteps(meal={}){
  const recipe=getRecipe(meal.recipeId)||{};

  const source=
    meal.instructions??
    meal.steps??
    recipe.instructions??
    recipe.steps??
    recipe.cookingSteps??[];

  if(typeof source==="string"){
    return source.split("\n").filter(Boolean);
  }

  if(Array.isArray(source)){
    return source.map(item=>
      typeof item==="string"
        ?item:item?.ko||item?.text||""
    ).filter(Boolean);
  }

  return [];
}

function renderCookingSteps(meal){
  const steps=getCookingSteps(meal);

  const recipe=getRecipe(meal.recipeId)||{};

  const minutes=num(
    meal.cookingMinutes??
    meal.minutes??
    recipe.cookingMinutes??
    recipe.minutes
  );

  return `
    <div style="margin-top:17px;
      border-top:1px solid #353d35;
      padding-top:15px">

      <div style="display:flex;
        align-items:center;
        justify-content:space-between;
        margin-bottom:13px">

        <strong>조리 방법</strong>

        ${minutes!==null?`
          <small style="color:#b7f536">
            약 ${fmt(minutes)}분
          </small>`:""}

      </div>

      ${steps.length?steps.map((step,index)=>`

        <div style="display:flex;
          align-items:flex-start;
          gap:10px;margin-bottom:12px">

          <span style="display:flex;
            align-items:center;justify-content:center;
            width:25px;height:25px;
            flex-shrink:0;border-radius:7px;
            background:#303b24;
            color:#b7f536;font-weight:700;
            font-size:12px">

            ${index+1}

          </span>

          <span style="font-size:13px;
            color:#dce2dc;line-height:1.7">

            ${esc(step)}

          </span>

        </div>`).join(""):`

          <small style="color:#9ca69c">
            등록된 조리 방법이 없습니다.
          </small>`}

    </div>`;
}

/* ACTUAL MEAL SUMMARY */

function renderActualMeal(meal){
  const nutrition=getActualNutrition(meal);

  if(meal.skipped===true){
    return `
      <div style="color:#9ca69c;font-size:12px;
        margin-top:10px">
        먹지 않음으로 기록됨
      </div>`;
  }

  if(!nutrition){
    return `
      <div style="color:#9ca69c;font-size:12px;
        margin-top:10px">

        ${meal.completed
          ?"식사 완료 · 실제 섭취량 미입력"
          :"실제 식사 기록 없음"}

      </div>`;
  }

  return `
    <div style="background:#151815;
      border-radius:10px;padding:12px;
      margin-top:12px">

      <strong style="font-size:12px;
        color:#b7f536">
        실제 섭취 기록
      </strong>

      ${mealNutritionRow(nutrition)}

      ${Array.isArray(meal.actualIngredients)&&
        meal.actualIngredients.length?`

        <div style="font-size:11px;
          color:#aab2aa;line-height:1.8;
          margin-top:9px">

          ${meal.actualIngredients.map(raw=>{

            const item=normalizeIngredient(raw);

            return esc(item.name.ko)+
              " "+fmt(item.grams)+"g";

          }).join(" · ")}

        </div>`:""}

      ${meal.actualMemo?`
        <p style="font-size:12px;color:#aab2aa">
          ${esc(meal.actualMemo)}
        </p>`:""}

    </div>`;
}

/* DAILY MEAL CARD */

function renderMealCard(meal,key){
  const type=meal.mealType||key;

  const expanded=expandedMeals.has(key);

  const free=meal.freeMeal===true;

  const nutrition=getPlannedNutrition(meal);

  const ingredients=getIngredients(meal);

  const editable=canEdit();

  return `
  <section class="card"
    style="margin-bottom:14px;
    ${free?"border:1px solid #8a6526":""}">

    <div style="display:flex;
      align-items:center;gap:10px">

      <span style="color:${free
        ?"#fbbf24":"#b7f536"}">

        ${icon("food",23)}

      </span>

      <div style="flex:1">

        <strong style="font-size:14px">
          ${esc(MEAL_TYPES[type]||type)}
        </strong>

        <div style="color:#9ca69c;
          font-size:11px;margin-top:4px">

          ${esc(meal.time||"시간 미정")}

          ${free?" · FREE MEAL":""}

        </div>

      </div>

      <button type="button"
        data-diet-action="toggle-meal"
        data-meal="${esc(key)}"
        aria-pressed="${meal.completed===true}"
        aria-label="식사 완료"
        ${editable?"":"disabled"}
        style="width:32px;height:32px;
        display:flex;align-items:center;
        justify-content:center;
        border-radius:8px;
        color:#101210;
        border:1px solid ${meal.completed
          ?"#b7f536":"#596359"};
        background:${meal.completed
          ?"#b7f536":"transparent"}">

        ${meal.completed?icon("check",20):""}

      </button>

    </div>

    <div style="font-size:16px;
      line-height:1.5;font-weight:700;
      color:${free?"#fbbf24":"#f5f7f5"};
      margin-top:15px">

      ${esc(getMealName(meal))}

    </div>

    ${mealNutritionRow(nutrition)}

    <small style="display:block;
      color:#9ca69c;font-size:10px;
      margin-top:6px">

      ${free||meal.externalMeal
        ?"실제 식사 후 섭취량을 기록하세요."
        :"추천 식단 기준 · 영양 추정값"}

    </small>

    ${!free&&!meal.externalMeal?`

      <button type="button"
        data-diet-action="expand-meal"
        data-meal="${esc(key)}"
        aria-expanded="${expanded}"
        style="display:flex;
        align-items:center;justify-content:space-between;
        width:100%;border:0;
        background:transparent;color:#aab2aa;
        padding:14px 0 0;font-size:12px">

        식재료 및 조리 방법

        ${icon(expanded?"up":"down",17)}

      </button>

      ${expanded?`

        ${renderIngredients(ingredients)}

        ${renderCookingSteps(meal)}

      `:""}

    `:""}

    ${renderActualMeal(meal)}

    <div style="display:grid;
      grid-template-columns:1fr 1fr;
      gap:8px;margin-top:15px">

      ${!free&&!meal.externalMeal?`
        ${secondaryButton(
          "추천 메뉴 변경",
          "change-recipe",
          `data-meal="${esc(key)}"`
        )}
      `:`
        ${secondaryButton(
          "자유 식사 설정",
          "schedule",
          ""
        )}
      `}

      ${primaryButton(
        editable?"실제 식사 기록":"식단 상세 보기",
        editable?"actual-meal":"expand-meal",
        `data-meal="${esc(key)}"`
      )}

    </div>

  </section>`;
}

/* DAILY MEAL LIST */

function renderDailyMeals(){
  if(!currentPlan){
    return `
      <section class="card">
        ${emptyState(
          "선택한 날짜의 식단이 없습니다."
        )}
      </section>`;
  }

  const meals=getMeals(currentPlan);

  const keys=[
    "breakfast","lunch","snack","dinner"
  ];

  const result=keys.filter(key=>
    meals[key]&&meals[key].disabled!==true
  );

  return `
    <div style="margin:22px 0 14px">

      ${sectionTitle(
        "오늘의 추천 식단",
        "PERSONAL MEAL PLAN"
      )}

    </div>

    ${result.length?result.map(key=>
      renderMealCard(meals[key],key)
    ).join(""):`
      <section class="card">
        ${emptyState(
          "개인 설정을 확인하고 식단을 생성하세요."
        )}
      </section>`}

    ${renderDayConfirmation()}`;
}

/* DAY CONFIRMATION */

function renderDayConfirmation(){
  if(!currentPlan||!canEdit()) return "";

  const confirmed=currentPlan.dayConfirmed===true;

  const actual=summarizeNutrition(
    currentPlan,"actual"
  );

  return `
    <section class="card"
      style="margin:18px 0">

      ${sectionTitle(
        "하루 식사 기록 확정",
        "DAILY RECORD"
      )}

      <p style="color:#9ca69c;
        font-size:12px;line-height:1.7">

        간식, 음료, 조미료까지 기록했는지
        확인해주세요. 모든 식사를 기록하면
        일간 영양 분석에 반영됩니다.

      </p>

      ${actual.unknownMeals>0?`
        <p style="color:#fbbf24;font-size:12px">
          실제 섭취량 미입력:
          ${actual.unknownMeals}끼
        </p>`:""}

      <button type="button"
        data-diet-action="confirm-day"
        ${!confirmed&&(
          actual.unknownMeals>0||
          actual.knownMeals===0
        )?"disabled":""}
        style="width:100%;
        background:${confirmed?"#303b24":"#b7f536"};
        color:${confirmed?"#b7f536":"#101210"};
        border:0;border-radius:10px;
        padding:14px;font-weight:700">

        ${confirmed
          ?"✓ 기록 확정 완료 · 취소"
          :"오늘의 식사 기록 확정"}

      </button>

    </section>`;
}

/* WEEKLY MEAL PLAN */

function getWeekDates(date=selectedDate){
  const monday=addDays(
    date,-((weekday(date)+6)%7)
  );

  return Array.from(
    {length:7},
    (_,index)=>addDays(monday,index)
  ).filter(day=>
    day>=START_DATE&&day<=END_DATE
  );
}

function renderWeeklyMeals(){
  const schedule=getSchedule();

  const dates=getWeekDates();

  return `
    <section class="card"
      style="margin-bottom:15px">

      ${sectionTitle(
        "주간 추천 식단",
        "WEEKLY MEAL PLAN"
      )}

      <p style="font-size:12px;
        color:#9ca69c;line-height:1.6">

        날짜를 누르면 해당 날짜의
        식단과 조리 방법을 확인할 수 있습니다.

      </p>

      ${dates.map(date=>{

        const plan=schedule[date];

        const meals=getMeals(plan);

        return `
          <div style="border:1px solid #353d35;
            border-radius:12px;
            padding:13px;margin-top:12px;
            background:#171a17">

            <button type="button"
              data-diet-action="open-day"
              data-date="${date}"
              style="display:flex;
              align-items:center;
              justify-content:space-between;
              width:100%;background:transparent;
              border:0;padding:0;
              color:${date===selectedDate
                ?"#b7f536":"#f5f7f5"}">

              <strong style="font-size:14px">
                ${esc(dateLabel(date))}
              </strong>

              ${icon("right",18)}

            </button>

            ${plan?`

              ${["breakfast","lunch","snack","dinner"]
                .filter(key=>meals[key]&&
                  meals[key].disabled!==true)
                .map(key=>`

                <div style="display:flex;gap:9px;
                  border-top:1px solid #353d35;
                  padding:10px 0 0;margin-top:10px">

                  <span style="width:34px;
                    flex-shrink:0;color:#9ca69c;
                    font-size:11px">

                    ${{
                      breakfast:"아침",
                      lunch:"점심",
                      snack:"간식",
                      dinner:"저녁"
                    }[key]}

                  </span>

                  <span style="font-size:12px;
                    color:${meals[key].freeMeal
                      ?"#fbbf24":"#dce2dc"}">

                    ${esc(getMealName(meals[key]))}

                  </span>

                </div>`).join("")}

            `:`
              <p style="font-size:12px;color:#9ca69c">
                생성된 식단 없음
              </p>`}

          </div>`;
      }).join("")}

    </section>`;
}

/* SHARED MODAL */

function openModal(content,onClick,onSubmit,onChange){
  const overlay=document.getElementById(
    "modal-overlay"
  );

  const modal=document.getElementById(
    "modal-content"
  );

  if(!overlay||!modal){
    throw new Error("팝업 연결 오류");
  }

  modal.innerHTML=content;
  modal.onclick=onClick||null;
  modal.onsubmit=onSubmit||null;
  modal.onchange=onChange||null;
  modal.oninput=null;

  overlay.hidden=false;

  overlay.onclick=event=>{
    if(event.target===overlay){
      closeModal();
    }
  };
}

function closeModal(){
  const overlay=document.getElementById(
    "modal-overlay"
  );

  if(overlay) overlay.hidden=true;
}

function modalHeader(title){
  return `
    <div style="display:flex;
      align-items:center;
      justify-content:space-between;
      margin-bottom:16px">

      <strong style="font-size:18px">
        ${esc(title)}
      </strong>

      <button type="button"
        class="icon-button"
        data-diet-modal="close"
        aria-label="닫기">

        ${icon("close")}

      </button>

    </div>`;
}

/* ACTUAL MEAL EDITOR STATE */

let actualDraft=null;
let actualMealType=null;

function createActualDraft(meal={}){
  const actual=getActualNutrition(meal);

  const ingredients=Array.isArray(
    meal.actualIngredients
  )?clone(meal.actualIngredients):[];

  return {
    mode:meal.skipped?"skipped":
      ingredients.length?"ingredients":"manual",

    ingredients:ingredients.map(raw=>({
      ...normalizeIngredient(raw),
      rowId:uid()
    })),

    nutrition:actual
      ?clone(actual):{
        kcal:null,
        protein:null,
        carbs:null,
        fat:null
      },

    memo:meal.actualMemo||"",

    completed:meal.completed===true,

    deductInventory:
      meal.inventoryDeducted===true
  };
}

/* INGREDIENT EDITOR */

function renderActualIngredientRows(){
  return actualDraft.ingredients.map(item=>`

    <div style="background:#151815;
      border-radius:10px;padding:12px;
      margin-bottom:9px">

      <div style="display:flex;
        align-items:center;gap:8px">

        <div style="flex:1">

          <strong style="font-size:13px">
            ${esc(item.name?.ko||item.foodId)}
          </strong>

          <div style="font-size:11px;
            color:#9ca69c;margin-top:3px">

            ${esc(item.name?.ja||"")}

          </div>

        </div>

        <button type="button"
          data-diet-modal="remove-ingredient"
          data-id="${esc(item.rowId)}"
          style="border:0;background:transparent;
          color:#9ca69c">

          ${icon("trash",17)}

        </button>

      </div>

      <label style="display:block;
        margin-top:10px;font-size:12px">

        실제 섭취량 (g)

        <input type="number"
          min="0.1" max="10000" step="0.1"
          inputmode="decimal"
          data-ingredient-row="${esc(item.rowId)}"
          value="${item.grams??""}"
          style="width:100%;margin-top:6px">

      </label>

    </div>`).join("");
}

/* ACTUAL NUTRITION PREVIEW */

function renderActualPreview(){
  const nutrition=actualDraft.mode==="ingredients"
    ?calculateIngredientsNutrition(
      actualDraft.ingredients
    )
    :normalizeNutrition(actualDraft.nutrition);

  return `
    <div style="background:#151815;
      padding:12px;border-radius:10px">

      <strong style="font-size:12px">
        실제 섭취량 계산
      </strong>

      ${mealNutritionRow(nutrition)}

      ${!nutrition||nutrition.complete===false?`
        <small style="display:block;
          color:#fbbf24;margin-top:8px">

          일부 영양 정보가 부족합니다.

        </small>`:""}

    </div>`;
}

function updateActualPreview(){
  const target=document.getElementById(
    "diet-actual-preview"
  );

  if(target){
    target.innerHTML=renderActualPreview();
  }
}

/* ACTUAL MEAL FORM */

function renderActualEditor(){
  const draft=actualDraft;

  const meal=getMealRecord(actualMealType)||{};

  const modes={
    ingredients:"식재료 입력",
    manual:"직접 입력",
    skipped:"먹지 않음"
  };

  openModal(`

    ${modalHeader(
      MEAL_TYPES[actualMealType]||
      "실제 식사 기록"
    )}

    <div style="font-size:12px;
      color:#9ca69c;margin-bottom:13px">

      ${esc(selectedDate)}

    </div>

    <form id="diet-actual-form">

      ${!meal.freeMeal&&!meal.externalMeal?`

        <button type="button"
          data-diet-modal="copy-recommendation"
          style="width:100%;
          background:#303b24;
          color:#b7f536;border:1px solid #526d29;
          border-radius:10px;padding:13px;
          font-weight:700;margin-bottom:14px">

          추천 식단을 실제 기록으로 복사

        </button>

      `:""}

      <div style="display:grid;
        grid-template-columns:repeat(3,1fr);
        gap:5px;margin-bottom:15px">

        ${Object.entries(modes)
          .map(([key,label])=>`

          <button type="button"
            data-diet-modal="actual-mode"
            data-value="${key}"
            style="padding:12px 4px;
            border-radius:9px;font-size:12px;
            font-weight:700;
            border:1px solid ${draft.mode===key
              ?"#b7f536":"#353d35"};
            background:${draft.mode===key
              ?"#303b24":"#151815"};
            color:${draft.mode===key
              ?"#b7f536":"#aab2aa"}">

            ${label}

          </button>`).join("")}

      </div>

      ${draft.mode==="ingredients"?`

        ${renderActualIngredientRows()}

        <button type="button"
          data-diet-modal="add-food"
          style="width:100%;
          background:transparent;color:#b7f536;
          border:1px dashed #596359;
          padding:13px;border-radius:10px;
          margin-bottom:14px">

          ＋ 식재료 추가

        </button>

      `:draft.mode==="manual"?`

        <div style="display:grid;
          grid-template-columns:1fr 1fr;
          gap:10px;margin-bottom:14px">

          ${[
            ["kcal","칼로리 (kcal)"],
            ["protein","단백질 (g)"],
            ["carbs","탄수화물 (g)"],
            ["fat","지방 (g)"]
          ].map(([key,label])=>`

            <label style="font-size:12px">

              ${label}

              <input type="number"
                min="0" max="${key==="kcal"
                  ?20000:2000}" step="0.1"
                inputmode="decimal"
                data-nutrient="${key}"
                value="${draft.nutrition[key]??""}"
                placeholder="미입력"
                style="width:100%;margin-top:6px">

            </label>

          `).join("")}

        </div>

        <small style="display:block;
          font-size:11px;color:#9ca69c;
          margin-bottom:13px">

          외식이나 제품 포장지의 영양 정보를
          직접 입력할 수 있습니다.
          모르는 수치는 비워두세요.

        </small>

      `:`

        <div style="background:#151815;
          padding:13px;border-radius:10px;
          margin-bottom:14px;font-size:12px;
          color:#aab2aa;line-height:1.7">

          실제로 먹지 않은 식사만 선택하세요.
          감량을 위한 식사 생략을 권장하지 않습니다.

        </div>

      `}

      ${draft.mode!=="skipped"?`

        <div id="diet-actual-preview"
          style="margin-bottom:14px">

          ${renderActualPreview()}

        </div>

      `:""}

      <label style="display:block;
        font-size:12px;margin-bottom:14px">

        식사 내용 및 메모

        <textarea id="diet-actual-memo"
          rows="3" maxlength="500"
          placeholder="먹은 메뉴, 소스, 음료 등"
          style="width:100%;margin-top:7px">

${esc(draft.memo)}</textarea>

      </label>

      ${draft.mode==="ingredients"?`

        <label style="display:flex;
          align-items:center;gap:8px;
          font-size:12px;margin-bottom:14px">

          <input type="checkbox"
            id="diet-deduct-inventory"
            ${draft.deductInventory?"checked":""}>

          사용한 식재료를 냉장고 재고에 반영

        </label>

        <small style="display:block;color:#9ca69c;
          font-size:10px;margin-bottom:13px">

          수정 시 기존 차감 내역과 비교하여
          중복 차감을 방지합니다.

        </small>

      `:""}

      <button type="submit"
        style="width:100%;padding:15px;
        background:#b7f536;color:#101210;
        border:0;border-radius:10px;
        font-weight:700">

        실제 식사 기록 저장

      </button>

      <button type="button"
        data-diet-modal="clear-actual"
        style="display:block;margin:14px auto 0;
        background:transparent;
        border:0;color:#9ca69c;font-size:12px">

        실제 식사 기록 삭제

      </button>

    </form>

  `,handleActualModalClick,
    handleActualSubmit,
    handleActualChange);
}

/* KEEP EDITOR VALUES */

function syncActualDraft(){
  if(!actualDraft) return;

  const modal=document.getElementById(
    "modal-content"
  );

  if(!modal) return;

  const memo=modal.querySelector(
    "#diet-actual-memo"
  );

  if(memo){
    actualDraft.memo=memo.value.trim();
  }

  const deduct=modal.querySelector(
    "#diet-deduct-inventory"
  );

  if(deduct){
    actualDraft.deductInventory=deduct.checked;
  }

  modal.querySelectorAll(
    "[data-nutrient]"
  ).forEach(input=>{
    actualDraft.nutrition[
      input.dataset.nutrient
    ]=num(input.value);
  });

  modal.querySelectorAll(
    "[data-ingredient-row]"
  ).forEach(input=>{

    const row=actualDraft.ingredients.find(
      item=>item.rowId===
        input.dataset.ingredientRow
    );

    if(row){
      row.grams=num(input.value);
    }
  });
}

function openActualMeal(mealType){
  if(!canEdit()) return;

  const meal=getMealRecord(mealType);

  if(!meal) return;

  actualMealType=mealType;
  actualDraft=createActualDraft(meal);

  renderActualEditor();
}

/* COPY RECOMMENDED MEAL */

function copyRecommendation(){
  const meal=getMealRecord(actualMealType);

  if(!meal||meal.freeMeal||meal.externalMeal){
    return;
  }

  const ingredients=getIngredients(meal);

  if(ingredients.length){

    actualDraft.mode="ingredients";

    actualDraft.ingredients=
      ingredients.map(item=>({
        ...clone(item),
        rowId:uid()
      }));

  }else{

    actualDraft.mode="manual";

    actualDraft.nutrition=
      getPlannedNutrition(meal)||
      {
        kcal:null,protein:null,
        carbs:null,fat:null
      };
  }

  renderActualEditor();
}

/* FOOD SEARCH MODAL */

function renderFoodSearch(query="",purpose="actual"){
  const foods=searchFoods(query);

  const modal=document.getElementById(
    "modal-content"
  );

  function foodResults(items){

    return items.map(item=>`

      <button type="button"
        data-diet-modal="select-food"
        data-food="${esc(item.id)}"
        style="display:flex;
        align-items:center;gap:9px;
        width:100%;padding:13px 0;
        text-align:left;
        background:transparent;color:inherit;
        border:0;
        border-bottom:1px solid #353d35">

        <div style="flex:1">

          <strong style="font-size:13px">
            ${esc(item.name.ko)}
          </strong>

          <div style="color:#9ca69c;
            font-size:11px;margin-top:4px">

            ${esc(item.name.ja)}

          </div>

          <small style="color:#9ca69c">

            ${getNutrition100(item)
              ?fmt(getNutrition100(item).kcal,0)+
                " kcal / 100g"
              :"영양 정보 미등록"}

          </small>

        </div>

        <span style="color:#b7f536">
          ${icon("plus",20)}
        </span>

      </button>

    `).join("")||
      emptyState("검색 결과가 없습니다.");
  }

  openModal(`

    ${modalHeader("식재료 검색")}

    <input type="search"
      id="diet-food-search"
      value="${esc(query)}"
      placeholder="한국어 또는 일본어로 검색"
      style="width:100%;margin-bottom:10px">

    <div id="diet-food-results"
      style="max-height:50vh;overflow:auto">

      ${foodResults(foods)}

    </div>

    <button type="button"
      data-diet-modal="back"
      class="btn"
      style="width:100%;margin-top:13px">

      돌아가기

    </button>

  `,event=>{

    const button=event.target.closest(
      "[data-diet-modal]"
    );

    if(!button) return;

    const action=button.dataset.dietModal;

    if(action==="back"||action==="close"){
      return purpose==="actual"
        ?renderActualEditor():closeModal();
    }

    if(action==="select-food"){

      const food=getFood(button.dataset.food);

      if(!food) return;

      if(purpose==="actual"){

        actualDraft.ingredients.push({
          foodId:food.id,
          name:normalizeFoodName(food),
          grams:null,
          rowId:uid()
        });

        actualDraft.mode="ingredients";

        renderActualEditor();

      }else{

        openInventoryEditor(null,food.id);
      }
    }
  });

  modal.oninput=event=>{

    if(event.target.id!=="diet-food-search"){
      return;
    }

    document.getElementById(
      "diet-food-results"
    ).innerHTML=foodResults(
      searchFoods(event.target.value)
    );
  };
}

/* ACTUAL EDITOR EVENTS */

function handleActualChange(){
  syncActualDraft();
  updateActualPreview();
}

async function handleActualModalClick(event){
  const button=event.target.closest(
    "[data-diet-modal]"
  );

  if(!button||busy) return;

  const action=button.dataset.dietModal;

  syncActualDraft();

  switch(action){

    case "close":
      return closeModal();

    case "actual-mode":
      actualDraft.mode=button.dataset.value;
      return renderActualEditor();

    case "copy-recommendation":
      return copyRecommendation();

    case "add-food":
      return renderFoodSearch("","actual");

    case "remove-ingredient":

      actualDraft.ingredients=
        actualDraft.ingredients.filter(
          item=>item.rowId!==button.dataset.id
        );

      return renderActualEditor();

    case "clear-actual":

      if(!window.confirm(
        "실제 식사 기록을 삭제할까요?"
      )) return;

      return saveDietAction(
        "clearActualMeal",
        {mealType:actualMealType},
        true
      );
  }
}

/* SAVE ACTUAL MEAL */

async function handleActualSubmit(event){
  if(event.target.id!=="diet-actual-form"){
    return;
  }

  event.preventDefault();

  if(!canEdit()||busy) return;

  syncActualDraft();

  const draft=actualDraft;

  let nutrition=null;
  let ingredients=null;

  const skipped=draft.mode==="skipped";

  if(skipped){

    nutrition={
      ...emptyNutrition(),
      complete:true,
      estimated:false
    };

  }else if(draft.mode==="ingredients"){

    if(!draft.ingredients.length){
      notify("식재료를 추가해주세요.");
      return;
    }

    if(draft.ingredients.some(item=>
      item.grams===null||
      item.grams<=0||
      item.grams>10000
    )){
      notify("실제 식재료 중량을 확인해주세요.");
      return;
    }

    ingredients=draft.ingredients.map(item=>{

      const result=clone(item);
      delete result.rowId;
      return result;
    });

    nutrition=calculateIngredientsNutrition(
      ingredients
    );

  }else{

    for(const key of NUTRIENTS){

      const value=num(draft.nutrition[key]);

      if(value!==null&&value<0){
        notify("영양 입력값을 확인해주세요.");
        return;
      }
    }

    nutrition={
      ...draft.nutrition,

      complete:NUTRIENTS.every(key=>
        num(draft.nutrition[key])!==null
      ),

      estimated:true
    };
  }

  await saveDietAction(
    "saveActualMeal",
    {
      mealType:actualMealType,
      actualIngredients:ingredients,
      actualNutrition:nutrition,
      actualMemo:draft.memo,
      completed:!skipped,
      skipped,
      deductInventory:
        draft.mode==="ingredients"&&
        draft.deductInventory===true
    },
    true
  );
}

/* RECIPE SUBSTITUTION */

function getRecipeCandidates(mealType){
  const profile=getProfile();

  const current=getMealRecord(mealType);

  const blocked=[
    ...(profile.excludedFoods||[]),
    ...(profile.allergies||[])
  ].map(item=>String(item).toLowerCase());

  return getRecipeCatalog()
    .filter(recipe=>{

      if(recipe.id===current?.recipeId){
        return false;
      }

      const types=recipe.mealTypes||
        recipe.allowedMeals||
        recipe.mealType||[];

      const list=Array.isArray(types)
        ?types:[types];

      if(list.length&&
         !list.includes(mealType)){
        return false;
      }

      const ingredients=values(
        recipe.ingredients||[]
      ).map(normalizeIngredient);

      if(!ingredients.length){
        return false;
      }

      const allergens=Array.isArray(
        recipe.allergens
      )?recipe.allergens:[];

      const text=[
        ...allergens,
        ...ingredients.flatMap(item=>{

          const food=getFood(item.foodId)||{};

          return [
            item.foodId,
            item.name?.ko,
            item.name?.ja,
            ...(Array.isArray(food.allergens)
              ?food.allergens:[])
          ];
        })
      ].join(" ").toLowerCase();

      return !blocked.some(item=>
        item&&text.includes(item)
      );
    });
}

function openRecipeSelector(mealType){
  const current=getMealRecord(mealType);

  if(!current) return;

  if(current.completed||
     current.actualNutrition||
     current.actualIngredients||
     current.skipped){

    notify("실제 식사 기록이 있는 메뉴는 보호됩니다.");
    return;
  }

  if(selectedDate<today()){
    notify("과거 추천 식단은 변경하지 않습니다.");
    return;
  }

  const candidates=getRecipeCandidates(
    mealType
  );

  openModal(`

    ${modalHeader("추천 메뉴 변경")}

    <p style="color:#9ca69c;
      font-size:12px;line-height:1.7">

      현재 메뉴:
      ${esc(getMealName(current))}

      <br>

      알레르기와 제외 식재료는
      제품 표시를 통해 다시 확인해주세요.

    </p>

    <div style="max-height:55vh;overflow:auto">

      ${candidates.slice(0,50).map(recipe=>{

        const name=typeof recipe.name==="string"
          ?recipe.name:
            recipe.name?.ko||recipe.id;

        const ingredients=values(
          recipe.ingredients||[]
        ).map(normalizeIngredient);

        const nutrition=
          calculateIngredientsNutrition(
            ingredients
          );

        return `

          <button type="button"
            data-diet-modal="choose-recipe"
            data-recipe="${esc(recipe.id)}"
            style="display:block;width:100%;
            border:1px solid #353d35;
            border-radius:10px;
            background:#151815;
            color:inherit;text-align:left;
            padding:13px;margin-bottom:9px">

            <strong style="font-size:14px">

              ${esc(name)}

            </strong>

            ${nutrition.complete
              ?mealNutritionRow(nutrition):""}

            <small style="display:block;
              color:#9ca69c;
              font-size:11px;margin-top:8px">

              ${esc(ingredients.slice(0,5)
                .map(item=>item.name.ko)
                .join(" · "))}

            </small>

          </button>`;
      }).join("")||
        emptyState("변경 가능한 추천 메뉴가 없습니다.")}

    </div>

  `,async event=>{

    const button=event.target.closest(
      "[data-diet-modal]"
    );

    if(!button||busy) return;

    if(button.dataset.dietModal==="close"){
      return closeModal();
    }

    if(button.dataset.dietModal==="choose-recipe"){

      const recipe=getRecipe(
        button.dataset.recipe
      );

      if(!recipe) return;

      await saveDietAction(
        "replaceMealRecipe",
        {
          mealType,
          recipeId:recipe.id
        },
        true
      );
    }
  });
}

/* END PART 2/4 */
/* DIET V3 - PART 3/4 */

/* INVENTORY MANAGEMENT */

const INVENTORY_CATEGORIES={
  meat:"육류",
  fish:"생선·해산물",
  egg:"달걀",
  dairy:"유제품",
  vegetable:"채소",
  fruit:"과일",
  grain:"곡류",
  bean:"콩·두부",
  seasoning:"조미료",
  leftover:"남은 요리",
  other:"기타"
};

function getInventoryRecords(){
  return entries(getInventory())
    .map(([key,item])=>{

      const food=getFood(item.foodId);

      return {
        ...clone(item),
        id:item.id||key,
        foodId:item.foodId||null,

        name:food
          ?normalizeFoodName(food)
          :normalizeFoodName(item),

        grams:num(
          item.grams??
          item.remainingGrams??
          item.quantityGrams??
          item.quantity
        ),

        servings:num(item.servings),

        storage:
          item.storage??
          item.storageType??
          "refrigerated",

        expiryDate:
          item.expiryDate??
          item.expirationDate??null,

        purchaseDate:
          item.purchaseDate??null,

        category:
          item.category??
          food?.category??"other",

        type:item.type||"ingredient"
      };
    });
}

function getExpiryStatus(item,date=today()){
  if(!validDate(item.expiryDate)){
    return {
      status:"unknown",
      label:"기한 미입력",
      color:"#9ca69c",
      days:null
    };
  }

  const days=daysBetween(
    date,item.expiryDate
  );

  if(days<0){
    return {
      status:"expired",
      label:"기한 경과",
      color:"#f87171",
      days
    };
  }

  if(days===0){
    return {
      status:"urgent",
      label:"오늘까지",
      color:"#fbbf24",
      days
    };
  }

  if(days<=2){
    return {
      status:"urgent",
      label:"D-"+days,
      color:"#fbbf24",
      days
    };
  }

  return {
    status:"normal",
    label:"D-"+days,
    color:"#b7f536",
    days
  };
}

/* INVENTORY FILTER */

function getFilteredInventory(){
  const query=inventorySearch
    .trim().toLowerCase();

  return getInventoryRecords()
    .filter(item=>{

      const status=getExpiryStatus(item);

      if(inventoryFilter==="urgent"&&
         status.status!=="urgent"){
        return false;
      }

      if(inventoryFilter==="expired"&&
         status.status!=="expired"){
        return false;
      }

      if(inventoryFilter==="leftover"&&
         item.type!=="leftover"){
        return false;
      }

      if(Object.hasOwn(
        STORAGE_TYPES,inventoryFilter
      )&&item.storage!==inventoryFilter){
        return false;
      }

      if(query){

        const text=[
          item.name.ko,
          item.name.ja,
          item.category
        ].join(" ").toLowerCase();

        if(!text.includes(query)){
          return false;
        }
      }

      return true;

    }).sort((a,b)=>
      (a.expiryDate||"9999-12-31")
        .localeCompare(
          b.expiryDate||"9999-12-31"
        )
    );
}

/* INVENTORY SUMMARY */

function renderInventorySummary(){
  const items=getInventoryRecords();

  const urgent=items.filter(item=>
    getExpiryStatus(item).status==="urgent"
  );

  const expired=items.filter(item=>
    getExpiryStatus(item).status==="expired"
  );

  const unknown=items.filter(item=>
    getExpiryStatus(item).status==="unknown"
  );

  return `
  <section class="card"
    style="margin-bottom:15px">

    ${sectionTitle(
      "냉장고 현황",
      "INVENTORY OVERVIEW"
    )}

    <div style="display:grid;
      grid-template-columns:repeat(3,1fr);
      gap:8px">

      ${[
        ["전체 식재료",items.length,"#b7f536"],
        ["기한 임박",urgent.length,"#fbbf24"],
        ["기한 경과",expired.length,"#f87171"]
      ].map(([label,count,color])=>`

        <div style="background:#151815;
          border-radius:10px;padding:13px 5px;
          text-align:center">

          <small style="color:#9ca69c">
            ${label}
          </small>

          <div style="color:${color};
            font-size:27px;font-weight:800;
            margin-top:7px">

            ${count}

            <small style="font-size:10px">건</small>

          </div>

        </div>

      `).join("")}

    </div>

    ${unknown.length?`
      <p style="color:#9ca69c;
        font-size:12px;line-height:1.7">

        소비기한 미입력:
        ${unknown.length}건

      </p>`:""}

    ${expired.length?`

      <div style="background:#352020;
        color:#fca5a5;padding:12px;
        border-radius:10px;margin-top:12px;
        font-size:12px;line-height:1.7">

        소비기한이 지난 식재료는
        추천 식단에 사용하지 않도록 관리하세요.
        소비기한과 보관 상태를 확인하고
        안전하지 않은 식품은 폐기하세요.

      </div>`:""}

  </section>`;
}

/* INVENTORY FILTER BUTTONS */

function renderInventoryFilters(){
  const filters={
    all:"전체",
    refrigerated:"냉장",
    frozen:"냉동",
    room:"상온",
    urgent:"기한 임박",
    expired:"기한 경과",
    leftover:"남은 요리"
  };

  return `
    <input type="search"
      id="diet-inventory-search"
      value="${esc(inventorySearch)}"
      placeholder="냉장고 식재료 검색"
      style="width:100%;margin-bottom:12px">

    <div style="display:flex;
      gap:6px;overflow-x:auto;
      padding-bottom:10px;margin-bottom:8px">

      ${Object.entries(filters)
        .map(([key,label])=>`

          <button type="button"
            data-diet-action="inventory-filter"
            data-value="${key}"
            style="flex-shrink:0;
            padding:9px 12px;
            border-radius:8px;
            font-size:12px;
            border:1px solid ${inventoryFilter===key
              ?"#b7f536":"#353d35"};
            background:${inventoryFilter===key
              ?"#303b24":"#202420"};
            color:${inventoryFilter===key
              ?"#b7f536":"#aab2aa"}">

            ${label}

          </button>

        `).join("")}

    </div>`;
}

/* INVENTORY ITEM CARD */

function renderInventoryItem(item){
  const status=getExpiryStatus(item);

  const leftover=item.type==="leftover";

  const amount=leftover
    ?item.servings:item.grams;

  return `
  <div style="background:#202420;
    border:1px solid #353d35;
    border-radius:12px;
    padding:14px;margin-bottom:10px">

    <div style="display:flex;
      align-items:flex-start;gap:10px">

      <div style="background:#151815;
        border-radius:10px;
        width:40px;height:40px;
        display:flex;align-items:center;
        justify-content:center;
        color:#b7f536;flex-shrink:0">

        ${icon(leftover?"food":"box",22)}

      </div>

      <div style="flex:1;min-width:0">

        <strong style="font-size:15px">
          ${esc(item.name.ko)}
        </strong>

        <div style="font-size:11px;
          color:#9ca69c;margin-top:4px">

          ${esc(item.name.ja)}

        </div>

        <div style="font-size:11px;
          color:#aab2aa;margin-top:7px">

          ${esc(
            STORAGE_TYPES[item.storage]||
            item.storage
          )}

          ${leftover?" · 남은 요리":""}

        </div>

      </div>

      <div style="text-align:right">

        <strong style="color:#b7f536;
          font-size:20px">

          ${fmt(amount)}

        </strong>

        <small style="color:#aab2aa">

          ${leftover?"인분":"g"}

        </small>

        <div style="font-size:11px;
          margin-top:7px;color:${status.color}">

          ${esc(status.label)}

        </div>

      </div>

    </div>

    <div style="display:grid;
      grid-template-columns:1fr 1fr;
      gap:8px;margin-top:13px;
      font-size:11px;color:#9ca69c">

      <span>
        등록·구매일:
        ${esc(item.purchaseDate||"미입력")}
      </span>

      <span>
        소비기한:
        ${esc(item.expiryDate||"미입력")}
      </span>

    </div>

    ${item.memo?`
      <div style="font-size:12px;
        color:#aab2aa;margin-top:10px">

        ${esc(item.memo)}

      </div>`:""}

    <div style="display:grid;
      grid-template-columns:1fr 1fr;
      gap:8px;margin-top:13px">

      ${secondaryButton(
        "재고 수정",
        "edit-inventory",
        `data-id="${esc(item.id)}"`
      )}

      <button type="button"
        data-diet-action="delete-inventory"
        data-id="${esc(item.id)}"
        style="background:#151815;
        border:1px solid #353d35;
        border-radius:10px;padding:12px;
        color:#aab2aa;font-size:12px">

        삭제

      </button>

    </div>

  </div>`;
}

function renderInventoryList(){
  const items=getFilteredInventory();

  return items.length
    ?items.map(renderInventoryItem).join("")
    :emptyState("해당 식재료가 없습니다.");
}

/* INVENTORY PAGE */

function renderInventoryPage(){
  return `

    ${renderInventorySummary()}

    <div style="display:grid;
      grid-template-columns:1fr 1fr;
      gap:8px;margin-bottom:16px">

      ${primaryButton(
        "＋ 식재료 등록",
        "add-inventory"
      )}

      ${secondaryButton(
        "＋ 남은 요리 등록",
        "add-leftover"
      )}

    </div>

    ${renderInventoryFilters()}

    <div id="diet-inventory-list">
      ${renderInventoryList()}
    </div>

    <small style="display:block;
      color:#9ca69c;font-size:11px;
      line-height:1.8;margin:14px 0">

      식재료 재고는 실제 구매량과 사용량을
      기준으로 관리합니다.
      추천 식단을 생성하는 것만으로는
      실제 재고가 차감되지 않습니다.

    </small>`;
}

/* FOOD STORAGE INFORMATION */

function getStorageAdvice(food,storage){
  const info=food?.storageInfo??
    food?.storage??{};

  const text=typeof info==="object"
    ?info[storage]:null;

  if(typeof text==="string"){
    return text;
  }

  if(text?.instructions){
    return String(text.instructions);
  }

  const general={
    refrigerated:
      "제품에 표시된 냉장 온도와 소비기한을 준수하세요. 개봉 후에는 표시된 기한보다 일찍 사용해야 할 수 있습니다.",

    frozen:
      "냉동 가능한 식품인지 확인한 후 밀폐하여 보관하세요. 냉동일을 표시하고 냉장 해동 등 안전한 방법으로 해동하세요.",

    room:
      "제품에 상온 보관이 가능하다고 표시된 경우에만 상온에 보관하세요. 직사광선과 고온다습한 환경을 피하세요."
  };

  return general[storage]||
    "제품 표시와 보관 조건을 확인하세요.";
}

/* INVENTORY EDITOR */

function openInventoryEditor(
  inventoryId=null,
  foodId=null,
  mode="ingredient"
){
  const existing=getInventoryRecords()
    .find(item=>item.id===inventoryId);

  const food=getFood(
    existing?.foodId||foodId
  );

  const leftover=
    existing?.type==="leftover"||
    mode==="leftover";

  const storage=
    existing?.storage||"refrigerated";

  const name=existing?.name||
    (
      food?normalizeFoodName(food):
        {ko:"",ja:""}
    );

  openModal(`

    ${modalHeader(
      existing?"재고 수정":
        leftover?"남은 요리 등록":
          "식재료 등록"
    )}

    <form id="diet-inventory-form">

      ${food?`

        <div style="background:#151815;
          padding:13px;border-radius:10px;
          margin-bottom:14px">

          <strong>
            ${esc(name.ko)}
          </strong>

          <div style="color:#9ca69c;
            font-size:12px;margin-top:5px">

            ${esc(name.ja)}

          </div>

        </div>

      `:`

        <label style="display:block;
          font-size:12px;margin-bottom:12px">

          ${leftover?"요리 이름":"식재료 이름"}

          <input name="nameKo"
            value="${esc(name.ko)}"
            maxlength="100" required
            style="width:100%;margin-top:6px">

        </label>

        <label style="display:block;
          font-size:12px;margin-bottom:12px">

          일본어 이름 (선택)

          <input name="nameJa"
            value="${esc(name.ja)}"
            maxlength="100"
            style="width:100%;margin-top:6px">

        </label>

      `}

      <label style="display:block;
        font-size:12px;margin-bottom:13px">

        ${leftover?"남은 양 (인분)":"현재 재고량 (g)"}

        <input type="number"
          name="amount"
          min="0.1"
          max="${leftover?100:100000}"
          step="0.1" inputmode="decimal"
          value="${leftover
            ?existing?.servings??""
            :existing?.grams??""}"
          required
          style="width:100%;margin-top:6px">

      </label>

      <label style="display:block;
        font-size:12px;margin-bottom:13px">

        보관 방법

        <select name="storage"
          id="diet-storage-select"
          style="width:100%;margin-top:6px">

          ${Object.entries(STORAGE_TYPES)
            .map(([key,label])=>`

              <option value="${key}"
                ${storage===key?"selected":""}>

                ${label}

              </option>

            `).join("")}

        </select>

      </label>

      <label style="display:block;
        font-size:12px;margin-bottom:13px">

        ${leftover?"조리일":"구매일"}

        <input type="date"
          name="purchaseDate"
          max="${today()}"
          value="${esc(
            existing?.purchaseDate||today()
          )}"
          style="width:100%;margin-top:6px">

      </label>

      <label style="display:block;
        font-size:12px;margin-bottom:13px">

        소비기한 (선택)

        <input type="date"
          name="expiryDate"
          value="${esc(
            existing?.expiryDate||""
          )}"
          style="width:100%;margin-top:6px">

      </label>

      <div id="diet-storage-advice"
        style="background:#151815;
        padding:12px;border-radius:10px;
        color:#aab2aa;font-size:11px;
        line-height:1.8;margin-bottom:14px">

        ${esc(getStorageAdvice(
          food,storage
        ))}

      </div>

      ${leftover?`

        <div style="font-size:11px;
          color:#fbbf24;line-height:1.7;
          margin-bottom:14px">

          남은 요리는 조리 후 신속하게 냉장 또는
          냉동 보관하세요. 조리 방법과 보관 조건에
          따라 안전한 보관 기간이 달라집니다.

        </div>

      `:""}

      <label style="display:block;
        font-size:12px;margin-bottom:14px">

        메모 (선택)

        <textarea name="memo"
          rows="3" maxlength="300"
          placeholder="소분 상태, 개봉일, 보관 위치 등"
          style="width:100%;margin-top:6px">${esc(
            existing?.memo||""
          )}</textarea>

      </label>

      <button type="submit"
        style="width:100%;padding:15px;
        background:#b7f536;
        color:#101210;border:0;
        border-radius:10px;font-weight:700">

        재고 저장

      </button>

    </form>

  `,event=>{

    if(event.target.closest(
      "[data-diet-modal=close]"
    )){
      closeModal();
    }

  },async event=>{

    if(event.target.id!=="diet-inventory-form"){
      return;
    }

    event.preventDefault();

    if(busy) return;

    const form=new FormData(event.target);

    const amount=num(form.get("amount"));

    const purchaseDate=
      form.get("purchaseDate")||null;

    const expiryDate=
      form.get("expiryDate")||null;

    const storage=form.get("storage");

    if(amount===null||amount<=0||
       amount>(leftover?100:100000)){

      notify("재고량을 확인해주세요.");
      return;
    }

    if(!Object.hasOwn(
      STORAGE_TYPES,storage
    )){
      notify("보관 방법을 확인해주세요.");
      return;
    }

    if(purchaseDate&&(
      !validDate(purchaseDate)||
      purchaseDate>today()
    )){
      notify("구매일 또는 조리일을 확인해주세요.");
      return;
    }

    if(expiryDate&&!validDate(expiryDate)){
      notify("소비기한을 확인해주세요.");
      return;
    }

    const item={
      ...clone(existing||{}),

      id:existing?.id||uid(),

      foodId:food?.id||
        existing?.foodId||null,

      name:food?normalizeFoodName(food):{
        ko:String(
          form.get("nameKo")||""
        ).trim(),

        ja:String(
          form.get("nameJa")||""
        ).trim()
      },

      type:leftover?"leftover":"ingredient",

      category:leftover
        ?"leftover":
          food?.category||
          existing?.category||"other",

      grams:leftover?null:amount,

      servings:leftover?amount:null,

      storage,
      purchaseDate,
      expiryDate,

      memo:String(
        form.get("memo")||""
      ).trim(),

      updatedAt:new Date().toISOString()
    };

    if(!item.name.ko){
      notify("식재료 이름을 입력해주세요.");
      return;
    }

    await saveDietAction(
      "saveInventory",
      {item},
      true
    );

  },event=>{

    if(event.target.id==="diet-storage-select"){

      document.getElementById(
        "diet-storage-advice"
      ).textContent=getStorageAdvice(
        food,event.target.value
      );
    }
  });
}

/* DELETE INVENTORY */

async function deleteInventory(id){
  const item=getInventoryRecords()
    .find(record=>record.id===id);

  if(!item) return;

  if(!window.confirm(
    item.name.ko+
      " 재고를 삭제할까요?"
  )){
    return;
  }

  return saveDietAction(
    "deleteInventory",{id}
  );
}

/* USABLE INVENTORY */

function getUsableInventory(
  date=today()
){
  const result={};

  for(const item of getInventoryRecords()){

    const expiry=getExpiryStatus(
      item,date
    );

    if(expiry.status==="expired"||
       expiry.status==="unknown"){
      continue;
    }

    if(item.type!=="ingredient"||
       item.grams===null||
       item.grams<=0){
      continue;
    }

    result[item.id]=clone(item);
  }

  return result;
}

/* SHOPPING LIST NORMALIZATION */

function normalizeShoppingItem(
  item={},index=0
){
  const foodId=item.foodId??item.id;

  const food=getFood(foodId);

  const name=food
    ?normalizeFoodName(food)
    :normalizeFoodName(item);

  const required=num(
    item.requiredGrams??
    item.required??
    item.totalGrams
  );

  const available=num(
    item.availableGrams??
    item.available??
    item.inventoryGrams
  );

  const missing=num(
    item.missingGrams??
    item.purchaseGrams??
    item.neededGrams??
    item.buyGrams??
    item.grams
  );

  return {
    ...clone(item),

    id:item.id||foodId||
      "shopping_"+index,

    foodId:foodId||null,
    name,

    requiredGrams:required,
    availableGrams:available,

    missingGrams:missing!==null
      ?Math.max(0,missing):null,

    category:
      item.category||
      food?.category||"other",

    recommendedStorage:
      item.recommendedStorage||
      food?.recommendedStorage||
      "refrigerated",

    purchased:item.purchased===true,

    purchasedGrams:num(
      item.purchasedGrams
    )
  };
}

/* SHOPPING RECORD LOOKUP */

function getShoppingHistory(){
  return values(
    currentState?.shoppingRecords??
    currentState?.shoppingHistory??{}
  );
}

function getPurchasedRecord(foodId){
  const listId=shoppingList?.id;

  return getShoppingHistory().find(
    item=>
      item.listId===listId&&
      item.foodId===foodId&&
      item.purchased===true
  )||null;
}

/* BUILD SHOPPING LIST */

function buildShoppingList(){
  const start=shoppingStartDate||
    selectedDate||today();

  const schedule=getSchedule();

  const inventory=getUsableInventory(
    start
  );

  const result=SMART_PLAN.createShoppingList(
    schedule,inventory,{
      profile:getProfile(),
      startDate:start,
      days:shoppingDays,
      customFoods:getCustomFoods(),
      customRecipes:getCustomRecipes()
    }
  );

  const rawItems=
    result.items??
    result.shoppingItems??
    result.requiredItems??
    [];

  const suggestions=
    result.suggestions??
    result.recommendedExtras??
    result.additionalItems??
    [];

  shoppingList={
    ...result,
    id:result.id||
      "shopping_"+start,
    startDate:start,
    endDate:addDays(start,shoppingDays-1),

    items:values(rawItems)
      .map(normalizeShoppingItem),

    suggestions:values(suggestions)
      .map(normalizeShoppingItem)
  };

  return shoppingList;
}

/* SHOPPING PERIOD SELECTOR */

function renderShoppingPeriod(){
  const start=shoppingStartDate||
    selectedDate||today();

  const end=addDays(
    start,shoppingDays-1
  );

  return `
  <section class="card"
    style="margin-bottom:15px">

    ${sectionTitle(
      "장보기 기간",
      "SHOPPING PERIOD"
    )}

    <div style="display:grid;
      grid-template-columns:repeat(4,1fr);
      gap:6px;margin-bottom:14px">

      ${[1,3,5,7].map(days=>`

        <button type="button"
          data-diet-action="shopping-days"
          data-days="${days}"
          style="padding:13px 4px;
          border-radius:9px;
          font-size:13px;font-weight:700;
          border:1px solid ${shoppingDays===days
            ?"#b7f536":"#353d35"};
          background:${shoppingDays===days
            ?"#303b24":"#151815"};
          color:${shoppingDays===days
            ?"#b7f536":"#aab2aa"}">

          ${days}일

        </button>

      `).join("")}

    </div>

    <label style="display:block;
      color:#aab2aa;font-size:12px">

      시작 날짜

      <input type="date"
        id="diet-shopping-date"
        min="${today()}"
        max="${END_DATE}"
        value="${esc(start)}"
        style="width:100%;margin-top:6px">

    </label>

    <p style="color:#9ca69c;font-size:12px">

      ${esc(start)} ~ ${esc(end)}

    </p>

    ${primaryButton(
      "장보기 목록 생성",
      "generate-shopping"
    )}

  </section>`;
}

/* SHOPPING SUMMARY */

function renderShoppingSummary(){
  if(!shoppingList) return "";

  const items=shoppingList.items.filter(
    item=>item.missingGrams===null||
      item.missingGrams>0||
      getPurchasedRecord(item.foodId)
  );

  const purchased=items.filter(item=>
    Boolean(getPurchasedRecord(item.foodId))
  ).length;

  const percent=items.length
    ?purchased/items.length*100:0;

  return `
  <section class="card"
    style="margin-bottom:15px">

    <div style="display:flex;
      align-items:center;
      justify-content:space-between">

      <strong>구매 진행 상황</strong>

      <strong style="color:#b7f536">

        ${purchased} / ${items.length}

      </strong>

    </div>

    <div style="height:8px;
      overflow:hidden;border-radius:8px;
      background:#353d35;margin-top:13px">

      <div style="height:100%;
        width:${percent}%;
        background:#b7f536">

      </div>

    </div>

    <small style="display:block;
      color:#9ca69c;font-size:11px;
      line-height:1.7;margin-top:12px">

      구매한 식재료의 실제 중량을 등록하면
      냉장고 재고에 추가됩니다.

    </small>

  </section>`;
}

/* SHOPPING ITEM */

function renderShoppingItem(item,extra=false){
  const purchased=getPurchasedRecord(
    item.foodId
  );

  const purchasedFlag=Boolean(purchased);

  const food=getFood(item.foodId);

  return `
  <div style="background:#171a17;
    border:1px solid #353d35;
    padding:13px;border-radius:11px;
    margin-bottom:9px">

    <div style="display:flex;
      align-items:center;gap:10px">

      <div style="flex:1;min-width:0">

        <strong style="font-size:14px;
          color:${purchasedFlag
            ?"#9ca69c":"#f5f7f5"};
          text-decoration:${purchasedFlag
            ?"line-through":"none"}">

          ${esc(item.name.ko)}

        </strong>

        <div style="font-size:12px;
          color:#aab2aa;margin-top:5px">

          ${esc(item.name.ja)}

        </div>

      </div>

      <div style="text-align:right">

        <strong style="color:#b7f536;
          font-size:18px">

          ${purchasedFlag
            ?fmt(purchased.purchasedGrams)
            :fmt(item.missingGrams)}

        </strong>

        <small style="color:#aab2aa">g</small>

      </div>

      <button type="button"
        data-diet-action="purchase-item"
        data-id="${esc(item.id)}"
        data-extra="${extra}"
        aria-label="${purchasedFlag
          ?"구매 기록 확인":"구매 기록 추가"}"
        aria-pressed="${purchasedFlag}"
        style="width:32px;height:32px;
        display:flex;align-items:center;
        justify-content:center;
        flex-shrink:0;border-radius:8px;
        color:#101210;
        border:1px solid ${purchasedFlag
          ?"#b7f536":"#596359"};
        background:${purchasedFlag
          ?"#b7f536":"transparent"}">

        ${purchasedFlag
          ?icon("check",20):""}

      </button>

    </div>

    ${!extra?`
      <div style="display:flex;
        gap:12px;flex-wrap:wrap;
        color:#9ca69c;font-size:11px;
        margin-top:10px">

        <span>
          필요량 ${fmt(item.requiredGrams)}g
        </span>

        <span>
          사용 가능 재고
          ${fmt(item.availableGrams)}g
        </span>

      </div>`:""}

    ${extra&&item.reason?`
      <p style="font-size:11px;
        color:#aab2aa;line-height:1.7">
        ${esc(item.reason)}
      </p>`:""}

    <div style="border-top:1px solid #353d35;
      margin-top:10px;padding-top:10px;
      font-size:11px;color:#9ca69c;
      line-height:1.7">

      ${esc(getStorageAdvice(
        food,
        item.recommendedStorage
      ))}

    </div>

  </div>`;
}

/* SHOPPING GROUPS */

function renderShoppingGroups(){
  if(!shoppingList){
    return `
      <section class="card">
        ${emptyState(
          "장보기 기간을 선택하고 목록을 생성하세요."
        )}
      </section>`;
  }

  const groups=new Map();

  for(const item of shoppingList.items){

    if(item.missingGrams===0&&
       !getPurchasedRecord(item.foodId)){
      continue;
    }

    const category=item.category||"other";

    const items=groups.get(category)||[];

    items.push(item);

    groups.set(category,items);
  }

  return `

    <section class="card"
      style="margin-bottom:15px">

      ${sectionTitle(
        "필수 구매 식재료",
        "REQUIRED GROCERIES"
      )}

      ${groups.size?[...groups.entries()]
        .map(([category,items])=>`

          <div style="margin-top:17px">

            <strong style="display:block;
              font-size:12px;color:#aab2aa;
              margin-bottom:10px">

              ${esc(
                INVENTORY_CATEGORIES[category]||
                category
              )}

            </strong>

            ${items.map(item=>
              renderShoppingItem(item)
            ).join("")}

          </div>

        `).join(""):emptyState(
          "추가 구매가 필요한 식재료가 없거나 생성된 식단이 부족합니다."
        )}

    </section>

    ${shoppingList.suggestions.length?`

      <section class="card"
        style="margin-bottom:15px">

        ${sectionTitle(
          "추가 추천 식재료",
          "OPTIONAL GROCERIES"
        )}

        <p style="color:#9ca69c;
          font-size:12px;line-height:1.7">

          이후 요리에 활용할 수 있는 선택 품목입니다.
          필요한 경우에만 구매하세요.

        </p>

        ${shoppingList.suggestions.map(item=>
          renderShoppingItem(item,true)
        ).join("")}

      </section>

    `:""}`;
}

/* SHOPPING PLAN COVERAGE */

function renderShoppingCoverage(){
  const start=shoppingStartDate||
    selectedDate||today();

  const end=addDays(
    start,shoppingDays-1
  );

  const dates=SMART_PLAN.dateRange(
    start,end
  );

  const schedule=getSchedule();

  const missing=dates.filter(date=>
    !schedule[date]||
    !Object.keys(
      schedule[date].meals||{}
    ).length
  );

  if(!missing.length) return "";

  return `
    <section class="card"
      style="margin-bottom:15px;
      border:1px solid #8a6526">

      <strong style="color:#fbbf24;
        font-size:13px">

        일부 날짜의 식단이 없습니다.

      </strong>

      <p style="color:#aab2aa;
        font-size:12px;line-height:1.7">

        ${missing.length}일의 식단이
        아직 생성되지 않았습니다.
        현재 장보기 목록에는 해당 날짜가
        포함되지 않을 수 있습니다.

      </p>

      ${secondaryButton(
        "해당 기간 식단 생성",
        "ensure-shopping-plans"
      )}

    </section>`;
}

/* SHOPPING PAGE */

function renderShoppingPage(){
  return `

    ${renderShoppingPeriod()}

    ${renderShoppingCoverage()}

    ${renderShoppingSummary()}

    ${renderShoppingGroups()}

    ${shoppingList?`

      ${secondaryButton(
        "장보기 목록 복사",
        "copy-shopping-list"
      )}

    `:""}

    <p style="color:#9ca69c;
      font-size:11px;line-height:1.8;
      margin-top:16px">

      구매량은 추천 식단과 사용 가능한
      냉장고 재고를 기준으로 산출합니다.
      자유 식사와 영양 정보가 없는 외식은
      식재료 계산에서 제외될 수 있습니다.

    </p>`;
}

/* PURCHASE EDITOR */

function openPurchaseEditor(
  id,extra=false
){
  if(!shoppingList) return;

  const list=extra
    ?shoppingList.suggestions
    :shoppingList.items;

  const item=list.find(
    record=>record.id===id
  );

  if(!item||!item.foodId) return;

  const previous=getPurchasedRecord(
    item.foodId
  );

  if(previous){

    openModal(`

      ${modalHeader("구매 기록 확인")}

      <strong>
        ${esc(item.name.ko)}
      </strong>

      <p style="color:#b7f536">
        구매량:
        ${fmt(previous.purchasedGrams)}g
      </p>

      <p style="font-size:12px;
        color:#aab2aa;line-height:1.7">

        이미 재고에 반영된 구매 기록입니다.
        구매량 변경은 냉장고 재고 메뉴에서
        확인해주세요.

      </p>

      <button type="button"
        data-diet-modal="close"
        class="btn btn-primary"
        style="width:100%">

        확인

      </button>

    `,event=>{

      if(event.target.closest(
        "[data-diet-modal=close]"
      )){
        closeModal();
      }
    });

    return;
  }

  const storage=
    STORAGE_TYPES[item.recommendedStorage]
      ?item.recommendedStorage
      :"refrigerated";

  openModal(`

    ${modalHeader("실제 구매 기록")}

    <div style="background:#151815;
      padding:13px;border-radius:10px;
      margin-bottom:15px">

      <strong>
        ${esc(item.name.ko)}
      </strong>

      <div style="color:#9ca69c;
        font-size:12px;margin-top:5px">

        ${esc(item.name.ja)}

      </div>

      <p style="color:#b7f536;
        font-size:13px">

        추천 구매량:
        ${fmt(item.missingGrams)}g

      </p>

    </div>

    <form id="diet-purchase-form">

      <label style="display:block;
        font-size:12px;margin-bottom:14px">

        실제 구매한 중량 (g)

        <input name="grams"
          type="number" inputmode="decimal"
          min="0.1" max="100000" step="0.1"
          placeholder="포장지의 실제 중량"
          required
          style="width:100%;margin-top:6px">

      </label>

      <label style="display:block;
        font-size:12px;margin-bottom:14px">

        보관 방법

        <select name="storage"
          style="width:100%;margin-top:6px">

          ${Object.entries(STORAGE_TYPES)
            .map(([key,label])=>`

              <option value="${key}"
                ${storage===key?"selected":""}>

                ${label}

              </option>

            `).join("")}

        </select>

      </label>

      <label style="display:block;
        font-size:12px;margin-bottom:14px">

        소비기한 (선택)

        <input type="date"
          name="expiryDate"
          style="width:100%;margin-top:6px">

      </label>

      <p style="color:#9ca69c;
        font-size:11px;line-height:1.7">

        실제 구매량을 입력하세요.
        제품의 소비기한과 보관 조건은
        포장지의 표시를 우선합니다.

      </p>

      <button type="submit"
        style="width:100%;padding:15px;
        background:#b7f536;color:#101210;
        border:0;border-radius:10px;
        font-weight:700">

        구매 완료 및 재고 추가

      </button>

    </form>

  `,event=>{

    if(event.target.closest(
      "[data-diet-modal=close]"
    )){
      closeModal();
    }

  },async event=>{

    if(event.target.id!=="diet-purchase-form"){
      return;
    }

    event.preventDefault();

    if(busy) return;

    const form=new FormData(event.target);

    const grams=num(form.get("grams"));

    const storage=form.get("storage");

    const expiryDate=
      form.get("expiryDate")||null;

    if(grams===null||
       grams<=0||
       grams>100000){

      notify("실제 구매량을 확인해주세요.");
      return;
    }

    if(!Object.hasOwn(
      STORAGE_TYPES,storage
    )){
      notify("보관 방법을 확인해주세요.");
      return;
    }

    if(expiryDate&&(
      !validDate(expiryDate)||
      expiryDate<today()
    )){
      notify("소비기한을 확인해주세요.");
      return;
    }

    const listId=shoppingList.id;

    const purchaseId=
      listId+"_"+item.foodId;

    const record={
      id:purchaseId,
      listId,
      foodId:item.foodId,
      name:clone(item.name),

      purchased:true,

      purchasedGrams:grams,

      purchaseDate:today(),

      storage,
      expiryDate,

      category:item.category,

      inventoryId:
        "purchase_"+purchaseId,

      createdAt:new Date().toISOString()
    };

    const inventoryItem={
      id:record.inventoryId,

      foodId:item.foodId,

      name:clone(item.name),

      type:"ingredient",

      category:item.category,

      grams,

      purchaseDate:today(),

      storage,
      expiryDate,

      source:"shopping",

      purchaseId,

      memo:"장보기 구매 기록에서 등록"
    };

    await saveDietAction(
      "purchaseShoppingItem",
      {
        record,
        inventoryItem
      },
      true
    );

  });
}

/* COPY SHOPPING LIST */

async function copyShoppingList(){
  if(!shoppingList){
    notify("장보기 목록을 먼저 생성해주세요.");
    return;
  }

  const lines=[
    "BODY PROJECT - 장보기 목록",

    shoppingList.startDate+
      " ~ "+shoppingList.endDate,

    ""
  ];

  for(const item of shoppingList.items){

    if(item.missingGrams===0&&
       !getPurchasedRecord(item.foodId)){
      continue;
    }

    const purchased=getPurchasedRecord(
      item.foodId
    );

    lines.push(
      (purchased?"[완료] ":"[ ] ")+
      item.name.ko+
      " / "+item.name.ja+
      " / "+(
        item.missingGrams===null
          ?"중량 확인 필요"
          :fmt(item.missingGrams)+"g"
      )
    );
  }

  const text=lines.join("\n");

  try{

    await navigator.clipboard.writeText(
      text
    );

    notify("장보기 목록을 복사했습니다.");

  }catch(error){

    openModal(`

      ${modalHeader("장보기 목록")}

      <textarea readonly rows="15"
        style="width:100%">${esc(text)}</textarea>

      <p style="color:#9ca69c;
        font-size:12px">
        내용을 길게 눌러 복사해주세요.
      </p>

    `,event=>{

      if(event.target.closest(
        "[data-diet-modal=close]"
      )){
        closeModal();
      }
    });
  }
}

/* INVENTORY AND SHOPPING EVENT ROUTER */

async function handleInventoryShoppingAction(
  action,element
){
  switch(action){

    case "inventory-filter":

      inventoryFilter=element.dataset.value;

      return paint();

    case "add-inventory":

      return renderFoodSearch(
        "","inventory"
      );

    case "add-leftover":

      return openInventoryEditor(
        null,null,"leftover"
      );

    case "edit-inventory":

      return openInventoryEditor(
        element.dataset.id
      );

    case "delete-inventory":

      return deleteInventory(
        element.dataset.id
      );

    case "shopping-days":

      shoppingDays=Number(
        element.dataset.days
      );

      shoppingList=null;

      return paint();

    case "generate-shopping":

      buildShoppingList();

      return paint();

    case "ensure-shopping-plans":{

      const start=shoppingStartDate||
        selectedDate||today();

      const end=addDays(
        start,shoppingDays-1
      );

      const saved=await saveDietAction(
        "ensurePlans",
        {
          startDate:start,
          endDate:end
        }
      );

      if(saved){

        buildShoppingList();

        paint();
      }

      return saved;
    }

    case "purchase-item":

      return openPurchaseEditor(
        element.dataset.id,
        element.dataset.extra==="true"
      );

    case "copy-shopping-list":

      return copyShoppingList();
  }
}

/* END PART 3/4 */
/* DIET V3 - PART 4/4 */

/* SAVE AND REFRESH */

async function saveDietAction(
  action,payload={},close=false
){
  if(busy) return false;

  busy=true;

  try{

    const result=await dispatch(
      action,payload
    );

    if(result===false||
       result?.success===false){

      throw new Error(
        result?.message||
        "데이터를 저장하지 못했습니다."
      );
    }

    currentState=await loadState();

    const schedule=getSchedule(
      currentState
    );

    currentPlan=schedule[selectedDate]||
      null;

    if(!currentPlan&&
       selectedDate>=today()){

      currentPlan=await resolvePlan(
        selectedDate,currentState
      );
    }

    currentTargets=getNutritionTargets(
      selectedDate,
      currentState,
      currentPlan
    );

    if(close){
      closeModal();
    }

    if(selectedTab==="shopping"&&
       shoppingList){

      buildShoppingList();
    }

    paint();

    notify("저장되었습니다.");

    return true;

  }catch(error){

    notify(
      error.message||
      "저장 중 오류가 발생했습니다."
    );

    return false;

  }finally{

    busy=false;
  }
}

/* MEAL COMPLETION */

async function toggleMeal(mealType){
  if(!canEdit()||busy) return;

  const meal=getMealRecord(
    mealType
  );

  if(!meal) return;

  if(meal.skipped===true){

    notify(
      "먹지 않음으로 저장된 기록을 먼저 수정해주세요."
    );

    return;
  }

  return saveDietAction(
    "setMealCompleted",
    {
      mealType,
      completed:!meal.completed
    }
  );
}

/* DAILY RECORD CONFIRMATION */

async function confirmDay(){
  if(!canEdit()||
     !currentPlan||
     busy){
    return;
  }

  const confirmed=
    currentPlan.dayConfirmed===true;

  const actual=summarizeNutrition(
    currentPlan,"actual"
  );

  if(!confirmed&&(
    actual.unknownMeals>0||
    actual.knownMeals===0
  )){

    notify(
      "모든 실제 식사 기록을 먼저 확인해주세요."
    );

    return;
  }

  return saveDietAction(
    "setDayConfirmed",
    {
      confirmed:!confirmed
    }
  );
}

/* DATE SELECTION */

async function setDate(date){
  if(busy) return;

  selectedDate=clampDate(date);

  selectedMeal=null;

  expandedMeals.clear();

  shoppingList=null;

  return render();
}

async function setTab(tab){
  if(!Object.hasOwn(TABS,tab)||
     busy){
    return;
  }

  selectedTab=tab;

  if(tab==="shopping"&&
     !shoppingStartDate){

    shoppingStartDate=
      selectedDate<today()
        ?today():selectedDate;
  }

  return render();
}

/* CALENDAR UTILITIES */

function shiftMonth(month,offset){
  const date=new Date(
    month+"-01T00:00:00Z"
  );

  date.setUTCMonth(
    date.getUTCMonth()+offset
  );

  return date.toISOString()
    .slice(0,7);
}

function hasMealRecords(plan){
  if(!plan) return false;

  return Object.values(
    plan.meals||{}
  ).some(meal=>

    meal.completed===true||
    meal.actualNutrition!=null||
    meal.actualIngredients!=null||
    meal.skipped===true

  );
}

/* DIET CALENDAR */

function openCalendar(
  month=selectedDate.slice(0,7)
){
  calendarMonth=month;

  const bounds=
    SMART_PLAN.monthBounds(month);

  const count=Number(
    bounds.end.slice(-2)
  );

  const schedule=getSchedule();

  const cells=[];

  for(
    let i=0;
    i<weekday(bounds.start);
    i++
  ){

    cells.push("<div></div>");
  }

  for(let day=1;day<=count;day++){

    const date=month+"-"+
      String(day).padStart(2,"0");

    const plan=schedule[date];

    const selected=
      date===selectedDate;

    const recorded=
      hasMealRecords(plan);

    const free=
      plan?.freeMeal===true;

    cells.push(`

      <button type="button"
        data-diet-modal="select-date"
        data-date="${date}"
        ${date<START_DATE||
          date>END_DATE?"disabled":""}
        style="min-width:0;
        min-height:48px;
        padding:6px 0;
        border-radius:9px;
        border:1px solid ${
          date===today()
            ?"#b7f536":"#353d35"
        };
        background:${
          selected
            ?"#b7f536":"#202420"
        };
        color:${
          selected
            ?"#101210":"#f5f7f5"
        }">

        <strong style="font-size:14px">

          ${day}

        </strong>

        <div style="font-size:10px;
          margin-top:4px">

          ${recorded?`

            <span style="color:${
              selected
                ?"#101210":"#b7f536"
            }">●</span>

          `:""}

          ${free?`

            <span style="color:${
              selected
                ?"#101210":"#fbbf24"
            }">F</span>

          `:""}

        </div>

      </button>

    `);
  }

  openModal(`

    ${modalHeader("식단 날짜 선택")}

    <div style="display:flex;
      align-items:center;
      justify-content:space-between;
      margin-bottom:15px">

      <button type="button"
        class="icon-button"
        data-diet-modal="previous-month"
        ${month<=START_DATE.slice(0,7)
          ?"disabled":""}
        aria-label="이전 달">

        ${icon("left")}

      </button>

      <strong>

        ${esc(
          month.replace("-","년 ")
        )}월

      </strong>

      <button type="button"
        class="icon-button"
        data-diet-modal="next-month"
        ${month>=END_DATE.slice(0,7)
          ?"disabled":""}
        aria-label="다음 달">

        ${icon("right")}

      </button>

    </div>

    <div style="display:grid;
      grid-template-columns:
        repeat(7,minmax(0,1fr));
      gap:5px;text-align:center">

      ${WEEKDAYS.map(day=>`

        <small style="padding:8px 0;
          color:#9ca69c">

          ${day}

        </small>

      `).join("")}

      ${cells.join("")}

    </div>

    <div style="display:flex;
      gap:15px;flex-wrap:wrap;
      font-size:11px;
      color:#9ca69c;margin:15px 0">

      <span>

        <b style="color:#b7f536">●</b>
        실제 식사 기록

      </span>

      <span>

        <b style="color:#fbbf24">F</b>
        자유 식사

      </span>

    </div>

    <button type="button"
      data-diet-modal="today"
      style="width:100%;padding:14px;
      border:0;border-radius:10px;
      background:#b7f536;color:#101210;
      font-weight:700">

      오늘 날짜 선택

    </button>

  `,async event=>{

    const element=event.target.closest(
      "[data-diet-modal]"
    );

    if(!element||
       element.disabled||
       busy){
      return;
    }

    switch(element.dataset.dietModal){

      case "close":

        return closeModal();

      case "previous-month":

        return openCalendar(
          shiftMonth(calendarMonth,-1)
        );

      case "next-month":

        return openCalendar(
          shiftMonth(calendarMonth,1)
        );

      case "select-date":

        closeModal();

        return setDate(
          element.dataset.date
        );

      case "today":

        closeModal();

        return setDate(today());
    }

  });
}

/* WEEKLY DATE NAVIGATION */

function renderWeeklyNavigation(){
  const dates=getWeekDates();

  if(!dates.length) return "";

  const start=dates[0];

  const end=dates.at(-1);

  return `

    <div style="display:flex;
      align-items:center;
      justify-content:space-between;
      gap:8px;margin-bottom:15px">

      <button type="button"
        class="icon-button"
        data-diet-action="previous-week"
        ${start<=START_DATE
          ?"disabled":""}
        aria-label="이전 주">

        ${icon("left")}

      </button>

      <button type="button"
        data-diet-action="calendar"
        style="display:flex;
        align-items:center;gap:7px;
        border:0;background:transparent;
        color:inherit;font-size:13px;
        font-weight:700">

        ${esc(
          start.replaceAll("-",".")
        )}

        ~

        ${esc(
          end.slice(5).replace("-",".")
        )}

        ${icon("calendar",16)}

      </button>

      <button type="button"
        class="icon-button"
        data-diet-action="next-week"
        ${end>=END_DATE
          ?"disabled":""}
        aria-label="다음 주">

        ${icon("right")}

      </button>

    </div>`;
}

/* WEEKLY NUTRITION SUMMARY */

function getWeeklyNutrition(){
  const schedule=getSchedule();

  const dates=getWeekDates();

  const planned=[];

  const actual=[];

  for(const date of dates){

    const plan=schedule[date];

    if(!plan) continue;

    const p=summarizeNutrition(
      plan,"planned"
    );

    if(p.complete){
      planned.push({
        date,...p
      });
    }

    if(date>today()) continue;

    const a=summarizeNutrition(
      plan,"actual"
    );

    if(a.complete){
      actual.push({
        date,...a
      });
    }
  }

  function average(records){

    const result={};

    for(const key of NUTRIENTS){

      result[key]=records.length
        ?round(
          records.reduce(
            (sum,item)=>
              sum+item[key],0
          )/records.length,1
        )
        :null;
    }

    return result;
  }

  return {

    dates,

    plannedDays:planned.length,

    actualDays:actual.length,

    plannedAverage:average(planned),

    actualAverage:average(actual),

    plannedRecords:planned,

    actualRecords:actual
  };
}

/* WEEKLY NUTRITION CARD */

function renderWeeklyNutrition(){
  const summary=getWeeklyNutrition();

  return `

  <section class="card"
    style="margin-bottom:15px">

    ${sectionTitle(
      "주간 영양 요약",
      "WEEKLY NUTRITION"
    )}

    <div style="display:grid;
      grid-template-columns:1fr 1fr;
      gap:9px">

      <div style="background:#151815;
        border-radius:10px;padding:13px">

        <small style="color:#9ca69c">

          추천 식단 평균

        </small>

        <div style="font-size:24px;
          color:#b7f536;font-weight:800;
          margin-top:7px">

          ${fmt(
            summary.plannedAverage.kcal,0
          )}

          <small style="font-size:11px">
            kcal
          </small>

        </div>

        <small style="color:#9ca69c">

          완전한 계획
          ${summary.plannedDays}일 기준

        </small>

      </div>

      <div style="background:#151815;
        border-radius:10px;padding:13px">

        <small style="color:#9ca69c">

          실제 섭취 평균

        </small>

        <div style="font-size:24px;
          color:#b7f536;font-weight:800;
          margin-top:7px">

          ${fmt(
            summary.actualAverage.kcal,0
          )}

          <small style="font-size:11px">
            kcal
          </small>

        </div>

        <small style="color:#9ca69c">

          기록 확정
          ${summary.actualDays}일 기준

        </small>

      </div>

    </div>

    <div style="display:grid;
      grid-template-columns:
        repeat(3,minmax(0,1fr));
      gap:6px;margin-top:10px">

      ${[
        ["탄수화물","carbs",COLORS.carbs],
        ["단백질","protein",COLORS.protein],
        ["지방","fat",COLORS.fat]
      ].map(([label,key,color])=>`

        <div style="background:#151815;
          border-radius:10px;padding:11px 6px;
          text-align:center">

          <small style="color:${color}">

            ${label}

          </small>

          <div style="font-size:20px;
            font-weight:800;
            margin-top:7px">

            ${fmt(
              summary.actualAverage[key]
            )}

            <small style="font-size:10px">
              g
            </small>

          </div>

        </div>

      `).join("")}

    </div>

    <small style="display:block;
      font-size:11px;
      color:#9ca69c;line-height:1.7;
      margin-top:13px">

      실제 평균은 하루 식사 기록이
      확정된 날짜만 사용합니다.
      미기록 날짜와 영양 정보가 부족한
      날짜를 임의로 0으로 처리하지 않습니다.

    </small>

  </section>`;
}

/* NUTRITION ANALYSIS LINK */

function renderAnalysisLink(){
  return `

    <button type="button"
      data-diet-action="analysis"
      style="width:100%;
      display:flex;align-items:center;
      gap:12px;text-align:left;
      border:1px solid #526d29;
      border-radius:12px;
      background:#202420;
      color:inherit;
      padding:15px;
      margin:8px 0 18px">

      <span style="color:#b7f536">

        ${icon("chart",24)}

      </span>

      <div style="flex:1">

        <strong style="font-size:14px">

          식단 상세 분석

        </strong>

        <div style="color:#9ca69c;
          font-size:11px;margin-top:5px">

          섭취 칼로리 · 탄단지 · 스마트 코칭

        </div>

      </div>

      ${icon("right",17)}

    </button>`;
}

/* DAILY PAGE */

function renderDailyPage(){
  return `

    ${renderDateHeader()}

    ${renderNutritionSummary()}

    ${renderFreeMealNotice()}

    ${renderDailyMeals()}

    ${renderAnalysisLink()}

  `;
}

/* WEEKLY PAGE */

function renderWeeklyPage(){
  return `

    ${renderWeeklyNavigation()}

    ${renderWeeklyNutrition()}

    ${renderWeeklyMeals()}

    <div style="margin-bottom:15px">

      ${secondaryButton(
        "이번 주 미생성 식단 만들기",
        "ensure-week-plans"
      )}

    </div>

    ${renderAnalysisLink()}

  `;
}

/* MAIN SCREEN RENDERING */

function paint(){
  const root=getRoot();

  if(!root||!currentState){
    return;
  }

  let content="";

  switch(selectedTab){

    case "daily":

      content=renderDailyPage();

      break;

    case "weekly":

      content=renderWeeklyPage();

      break;

    case "inventory":

      content=renderInventoryPage();

      break;

    case "shopping":

      content=renderShoppingPage();

      break;

    default:

      selectedTab="daily";

      content=renderDailyPage();
  }

  root.innerHTML=`

    <div class="diet-page-content"
      style="width:100%;min-width:0">

      ${renderHeader()}

      ${renderTabs()}

      ${content}

      <div style="font-size:11px;
        color:#9ca69c;line-height:1.8;
        margin:18px 0 24px;
        text-align:center">

        추천 식단과 영양 정보는
        개인 관리를 위한 참고 자료입니다.

        <br>

        실제 제품의 영양 표시,
        알레르기 및 보관 조건을
        우선 확인해주세요.

      </div>

    </div>`;

  root.onclick=handleClick;

  root.onchange=handleChange;

  root.oninput=handleInput;
}

/* INVENTORY SEARCH INPUT */

function handleInput(event){
  const element=event.target;

  if(element.id===
     "diet-inventory-search"){

    inventorySearch=element.value;

    const target=document.getElementById(
      "diet-inventory-list"
    );

    if(target){

      target.innerHTML=
        renderInventoryList();
    }
  }
}

/* SHOPPING DATE INPUT */

function handleChange(event){
  const element=event.target;

  if(element.id===
     "diet-shopping-date"){

    const date=element.value;

    if(!validDate(date)||
       date<today()||
       date>END_DATE){

      notify(
        "장보기 날짜를 확인해주세요."
      );

      element.value=
        shoppingStartDate||today();

      return;
    }

    shoppingStartDate=date;

    shoppingList=null;

    paint();
  }
}

/* MAIN BUTTON ACTIONS */

async function handleClick(event){
  const element=event.target.closest(
    "[data-diet-action]"
  );

  if(!element||
     element.disabled||
     busy){
    return;
  }

  const action=
    element.dataset.dietAction;

  try{

    switch(action){

      case "tab":

        return setTab(
          element.dataset.tab
        );

      case "previous-day":

        return setDate(
          addDays(selectedDate,-1)
        );

      case "next-day":

        return setDate(
          addDays(selectedDate,1)
        );

      case "previous-week":

        return setDate(
          addDays(selectedDate,-7)
        );

      case "next-week":

        return setDate(
          addDays(selectedDate,7)
        );

      case "today":

        return setDate(today());

      case "calendar":

        return openCalendar();

      case "open-day":

        selectedTab="daily";

        return setDate(
          element.dataset.date
        );

      case "expand-meal":{

        const key=
          element.dataset.meal;

        if(expandedMeals.has(key)){

          expandedMeals.delete(key);

        }else{

          expandedMeals.add(key);
        }

        return paint();
      }

      case "actual-meal":

        return openActualMeal(
          element.dataset.meal
        );

      case "change-recipe":

        return openRecipeSelector(
          element.dataset.meal
        );

      case "toggle-meal":

        return toggleMeal(
          element.dataset.meal
        );

      case "confirm-day":

        return confirmDay();

      case "profile":

        return navigate(
          "profile",
          {tab:"nutrition"}
        );

      case "schedule":

        return navigate(
          "schedule",
          {
            date:selectedDate
          }
        );

      case "analysis":

        return navigate(
          "analysis",
          {
            date:selectedDate,
            tab:"diet"
          }
        );

      case "ensure-week-plans":{

        const dates=getWeekDates()
          .filter(date=>
            date>=today()
          );

        if(!dates.length){

          notify(
            "과거 식단은 새로 생성하지 않습니다."
          );

          return;
        }

        return saveDietAction(
          "ensurePlans",
          {
            startDate:dates[0],
            endDate:dates.at(-1)
          }
        );
      }

      default:

        return await
          handleInventoryShoppingAction(
            action,element
          );
    }

  }catch(error){

    notify(
      error.message||
      "식단 화면 처리 오류"
    );
  }
}

/* PAGE LOADING */

async function render(options={}){
  const root=getRoot();

  if(!root) return;

  const token=++renderToken;

  if(typeof options==="string"){

    options={
      date:options
    };
  }

  if(options.date){

    selectedDate=clampDate(
      options.date
    );
  }

  if(!selectedDate){

    selectedDate=clampDate(
      today()
    );
  }

  if(Object.hasOwn(
    TABS,options.tab||""
  )){

    selectedTab=options.tab;
  }

  if(options.mealType&&
     Object.hasOwn(
       MEAL_TYPES,
       options.mealType
     )){

    selectedMeal=
      options.mealType;

    selectedTab="daily";

    expandedMeals.add(
      selectedMeal
    );
  }

  try{

    let state=await loadState();

    if(token!==renderToken){
      return;
    }

    currentState=state;

    let plan=null;

    if(
      selectedTab==="daily"||
      selectedTab==="weekly"
    ){

      plan=await resolvePlan(
        selectedDate,state
      );

      state=await loadState();

      if(token!==renderToken){
        return;
      }

      currentState=state;

      plan=getSchedule(state)
        [selectedDate]||plan;

    }else{

      plan=getSchedule(state)
        [selectedDate]||null;
    }

    currentPlan=plan;

    currentTargets=
      getNutritionTargets(
        selectedDate,
        currentState,
        currentPlan
      );

    const profile=getProfile();

    if(!shoppingStartDate){

      shoppingStartDate=
        selectedDate<today()
          ?today():selectedDate;

      shoppingDays=[1,3,5,7].includes(
        Number(profile.shoppingInterval)
      )
        ?Number(profile.shoppingInterval)
        :3;
    }

    if(selectedTab==="shopping"&&
       shoppingList){

      buildShoppingList();
    }

    paint();

  }catch(error){

    if(token!==renderToken){
      return;
    }

    root.innerHTML=`

      <div class="card"
        style="padding:28px;
        text-align:center">

        <span style="color:#fbbf24">

          ${icon("warning",30)}

        </span>

        <h3 style="font-size:17px">

          식단 데이터 연결 확인

        </h3>

        <p style="color:#aab2aa;
          font-size:13px;line-height:1.7">

          ${esc(
            error.message||
            "식단 정보를 불러올 수 없습니다."
          )}

        </p>

        <button type="button"
          id="diet-retry-button"
          class="btn btn-primary">

          다시 시도

        </button>

      </div>`;

    document.getElementById(
      "diet-retry-button"
    )?.addEventListener(
      "click",()=>render()
    );
  }
}

/* INITIALIZATION */

async function init(options={}){
  if(options.adapter){

    configure(
      options.adapter
    );
  }

  return render(options);
}

/* PUBLIC STATE ACCESS */

function getSelectedDate(){
  return selectedDate||
    clampDate(today());
}

function getSelectedTab(){
  return selectedTab;
}

function getCurrentPlan(){
  return clone(currentPlan);
}

function getCurrentTargets(){
  return clone(currentTargets);
}

function getCurrentShoppingList(){
  return clone(shoppingList);
}

function getDailyNutrition(
  date,state=currentState||{}
){
  const schedule=getSchedule(
    state
  );

  const plan=schedule[date]||
    null;

  return {

    date,

    target:getNutritionTargets(
      date,state,plan
    ),

    actual:summarizeNutrition(
      plan,"actual"
    ),

    planned:summarizeNutrition(
      plan,"planned"
    ),

    confirmed:
      plan?.dayConfirmed===true
  };
}

/* PERIOD NUTRITION RECORDS */

function getNutritionRecords(
  startDate,
  endDate,
  state=currentState||{}
){
  if(!validDate(startDate)||
     !validDate(endDate)||
     startDate>endDate){

    return [];
  }

  const schedule=getSchedule(state);

  return Object.values(schedule)
    .filter(plan=>
      plan.date>=startDate&&
      plan.date<=endDate&&
      plan.date<=today()
    )
    .sort((a,b)=>
      a.date.localeCompare(b.date)
    )
    .map(plan=>{

      return {

        date:plan.date,

        target:getNutritionTargets(
          plan.date,state,plan
        ),

        actual:summarizeNutrition(
          plan,"actual"
        ),

        planned:summarizeNutrition(
          plan,"planned"
        ),

        confirmed:
          plan.dayConfirmed===true,

        freeMeal:
          plan.freeMeal===true,

        freeMeals:
          clone(plan.freeMeals||[])
      };
    });
}

/* PERIOD NUTRITION ANALYSIS */

function summarizeNutritionPeriod(
  startDate,
  endDate,
  state=currentState||{}
){
  const records=getNutritionRecords(
    startDate,endDate,state
  );

  const complete=records.filter(
    item=>item.actual.complete
  );

  const average={};

  for(const key of NUTRIENTS){

    average[key]=complete.length
      ?round(
        complete.reduce(
          (sum,item)=>
            sum+item.actual[key],0
        )/complete.length,1
      )
      :null;
  }

  const comparable=complete.filter(
    item=>num(item.target?.kcal)>0
  );

  const calorieDifference=
    comparable.length
      ?round(
        comparable.reduce(
          (sum,item)=>
            sum+
            item.actual.kcal-
            item.target.kcal,
          0
        )/comparable.length,1
      )
      :null;

  return {

    startDate,

    endDate,

    records,

    recordedDays:records.filter(
      item=>item.actual.knownMeals>0
    ).length,

    completeDays:complete.length,

    average,

    calorieDifference,

    freeMealDays:records.filter(
      item=>item.freeMeal
    ).length
  };
}

/* REFRESH AFTER EXTERNAL RECORD CHANGE */

async function refresh(options={}){
  return render(options);
}

/* PAGE CLEANUP */

function destroy(){
  renderToken++;

  closeModal();

  actualDraft=null;

  actualMealType=null;

  foodSearch="";
}

/* MODULE SELF CHECK */

function validate(){
  const errors=[];

  if(!window.SMART_COACH){

    errors.push(
      "SMART_COACH 연결 오류"
    );
  }

  if(!window.SMART_PLAN){

    errors.push(
      "SMART_PLAN 연결 오류"
    );
  }

  if(!window.FOOD_DATA){

    errors.push(
      "FOOD_DATA 연결 오류"
    );
  }

  if(!window.RECIPE_DATA){

    errors.push(
      "RECIPE_DATA 연결 오류"
    );
  }

  if(errors.length){

    return {
      valid:false,
      errors,
      version:VERSION
    };
  }

  if(num("")!==null){

    errors.push(
      "미입력 숫자 처리 오류"
    );
  }

  const normalized=
    normalizeNutrition({

      kcal:500,
      protein:30,
      carbs:60,
      fat:15,

      complete:true

    });

  if(normalized?.kcal!==500){

    errors.push(
      "영양 데이터 정규화 오류"
    );
  }

  const incomplete=
    normalizeNutrition({

      kcal:500,
      protein:null,
      carbs:null,
      fat:null,

      complete:false

    });

  if(incomplete!==null){

    errors.push(
      "불완전 영양 데이터 처리 오류"
    );
  }

  const expired=getExpiryStatus(
    {
      expiryDate:"2026-12-01"
    },
    "2026-12-03"
  );

  if(expired.status!=="expired"){

    errors.push(
      "소비기한 판정 오류"
    );
  }

  const urgent=getExpiryStatus(
    {
      expiryDate:"2026-12-05"
    },
    "2026-12-03"
  );

  if(urgent.status!=="urgent"){

    errors.push(
      "소비기한 임박 판정 오류"
    );
  }

  const foods=getFoodCatalog();

  const recipes=getRecipeCatalog();

  if(!foods.length){

    errors.push(
      "식재료 데이터 확인 필요"
    );
  }

  if(!recipes.length){

    errors.push(
      "레시피 데이터 확인 필요"
    );
  }

  return {

    version:VERSION,

    valid:errors.length===0,

    errors,

    foodCount:foods.length,

    recipeCount:recipes.length
  };
}

/* PUBLIC API */

return Object.freeze({

  VERSION,

  COLORS,

  MEAL_TYPES,

  TABS,

  STORAGE_TYPES,

  INVENTORY_CATEGORIES,

  NUTRIENTS,

  configure,

  init,

  render,

  refresh,

  destroy,

  setDate,

  setTab,

  getSelectedDate,

  getSelectedTab,

  getCurrentPlan,

  getCurrentTargets,

  getCurrentShoppingList,

  getFoodCatalog,

  getFood,

  searchFoods,

  normalizeFoodName,

  getRecipeCatalog,

  getRecipe,

  getRecipeCandidates,

  getMealName,

  getIngredients,

  normalizeIngredient,

  getNutrition100,

  calculateIngredientNutrition,

  calculateIngredientsNutrition,

  getNutritionTargets,

  normalizeNutrition,

  getPlannedNutrition,

  getActualNutrition,

  summarizeNutrition,

  getDailyNutrition,

  getWeeklyNutrition,

  getNutritionRecords,

  summarizeNutritionPeriod,

  getInventoryRecords,

  getExpiryStatus,

  getUsableInventory,

  getStorageAdvice,

  buildShoppingList,

  openCalendar,

  closeModal,

  openActualMeal,

  openInventoryEditor,

  openRecipeSelector,

  validate

});

})();

window.DietPage=window.DIET;

window.DIET_PAGE=window.DIET;

/* END PART 4/4 */
/* END OF DIET.JS */
