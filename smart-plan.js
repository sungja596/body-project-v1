/* BODY PROJECT V1.0 - SMART PLAN */
"use strict";

window.SMART_PLAN = (() => {

const VERSION = 1;
const START_DATE = "2026-12-01";
const END_DATE = "2027-12-31";

const ROUTINES = {
  A:{id:"A",name:"PUSH",ko:"가슴·어깨·삼두",color:"#b7f536"},
  B:{id:"B",name:"PULL",ko:"등·이두",color:"#60a5fa"},
  C:{id:"C",name:"LEGS",ko:"하체·복근",color:"#a78bfa"},
  R:{id:"R",name:"REST",ko:"휴식",color:"#8b928b"}
};

const EVENT_TYPES = {
  dinner:"회식",
  date:"데이트",
  overtime:"야근",
  travel:"여행",
  appointment:"개인 약속",
  shopping:"장보기",
  other:"기타"
};

const DEFAULTS = {
  wakeTime:"07:00",
  bedTime:"23:30",
  workStart:"09:30",
  workEnd:"18:30",
  lunchTime:"12:00",
  morningWorkoutTime:"07:30",
  eveningWorkoutTime:"19:30",
  breakfastTime:"08:15",
  dinnerTime:"21:00",
  snackTime:"16:00",
  freeMealDay:6,
  freeMealType:"dinner",
  shoppingInterval:3,
  morningCardio:true,
  eveningCardio:true,
  snackEnabled:true,
  autoNutrition:true,
  autoTraining:true,
  autoCardio:true,
  prioritizeInventory:true
};

const PHASES = {
  adaptation:{
    id:"adaptation",name:"적응 단계",
    days:3,exercises:4,sets:2,
    minReps:8,maxReps:12,
    amMinutes:20,pmMinutes:10
  },
  development:{
    id:"development",name:"발전 단계",
    days:4,exercises:5,sets:3,
    minReps:8,maxReps:15,
    amMinutes:25,pmMinutes:15
  },
  continuous:{
    id:"continuous",name:"순환 훈련 단계",
    days:5,exercises:5,sets:3,
    minReps:8,maxReps:15,
    amMinutes:30,pmMinutes:15
  },
  recovery:{
    id:"recovery",name:"회복 단계",
    days:0,exercises:0,sets:0,
    minReps:8,maxReps:12,
    amMinutes:0,pmMinutes:0
  }
};

/* COMMON UTILITIES */

function coach(){
  if(!window.SMART_COACH)
    throw new Error("SMART_COACH 연결 오류");
  return window.SMART_COACH;
}

function recipes(){
  if(!window.RECIPE_DATA)
    throw new Error("RECIPE_DATA 연결 오류");
  return window.RECIPE_DATA;
}

function clone(value){
  return value===undefined
    ?undefined:JSON.parse(JSON.stringify(value));
}

function today(){return coach().today();}
function addDays(date,days){return coach().addDays(date,days);}
function daysBetween(a,b){return coach().daysBetween(a,b);}
function validDate(date){return coach().validDate(date);}

function round(value,digits=1){
  return coach().round(value,digits);
}

function clamp(value,min,max){
  return Math.max(min,Math.min(max,value));
}

function weekday(date){
  return new Date(date+"T00:00:00Z").getUTCDay();
}

function uid(){
  if(window.DB&&typeof DB.uid==="function")
    return DB.uid();
  return globalThis.crypto?.randomUUID?.()||
    Date.now()+"_"+Math.random().toString(36).slice(2);
}

function values(data){
  return Array.isArray(data)
    ?data:Object.values(data||{});
}

function dateMap(data){
  if(!Array.isArray(data)) return clone(data||{});
  return Object.fromEntries(
    data.filter(i=>validDate(i.date))
      .map(i=>[i.date,clone(i)])
  );
}

function dateRange(start,end){
  if(!validDate(start)||!validDate(end)||start>end)
    return [];
  const result=[];
  let date=start;
  while(date<=end&&result.length<1000){
    result.push(date);
    date=addDays(date,1);
  }
  return result;
}

function validTime(time){
  return typeof time==="string"&&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}

function timeMinutes(time){
  if(!validTime(time)) return null;
  const [h,m]=time.split(":").map(Number);
  return h*60+m;
}

function addMinutes(time,minutes){
  const base=timeMinutes(time);
  if(base===null) return null;
  const value=clamp(base+minutes,0,1439);
  return String(Math.floor(value/60)).padStart(2,"0")+
    ":"+String(value%60).padStart(2,"0");
}

/* PERSONAL SETTINGS */

function normalizeProfile(profile={}){
  const p={...DEFAULTS,...clone(profile)};

  for(const key of [
    "wakeTime","bedTime","workStart","workEnd",
    "lunchTime","morningWorkoutTime",
    "eveningWorkoutTime","breakfastTime",
    "dinnerTime","snackTime"
  ]){
    if(!validTime(p[key])) p[key]=DEFAULTS[key];
  }

  p.startDate=validDate(p.startDate)
    ?p.startDate:START_DATE;

  p.goalDate=validDate(p.goalDate)
    ?p.goalDate:"2027-05-31";

  p.trainingPhase=PHASES[p.trainingPhase]
    ?p.trainingPhase:"adaptation";

  p.trainingMode=p.trainingMode||"auto";
  p.trainingLocation=p.trainingLocation||"gym";

  p.availableDays=Array.isArray(p.availableDays)
    ?p.availableDays:[0,1,2,3,4,5,6];

  p.morningAvailableDays=
    Array.isArray(p.morningAvailableDays)
      ?p.morningAvailableDays:p.availableDays;

  p.eveningAvailableDays=
    Array.isArray(p.eveningAvailableDays)
      ?p.eveningAvailableDays:p.availableDays;

  p.shoppingInterval=clamp(
    Math.round(Number(p.shoppingInterval)||3),1,7
  );

  p.freeMealEnabled=p.freeMealEnabled!==false;

  p.freeMealDay=Number.isInteger(Number(p.freeMealDay))
    ?clamp(Number(p.freeMealDay),0,6):6;

  if(!["breakfast","lunch","dinner"]
    .includes(p.freeMealType)){
    p.freeMealType="dinner";
  }

  p.excludedFoods=Array.isArray(p.excludedFoods)
    ?p.excludedFoods:[];

  p.allergies=Array.isArray(p.allergies)
    ?p.allergies:[];

  p.excludedExercises=Array.isArray(p.excludedExercises)
    ?p.excludedExercises:[];

  p.equipment=Array.isArray(p.equipment)
    ?p.equipment:[];

  p.cuisine=p.cuisine||"korean_japanese";

  return p;
}

/* PERSONAL EVENT MANAGEMENT */

function normalizeEvent(event={}){
  const start=event.startDate||event.date;
  const end=event.endDate||start;

  if(!validDate(start)||!validDate(end)||end<start)
    throw new Error("개인 일정 날짜를 확인해주세요.");

  const type=EVENT_TYPES[event.type]
    ?event.type:"other";

  const allDay=event.allDay===true||
    type==="travel";

  const startTime=validTime(event.startTime)
    ?event.startTime:null;

  const endTime=validTime(event.endTime)
    ?event.endTime:null;

  if(!allDay&&startTime&&endTime&&
     start===end&&startTime>=endTime){
    throw new Error("일정 종료시간을 확인해주세요.");
  }

  const impact=event.impact||{};

  return {
    id:event.id||uid(),
    type,
    title:String(event.title||EVENT_TYPES[type]),
    startDate:start,
    endDate:end,
    startTime,
    endTime,
    allDay,
    impact:{
      morning:impact.morning??(type==="travel"),
      evening:impact.evening??
        ["travel","dinner","date","overtime"].includes(type),
      strength:impact.strength??
        ["travel","dinner","date","overtime"].includes(type),
      meals:Array.isArray(impact.meals)
        ?impact.meals.filter(i=>
          ["breakfast","lunch","dinner","snack"].includes(i)
        ):[],
      freeMeal:impact.freeMeal===true,
      shopping:impact.shopping===true||
        type==="shopping"
    },
    memo:String(event.memo||""),
    updatedAt:new Date().toISOString()
  };
}

function getEventsForDate(events,date){
  return values(events).filter(event=>{
    const start=event.startDate||event.date;
    const end=event.endDate||start;
    return validDate(start)&&validDate(end)&&
      start<=date&&end>=date;
  }).map(normalizeEvent);
}

function overlaps(event,start,end){
  if(event.allDay) return true;

  if(!event.startTime||!event.endTime)
    return true;

  const a=timeMinutes(event.startTime);
  const b=timeMinutes(event.endTime);
  const c=timeMinutes(start);
  const d=timeMinutes(end);

  return a<d&&b>c;
}

function getEventImpact(events,date,profile={}){
  const p=normalizeProfile(profile);
  const items=getEventsForDate(events,date);

  const result={
    morning:false,
    evening:false,
    strength:false,
    meals:[],
    freeMeal:false,
    shopping:false,
    events:items
  };

  for(const event of items){
    const impact=event.impact;

    if(impact.morning&&overlaps(
      event,p.morningWorkoutTime,
      addMinutes(p.morningWorkoutTime,45)
    )) result.morning=true;

    if(overlaps(
      event,p.eveningWorkoutTime,
      addMinutes(p.eveningWorkoutTime,90)
    )){
      if(impact.evening) result.evening=true;
      if(impact.strength) result.strength=true;
    }

    if(event.allDay){
      result.morning ||= impact.morning;
      result.evening ||= impact.evening;
      result.strength ||= impact.strength;
    }

    result.meals.push(...impact.meals);
    result.freeMeal ||= impact.freeMeal;
    result.shopping ||= impact.shopping;
  }

  result.meals=[...new Set(result.meals)];
  return result;
}

/* EXERCISE DATABASE ADAPTER */

function getExerciseCatalog(){
  const source=window.EXERCISE_DATA;

  if(!source) return [];

  if(Array.isArray(source)) return clone(source);

  for(const key of ["EXERCISES","exercises","ITEMS"]){
    if(Array.isArray(source[key]))
      return clone(source[key]);
    if(source[key]&&typeof source[key]==="object")
      return clone(Object.values(source[key]));
  }

  if(typeof source.getAll==="function"){
    const result=source.getAll();
    if(Array.isArray(result)) return clone(result);
  }

  if(source.BY_ID)
    return clone(Object.values(source.BY_ID));

  return [];
}

function getExerciseId(item){
  return item.exerciseId||item.id||null;
}

function getExerciseName(item){
  if(typeof item.name==="string"){
    return {
      ko:item.name,
      ja:item.nameJa||"",
      en:item.nameEn||""
    };
  }

  return {
    ko:item.name?.ko||item.nameKo||item.ko||item.id,
    ja:item.name?.ja||item.nameJa||item.ja||"",
    en:item.name?.en||item.nameEn||item.en||""
  };
}

function getPrimaryMuscles(item){
  const muscles=item.primaryMuscles??
    item.muscles?.primary??
    item.targetMuscles??
    item.muscles??[];

  return (Array.isArray(muscles)?muscles:[muscles])
    .map(m=>typeof m==="string"
      ?m:m?.id||m?.name||"")
    .filter(Boolean);
}

function getExerciseRoutine(item){
  const explicit=String(
    item.routine??item.split??
    item.workoutType??item.category??""
  ).toUpperCase();

  if(["A","PUSH"].includes(explicit)) return "A";
  if(["B","PULL"].includes(explicit)) return "B";
  if(["C","LEGS","LEG"].includes(explicit)) return "C";

  const muscles=getPrimaryMuscles(item)
    .join(" ").toLowerCase();

  if(/quadriceps|hamstring|glute|calf|calves|legs|abs|core|하체|허벅지|복근/.test(muscles))
    return "C";

  if(/back|lat|biceps|rear_delt|traps|등|광배|이두/.test(muscles))
    return "B";

  if(/chest|shoulder|delts|triceps|가슴|어깨|삼두/.test(muscles))
    return "A";

  return null;
}

function isExerciseAllowed(item,profile={}){
  const p=normalizeProfile(profile);
  const id=getExerciseId(item);

  if(!id||p.excludedExercises.includes(id))
    return false;

  const equipment=Array.isArray(item.equipment)
    ?item.equipment:[item.equipment].filter(Boolean);

  if(p.equipment.length&&equipment.length){
    const matched=equipment.some(value=>
      p.equipment.includes(value)||
      ["bodyweight","none"].includes(value)
    );
    if(!matched) return false;
  }

  if(p.trainingLocation==="home"&&
     equipment.some(value=>
       /machine|cable|smith/i.test(String(value))
     )) return false;

  const excludedMuscles=
    p.excludedMuscles||[];

  if(getPrimaryMuscles(item).some(
    muscle=>excludedMuscles.includes(muscle)
  )) return false;

  return true;
}

function getRoutineExercises(routine,profile={},phase){
  if(routine==="R") return [];

  const p=normalizeProfile(profile);
  const settings=PHASES[phase||p.trainingPhase]||
    PHASES.adaptation;

  const catalog=getExerciseCatalog().filter(item=>
    getExerciseRoutine(item)===routine&&
    isExerciseAllowed(item,p)
  );

  catalog.sort((a,b)=>{
    const score=item=>{
      let result=0;
      if(item.compound===true) result-=5;
      if(item.difficulty==="beginner") result-=3;
      if(item.difficulty==="advanced") result+=10;
      if(/machine/i.test(String(item.equipment)))
        result-=2;
      return result;
    };
    return score(a)-score(b);
  });

  const result=[];
  const ids=new Set();
  const muscles=new Map();

  for(const item of catalog){
    if(result.length>=settings.exercises) break;

    const id=getExerciseId(item);
    const primary=getPrimaryMuscles(item)[0]||"unknown";

    if(ids.has(id)||(muscles.get(primary)||0)>=2)
      continue;

    result.push(item);
    ids.add(id);
    muscles.set(primary,(muscles.get(primary)||0)+1);
  }

  for(const item of catalog){
    if(result.length>=settings.exercises) break;
    const id=getExerciseId(item);
    if(ids.has(id)) continue;
    result.push(item);
    ids.add(id);
  }

  return result;
}

/* TRAINING PHASE */

function getTrainingPhase(profile={},analysis={}){
  const p=normalizeProfile(profile);

  if(analysis.recovery?.status==="recovery"||
     analysis.recovery?.currentSymptoms){
    return clone(PHASES.recovery);
  }

  return clone(
    PHASES[p.trainingPhase]||PHASES.adaptation
  );
}

function phaseRecommendation(profile,analysis){
  return coach().recommendTrainingPhase(
    profile,analysis
  );
}

/* ROUTINE ROTATION */

function nextRoutine(routine){
  return {A:"B",B:"C",C:"A",R:"A"}[routine]||"A";
}

function mondayOf(date){
  return addDays(date,-((weekday(date)+6)%7));
}

function hasCompletedStrength(plan){
  if(!plan) return false;

  if(plan.strength?.completed===true)
    return true;

  const exercises=plan.strength?.exercises||[];

  return exercises.length>0&&
    exercises.every(exercise=>
      exercise.completed===true||
      (
        Array.isArray(exercise.sets)&&
        exercise.sets.length>0&&
        exercise.sets.every(set=>set.completed===true)
      )
    );
}

function hasActualRecords(plan){
  if(!plan) return false;

  if(plan.completed===true||
     plan.strength?.completed===true||
     plan.cardio?.am?.completed===true||
     plan.cardio?.pm?.completed===true)
    return true;

  if((plan.strength?.exercises||[]).some(
    exercise=>exercise.completed===true||
      (exercise.sets||[]).some(set=>
        set.completed===true||
        set.actualWeight!=null||
        set.actualReps!=null
      )
  )) return true;

  return values(plan.meals).some(meal=>
    meal.completed===true||
    meal.actualNutrition!=null||
    meal.actualIngredients!=null||
    meal.skipped===true
  );
}

function isProtected(plan,date=today()){
  return Boolean(plan&&(
    plan.date<date||
    plan.locked===true||
    hasActualRecords(plan)
  ));
}

function createRotationContext(
  existing={},start=START_DATE
){
  const prior=values(existing)
    .filter(item=>validDate(item.date)&&
      item.date<start)
    .sort((a,b)=>a.date.localeCompare(b.date));

  let next="A";
  let streak=0;
  const weekCounts={};

  for(const day of prior){
    const routine=day.routine;

    if(["A","B","C"].includes(routine)){
      next=nextRoutine(routine);
      streak++;
      const week=mondayOf(day.date);
      weekCounts[week]=(weekCounts[week]||0)+1;
    }else{
      streak=0;
    }
  }

  return {
    next,
    streak,
    weekCounts,
    lastDate:prior.at(-1)?.date||null
  };
}

function selectRoutine(date,profile,phase,impact,context){
  const p=normalizeProfile(profile);
  const day=weekday(date);

  if(phase.id==="recovery") return "R";

  if(!p.availableDays.includes(day)||
     !p.eveningAvailableDays.includes(day)||
     impact.strength||
     p.eveningWorkout===false)
    return "R";

  const week=mondayOf(date);
  const count=context.weekCounts[week]||0;

  if(count>=phase.days) return "R";

  if(phase.id==="adaptation"){
    if(context.streak>=1) return "R";
  }else if(phase.id==="development"){
    if(context.streak>=2) return "R";
  }else if(context.streak>=3){
    return "R";
  }

  return context.next;
}

function advanceRotation(context,routine,date){
  if(["A","B","C"].includes(routine)){
    context.next=nextRoutine(routine);
    context.streak++;
    const week=mondayOf(date);
    context.weekCounts[week]=
      (context.weekCounts[week]||0)+1;
  }else{
    context.streak=0;
  }

  context.lastDate=date;
}

/* CARDIO PLAN */

function createCardioPlan(
  period,routine,profile,phase,impact,analysis={}
){
  const p=normalizeProfile(profile);

  const am=period==="am";
  const rest=routine==="R";
  const legs=routine==="C";

  const enabled=am?p.morningCardio:p.eveningCardio;

  const date=analysis.date||today();

  const days=am
    ?p.morningAvailableDays:p.eveningAvailableDays;

  const blocked=am?impact.morning:impact.evening;

  let minutes=am?phase.amMinutes:phase.pmMinutes;

  let incline=phase.id==="adaptation"?2:3;
  let speed=4.5;

  if(legs){
    minutes=Math.min(minutes,15);
    incline=0;
    speed=4;
  }

  if(rest){
    minutes=am?15:0;
    incline=0;
    speed=4;
  }

  if(phase.id==="recovery"||
     analysis.recovery?.currentSymptoms||
     p.fullRestDay===true&&rest){
    minutes=0;
  }

  if(!enabled||blocked||
     !days.includes(weekday(date))){
    minutes=0;
  }

  if(p.cardioType==="bike") incline=null;

  const type=p.cardioType||"treadmill";

  return {
    period,
    type,
    name:am?"아침 유산소":"저녁 유산소",
    time:am?p.morningWorkoutTime:
      addMinutes(p.eveningWorkoutTime,
        rest?0:60),
    planned:minutes>0,
    optional:rest||legs,
    plannedMinutes:minutes,
    plannedSpeed:type==="treadmill"?speed:null,
    plannedIncline:type==="treadmill"?incline:null,
    actualMinutes:null,
    actualSpeed:null,
    actualIncline:null,
    completed:false,
    intensity:rest||legs?"light":"moderate",
    note:minutes>0
      ?"대화가 가능한 강도에서 진행하고 몸 상태에 따라 낮추세요."
      :"휴식 또는 개인 일정 반영"
  };
}

/* STRENGTH WORKOUT PLAN */

function createStrengthPlan(
  routine,profile,phase,analysis={},history=[]
){
  const p=normalizeProfile(profile);

  if(routine==="R"){
    return {
      routine:"R",
      name:"REST",
      planned:false,
      completed:false,
      exercises:[],
      estimatedMinutes:0
    };
  }

  const selected=getRoutineExercises(
    routine,p,phase.id
  );

  const exercises=selected.map(item=>{
    const id=getExerciseId(item);

    const settings={
      minReps:phase.minReps,
      maxReps:phase.maxReps,
      targetSets:phase.sets,
      increment:item.weightIncrement??
        item.increment??null,
      bodyweight:
        item.equipment==="bodyweight"
    };

    const recommendation=
      coach().buildLoadRecommendations(
        [id],history,
        analysis.recovery||{},
        {
          date:analysis.date||today(),
          exerciseSettings:{[id]:settings}
        }
      )[id];

    let recommendedWeight=
      recommendation.recommendedWeight;

    if(recommendation.action==="stop_review")
      recommendedWeight=null;

    const restSeconds=Number(
      item.restSeconds??
      item.recommendedRestSeconds??90
    )||90;

    const sets=Array.from(
      {length:phase.sets},
      (_,index)=>({
        id:id+"_set_"+(index+1),
        number:index+1,
        plannedWeight:recommendedWeight,
        plannedReps:phase.maxReps,
        weight:null,
        reps:null,
        actualWeight:null,
        actualReps:null,
        completed:false,
        difficulty:null
      })
    );

    return {
      exerciseId:id,
      name:getExerciseName(item),
      primaryMuscles:getPrimaryMuscles(item),
      recommendedWeight,
      recommendation,
      recommendedSets:phase.sets,
      minReps:phase.minReps,
      maxReps:phase.maxReps,
      restSeconds,
      sets,
      completed:false,
      difficulty:null,
      pain:false,
      reviewRequired:
        recommendation.action==="stop_review"
    };
  });

  return {
    routine,
    name:ROUTINES[routine].name,
    time:p.eveningWorkoutTime,
    planned:exercises.length>0,
    completed:false,
    exercises,
    estimatedMinutes:exercises.length*phase.sets*3+10,
    warning:exercises.length<phase.exercises
      ?"사용 가능한 운동 데이터 또는 기구 설정 확인 필요"
      :null
  };
}

/* FREE MEAL AND SHOPPING */

function getFreeMeals(date,profile,impact,override={}){
  const p=normalizeProfile(profile);

  if(override.freeMeal===false) return [];

  if(Array.isArray(override.freeMeals))
    return [...new Set(override.freeMeals)];

  if(override.freeMeal===true||impact.freeMeal)
    return [p.freeMealType];

  if(p.freeMealEnabled&&weekday(date)===p.freeMealDay)
    return [p.freeMealType];

  return [];
}

function isShoppingDay(date,profile,impact,override={}){
  const p=normalizeProfile(profile);

  if(typeof override.shopping==="boolean")
    return override.shopping;

  if(impact.shopping) return true;

  const base=validDate(p.shoppingStartDate)
    ?p.shoppingStartDate:p.startDate;

  const elapsed=daysBetween(base,date);

  return elapsed!==null&&elapsed>=0&&
    elapsed%p.shoppingInterval===0;
}

/* DAILY NUTRITION PLAN */

function createMealPlan(
  date,profile,analysis={},options={}
){
  const p=normalizeProfile(profile);

  const targets=options.target||
    analysis.nutritionTargets||
    coach().calculateNutritionTargets(
      p,p.currentWeight??p.startWeight
    );

  if(!targets.complete&&
     !(Number.isFinite(targets.kcal)&&targets.kcal>0)){
    return {
      date,
      meals:{},
      nutrition:null,
      warning:"개인 신체 정보 입력 필요",
      remainingInventory:clone(options.inventory||{})
    };
  }

  const mealPlan=recipes().buildDailyMealPlan({
    date,
    target:{
      kcal:targets.kcal,
      protein:targets.protein,
      carbs:targets.carbs,
      fat:targets.fat
    },
    inventory:options.inventory||{},
    customFoods:options.customFoods||{},
    customRecipes:options.customRecipes||{},
    recentRecipeIds:options.recentRecipeIds||[],
    recentProteins:options.recentProteins||[],
    freeMeals:options.freeMeals||[],
    snackEnabled:p.snackEnabled,
    prioritizeInventory:p.prioritizeInventory,
    allergies:p.allergies,
    excludedFoods:p.excludedFoods,
    cuisine:p.cuisine,
    maxMinutes:p.maxCookingMinutes||60
  });

  const times={
    breakfast:p.breakfastTime,
    lunch:p.lunchTime,
    dinner:p.dinnerTime,
    snack:p.snackTime
  };

  for(const [key,meal] of Object.entries(mealPlan.meals)){
    meal.time=times[key];
    meal.actualNutrition=null;
    meal.actualIngredients=null;
    meal.completed=false;
    meal.skipped=false;

    if((options.externalMeals||[]).includes(key)&&
       !meal.freeMeal){
      meal.name={ko:"개인 일정 식사",ja:"外食・個人予定"};
      meal.externalMeal=true;
      meal.recipeId=null;
      meal.ingredients=[];
      meal.instructions=[];
      meal.nutrition=null;
    }
  }

  mealPlan.nutrition=
    recipes().calculateDailyNutrition(mealPlan.meals);

  return mealPlan;
}

/* DAILY SCHEDULE */

function createTimeline(plan){
  const result=[];

  const am=plan.cardio?.am;
  const pm=plan.cardio?.pm;

  if(am?.planned){
    result.push({
      id:"cardio_am",type:"cardio",
      period:"am",time:am.time,
      title:"아침 유산소",data:am
    });
  }

  for(const [key,meal] of Object.entries(plan.meals||{})){
    result.push({
      id:"meal_"+key,
      type:"meal",
      mealType:key,
      time:meal.time,
      title:recipes().MEAL_TYPES[key]||key,
      data:meal
    });
  }

  if(plan.strength?.planned){
    result.push({
      id:"strength",
      type:"strength",
      time:plan.strength.time,
      title:"근력운동 · "+plan.strength.name,
      data:plan.strength
    });
  }

  if(pm?.planned){
    result.push({
      id:"cardio_pm",type:"cardio",
      period:"pm",time:pm.time,
      title:"저녁 유산소",data:pm
    });
  }

  if(plan.shopping){
    result.push({
      id:"shopping",type:"shopping",
      time:null,title:"장보기"
    });
  }

  for(const event of plan.events||[]){
    result.push({
      id:event.id,
      type:"event",
      time:event.startTime,
      title:event.title,
      data:event
    });
  }

  return result.sort((a,b)=>
    (a.time||"99:99").localeCompare(b.time||"99:99")
  );
}

/* BUILD SINGLE DAY */

function createDayPlan(date,profile={},options={}){
  if(!validDate(date)) throw new Error("날짜 오류");

  const p=normalizeProfile(profile);
  const analysis={...options.analysis,date};

  const phase=getTrainingPhase(p,analysis);

  const context=options.context||
    createRotationContext(options.existing,date);

  const impact=getEventImpact(
    options.events||{},date,p
  );

  const override=options.override||{};

  let routine=selectRoutine(
    date,p,phase,impact,context
  );

  if(ROUTINES[override.routine]&&
     phase.id!=="recovery"&&
     !impact.strength){
    routine=override.routine;
  }

  const strength=createStrengthPlan(
    routine,p,phase,analysis,
    options.exerciseRecords||[]
  );

  const cardio={
    am:createCardioPlan(
      "am",routine,p,phase,impact,analysis
    ),
    pm:createCardioPlan(
      "pm",routine,p,phase,impact,analysis
    )
  };

  if(strength.planned){
    cardio.pm.time=addMinutes(
      strength.time,strength.estimatedMinutes
    );
  }

  const freeMeals=getFreeMeals(
    date,p,impact,override
  );

  const mealPlan=createMealPlan(
    date,p,analysis,{
      ...options,
      freeMeals,
      externalMeals:impact.meals
    }
  );

  const plan={
    id:"plan_"+date,
    date,
    routine,
    routineInfo:clone(ROUTINES[routine]),
    phase:phase.id,
    phaseName:phase.name,
    strength,
    cardio,
    meals:mealPlan.meals,
    nutrition:mealPlan.nutrition,
    target:mealPlan.target||
      analysis.nutritionTargets||null,
    freeMeal:freeMeals.length>0,
    freeMeals,
    shopping:isShoppingDay(
      date,p,impact,override
    ),
    events:impact.events,
    impact,
    locked:false,
    completed:false,
    dayConfirmed:false,
    manualOverride:clone(override),
    generatedAt:new Date().toISOString()
  };

  plan.timeline=createTimeline(plan);

  advanceRotation(context,routine,date);

  return {
    plan,
    remainingInventory:mealPlan.remainingInventory||
      clone(options.inventory||{})
  };
}

/* MULTI-DAY PLAN GENERATION */

function generatePlans(options={}){
  const p=normalizeProfile(options.profile);

  const start=options.startDate||
    today();

  const end=options.endDate||
    addDays(start,6);

  if(!validDate(start)||!validDate(end)||start>end)
    throw new Error("계획 기간을 확인해주세요.");

  const reference=options.referenceDate||today();

  const existing=dateMap(options.existing||
    options.schedule||{});

  const result=clone(existing);

  const dates=dateRange(start,end);

  const context=createRotationContext(
    existing,start
  );

  const changedDates=[];
  const preservedDates=[];

  let inventory=clone(options.inventory||{});

  const recentRecipeIds=[
    ...(options.recentRecipeIds||[])
  ];

  const recentProteins=[
    ...(options.recentProteins||[])
  ];

  for(const date of dates){

    const old=existing[date];

    if(date<reference||
       isProtected(old,reference)){
      if(old){
        result[date]=clone(old);
        advanceRotation(
          context,old.routine||"R",date
        );
      }
      preservedDates.push(date);
      continue;
    }

    const override={
      ...(old?.manualOverride||{}),
      ...(options.overrides?.[date]||{})
    };

    const generated=createDayPlan(
      date,p,{
        ...options,
        context,
        existing,
        override,
        inventory,
        recentRecipeIds:recentRecipeIds.slice(-28),
        recentProteins:recentProteins.slice(-14)
      }
    );

    result[date]=generated.plan;
    changedDates.push(date);

    inventory=generated.remainingInventory;

    for(const meal of values(generated.plan.meals)){
      if(meal.recipeId)
        recentRecipeIds.push(meal.recipeId);
      if(meal.mainProtein)
        recentProteins.push(meal.mainProtein);
    }
  }

  return {
    plans:result,
    schedule:result,
    changedDates,
    preservedDates,
    remainingInventory:inventory,
    startDate:start,
    endDate:end
  };
}

/* WEEK AND MONTH PLANS */

function generateWeeklyPlan(options={}){
  const start=options.startDate||today();

  return generatePlans({
    ...options,
    startDate:start,
    endDate:addDays(start,6)
  });
}

function monthBounds(month){
  if(!/^\d{4}-\d{2}$/.test(month))
    throw new Error("월 선택 오류");

  const first=month+"-01";

  if(!validDate(first))
    throw new Error("월 선택 오류");

  const d=new Date(first+"T00:00:00Z");
  d.setUTCMonth(d.getUTCMonth()+1);
  d.setUTCDate(0);

  return {
    start:first,
    end:d.toISOString().slice(0,10)
  };
}

function generateMonthlyPlan(month,options={}){
  const bounds=monthBounds(month);

  return generatePlans({
    ...options,
    startDate:bounds.start,
    endDate:bounds.end
  });
}

/* MONTHLY SUMMARY */

function getMonthlySummary(schedule,month){
  const bounds=monthBounds(month);

  const plans=values(schedule).filter(
    item=>item.date>=bounds.start&&
      item.date<=bounds.end
  );

  const summary={
    month,
    A:0,B:0,C:0,R:0,
    strengthDays:0,
    completedStrengthDays:0,
    cardioSessions:0,
    completedCardioSessions:0,
    freeMeals:0,
    shoppingDays:0,
    eventDays:0,
    plannedDays:plans.length
  };

  for(const plan of plans){
    if(ROUTINES[plan.routine])
      summary[plan.routine]++;

    if(plan.strength?.planned)
      summary.strengthDays++;

    if(hasCompletedStrength(plan))
      summary.completedStrengthDays++;

    for(const period of ["am","pm"]){
      const item=plan.cardio?.[period];

      if(item?.planned)
        summary.cardioSessions++;

      if(item?.completed)
        summary.completedCardioSessions++;
    }

    summary.freeMeals+=
      plan.freeMeals?.length||
      (plan.freeMeal?1:0);

    if(plan.shopping) summary.shoppingDays++;
    if(plan.events?.length) summary.eventDays++;
  }

  return summary;
}

/* MANUAL PLAN OVERRIDE */

function updateDayOverride(
  schedule,date,override={},options={}
){
  const existing=dateMap(schedule);

  const reference=options.referenceDate||today();

  if(date<reference||
     isProtected(existing[date],reference))
    throw new Error("과거 또는 완료 기록은 보호됩니다.");

  const merged={
    ...(existing[date]?.manualOverride||{}),
    ...clone(override)
  };

  return generatePlans({
    ...options,
    existing,
    startDate:date,
    endDate:options.endDate||date,
    overrides:{
      ...(options.overrides||{}),
      [date]:merged
    }
  });
}

/* MISSED WORKOUT RESCHEDULING */

function rescheduleMissedWorkout(
  schedule,missedDate,options={}
){
  const existing=dateMap(schedule);
  const old=existing[missedDate];
  const reference=options.referenceDate||today();

  if(!old||missedDate>=reference||
     !["A","B","C"].includes(old.routine)||
     hasActualRecords(old)){
    return {
      success:false,
      reason:"재배치 가능한 미완료 운동이 아닙니다."
    };
  }

  const p=normalizeProfile(options.profile);
  const phase=getTrainingPhase(p,options.analysis);

  if(phase.id==="recovery"){
    return {
      success:false,
      reason:"현재 회복 단계에서는 운동을 추가하지 않습니다."
    };
  }

  const candidates=values(existing)
    .filter(plan=>
      plan.date>=reference&&
      plan.date<=addDays(reference,14)&&
      ["A","B","C"].includes(plan.routine)&&
      !isProtected(plan,reference)&&
      !plan.manualOverride?.routine
    )
    .sort((a,b)=>a.date.localeCompare(b.date));

  const target=candidates.find(plan=>{
    const impact=getEventImpact(
      options.events||{},plan.date,p
    );
    return !impact.strength&&
      p.eveningAvailableDays.includes(
        weekday(plan.date)
      );
  });

  if(!target){
    return {
      success:false,
      reason:"14일 이내 변경 가능한 운동 일정이 없습니다."
    };
  }

  if(old.rescheduledTo){
    return {
      success:false,
      reason:"이미 재배치된 운동입니다."
    };
  }

  const result=updateDayOverride(
    existing,target.date,
    {routine:old.routine},
    {
      ...options,
      endDate:options.endDate||
        addDays(target.date,14)
    }
  );

  return {
    success:true,
    requiresApproval:true,
    from:missedDate,
    to:target.date,
    routine:old.routine,
    plans:result.plans,
    changedDates:result.changedDates,
    reason:"기존 운동일의 부위를 변경하며 추가 운동일은 만들지 않습니다."
  };
}

/* SHOPPING PLAN */

function createShoppingList(
  schedule,inventory={},options={}
){
  const p=normalizeProfile(options.profile);

  const start=options.startDate||today();

  const days=clamp(
    Number(options.days)||p.shoppingInterval,
    1,7
  );

  const end=addDays(start,days-1);

  const plans=values(schedule)
    .filter(item=>item.date>=start&&item.date<=end)
    .sort((a,b)=>a.date.localeCompare(b.date));

  const result=recipes().buildShoppingList(
    plans,inventory,{
      ...options,
      date:start,
      allergies:p.allergies,
      excludedFoods:p.excludedFoods
    }
  );

  return {
    id:"shopping_"+start,
    startDate:start,
    endDate:end,
    days,
    ...result,
    generatedAt:new Date().toISOString()
  };
}

/* SMART AUTO PLAN */

function buildCoachInput(state={},date=today()){
  return {
    date,
    profile:state.profile||{},
    weights:state.weights??state.weightRecords??{},
    body:state.body??state.bodyRecords??state.bodyMetrics??{},
    exercise:state.exerciseRecords??state.workouts??{},
    cardio:state.cardioRecords??state.cardio??{},
    diet:state.dietRecords??state.diet??{},
    recovery:state.recoveryRecords??state.recovery??{},
    schedule:state.schedule??state.plans??{},
    history:state.planHistory??[]
  };
}

function runSmartAnalysis(state={},date=today()){
  return coach().createDailyCoach(
    buildCoachInput(state,date)
  );
}

function previewAdjustment(
  adjustment,state={},options={}
){
  const date=options.date||today();

  const daily=runSmartAnalysis(state,date);

  const validation=coach().validateAdjustment(
    adjustment,daily.analysis
  );

  if(!validation.valid){
    return {
      success:false,
      errors:validation.errors
    };
  }

  const profile=normalizeProfile(state.profile);

  const changes=adjustment.changes||{};

  if(changes.calorieTarget!=null){
    profile.calorieTarget=changes.calorieTarget;
    profile.nutritionMode="custom";
  }

  if(changes.proteinTarget!=null)
    profile.proteinTarget=changes.proteinTarget;

  if(changes.mode==="maintenance"){
    profile.nutritionMode="auto";
    profile.goalWeight=daily.analysis.weight.currentWeight;
  }

  if(changes.suggestRestDay||
     changes.pauseStrength||
     changes.pauseCardio){
    profile.trainingPhase="recovery";
  }

  const supported=
    changes.calorieTarget!=null||
    changes.mode==="maintenance"||
    changes.suggestRestDay||
    changes.pauseStrength||
    changes.pauseCardio;

  if(!supported){
    return {
      success:false,
      reviewOnly:true,
      reason:"이 변경 제안은 직접 검토가 필요합니다."
    };
  }

  const start=adjustment.effectiveDate>date
    ?adjustment.effectiveDate:date;

  const analysis={
    ...daily.analysis,
    nutritionTargets:
      coach().calculateNutritionTargets(
        profile,
        daily.analysis.weight.currentWeight??
        profile.currentWeight??profile.startWeight
      )
  };

  const result=generatePlans({
    profile,
    analysis,
    existing:state.schedule??state.plans??{},
    events:state.events??state.personalEvents??{},
    exerciseRecords:state.exerciseRecords??{},
    inventory:state.inventory??{},
    customFoods:state.customFoods??{},
    customRecipes:state.customRecipes??{},
    startDate:start,
    endDate:options.endDate||addDays(start,13),
    referenceDate:date
  });

  return {
    success:true,
    requiresApproval:true,
    adjustment:clone(adjustment),
    previousProfile:clone(state.profile),
    nextProfile:profile,
    previousPlans:clone(
      state.schedule??state.plans??{}
    ),
    nextPlans:result.plans,
    changedDates:result.changedDates,
    preservedDates:result.preservedDates
  };
}

/* PLAN CHANGE HISTORY */

function createHistoryEntry(
  before,after,options={}
){
  const date=options.date||today();

  const previousPlans=dateMap(before.plans||before.schedule);

  const nextPlans=dateMap(after.plans||after.schedule);

  const changedDates=options.changedDates||
    Object.keys(nextPlans).filter(key=>
      JSON.stringify(previousPlans[key])!==
      JSON.stringify(nextPlans[key])
    );

  return {
    id:uid(),
    date,
    appliedDate:date,
    category:options.category||"schedule",
    action:options.action||"refresh",
    reason:options.reason||"전체 플랜 최신화",
    status:"applied",
    changes:clone(options.changes||{}),
    changedDates,
    previousProfile:clone(before.profile||{}),
    nextProfile:clone(after.profile||{}),
    previousPlans:Object.fromEntries(
      changedDates.map(key=>[
        key,clone(previousPlans[key]||null)
      ])
    ),
    nextPlans:Object.fromEntries(
      changedDates.map(key=>[
        key,clone(nextPlans[key]||null)
      ])
    ),
    createdAt:new Date().toISOString()
  };
}

/* FULL PLAN REFRESH PREVIEW */

function refreshAllPlans(state={},options={}){
  const date=options.date||today();

  const profile=normalizeProfile(
    options.profile||state.profile
  );

  const daily=runSmartAnalysis({
    ...state,profile
  },date);

  const existing=dateMap(
    state.schedule??state.plans??{}
  );

  const end=options.endDate||
    addDays(date,29);

  const result=generatePlans({
    profile,
    analysis:daily.analysis,
    existing,
    events:options.events||
      state.events||state.personalEvents||{},
    inventory:state.inventory||{},
    exerciseRecords:state.exerciseRecords||{},
    customFoods:state.customFoods||{},
    customRecipes:state.customRecipes||{},
    startDate:date,
    endDate:end,
    referenceDate:date,
    overrides:options.overrides||{}
  });

  return {
    ...result,
    success:true,
    requiresApproval:true,
    coach:daily,
    profile,
    historyEntry:createHistoryEntry(
      {profile:state.profile,plans:existing},
      {profile,plans:result.plans},
      {
        date,
        action:"refresh",
        changedDates:result.changedDates,
        reason:options.reason||
          "개인 일정 및 최신 기록 반영"
      }
    )
  };
}

/* APPLY APPROVED PLAN */

function applyPreview(
  state={},preview={},approved=false,
  options={}
){
  if(!approved)
    throw new Error("사용자 승인이 필요합니다.");

  if(preview.success===false)
    throw new Error("변경할 수 없는 계획입니다.");

  const date=options.date||today();

  const current=dateMap(
    state.schedule??state.plans??{}
  );

  const proposed=dateMap(
    preview.nextPlans??preview.plans??{}
  );

  const result=clone(current);
  const changedDates=[];
  const skippedDates=[];

  for(const key of preview.changedDates||[]){
    if(key<date||isProtected(current[key],date)){
      skippedDates.push(key);
      continue;
    }

    if(proposed[key]){
      result[key]=clone(proposed[key]);
      changedDates.push(key);
    }
  }

  const profile=clone(
    preview.nextProfile??
    preview.profile??
    state.profile??{}
  );

  const history=createHistoryEntry(
    {profile:state.profile,plans:current},
    {profile,plans:result},
    {
      date,
      changedDates,
      category:preview.adjustment?.category||"schedule",
      action:preview.adjustment?.action||"refresh",
      reason:preview.adjustment?.reason||
        "승인된 계획 변경",
      changes:preview.adjustment?.changes||{}
    }
  );

  if(preview.from&&preview.to&&
     changedDates.includes(preview.to)){
    history.rescheduledFrom=preview.from;
    history.rescheduledTo=preview.to;
  }

  return {
    profile,
    plans:result,
    schedule:result,
    historyEntry:history,
    changedDates,
    skippedDates
  };
}

/* RESTORE PREVIOUS PLAN */

function restorePreviousPlan(
  state,historyEntry,options={}
){
  if(options.approved!==true)
    throw new Error("복원 승인이 필요합니다.");

  const date=options.date||today();

  const current=dateMap(
    state.schedule??state.plans??{}
  );

  const result=clone(current);
  const restoredDates=[];
  const skippedDates=[];

  for(const [key,plan] of Object.entries(
    historyEntry.previousPlans||{}
  )){
    if(key<date||isProtected(current[key],date)){
      skippedDates.push(key);
      continue;
    }

    if(plan===null) delete result[key];
    else result[key]=clone(plan);

    restoredDates.push(key);
  }

  return {
    plans:result,
    schedule:result,
    restoredDates,
    skippedDates,
    profile:options.restoreProfile===true
      ?clone(historyEntry.previousProfile)
      :clone(state.profile),
    restoredFrom:historyEntry.id
  };
}

/* AUTO ANALYSIS DEDUPLICATION */

function stableStringify(value){
  if(Array.isArray(value))
    return "["+value.map(stableStringify).join(",")+"]";

  if(value&&typeof value==="object"){
    return "{"+Object.keys(value).sort().map(key=>
      JSON.stringify(key)+":"+stableStringify(value[key])
    ).join(",")+"}";
  }

  return JSON.stringify(value)??"null";
}

function getAnalysisSignature(state,date=today()){
  const input=buildCoachInput(state,date);

  delete input.history;

  const text=stableStringify(input);

  let hash=2166136261;

  for(let i=0;i<text.length;i++){
    hash^=text.charCodeAt(i);
    hash=Math.imul(hash,16777619);
  }

  return date+"_"+(hash>>>0).toString(16);
}

function evaluateAutoPlan(state={},options={}){
  const date=options.date||today();

  const signature=getAnalysisSignature(state,date);

  if(!options.force&&
     state.lastCoachSignature===signature){
    return {
      changed:false,
      signature,
      reason:"동일한 기록은 중복 분석하지 않습니다."
    };
  }

  const daily=runSmartAnalysis(state,date);

  return {
    changed:true,
    signature,
    date,
    coach:daily,
    proposals:daily.adjustments,
    phaseRecommendation:daily.phase,
    automaticApply:false,
    requiresApproval:
      daily.adjustments.length>0
  };
}

/* DATABASE INTEGRATION */

async function loadState(){
  if(!window.DB||
     typeof DB.getState!=="function"){
    throw new Error("DB.getState 연결 확인 필요");
  }

  return await DB.getState();
}

async function previewRefresh(options={}){
  const state=await loadState();
  return refreshAllPlans(state,options);
}

async function getDailyPlan(date,options={}){
  const state=await loadState();

  const existing=dateMap(
    state.schedule??state.plans??{}
  );

  if(existing[date])
    return clone(existing[date]);

  if(date<today()) return null;

  const daily=runSmartAnalysis(state,today());

  const generated=createDayPlan(
    date,state.profile||{},{
      ...options,
      analysis:daily.analysis,
      existing,
      events:state.events||state.personalEvents||{},
      inventory:state.inventory||{},
      customFoods:state.customFoods||{},
      customRecipes:state.customRecipes||{},
      exerciseRecords:state.exerciseRecords||{}
    }
  );

  return generated.plan;
}

async function saveEvent(event){
  const item=normalizeEvent(event);

  if(typeof DB.put!=="function")
    throw new Error("DB.put 연결 확인 필요");

  const state=await loadState();

  const key=state.personalEvents!==undefined
    ?"personalEvents":"events";

  await DB.put(key,item.id,item);

  return item;
}

async function deleteEvent(id){
  const state=await loadState();

  const key=state.personalEvents!==undefined
    ?"personalEvents":"events";

  if(typeof DB.remove!=="function")
    throw new Error("DB.remove 연결 확인 필요");

  return DB.remove(key,id);
}

/*
  Plan previews do not write training or diet records.
  Persistence is delegated to the app database adapter.
*/

async function commitPreview(
  preview,approved=false,adapter=null
){
  if(!approved)
    throw new Error("사용자 승인이 필요합니다.");

  const state=await loadState();

  const result=applyPreview(
    state,preview,approved
  );

  if(typeof adapter!=="function"){
    throw new Error("계획 일괄 저장 어댑터 연결 필요");
  }

  await adapter({
    profile:result.profile,
    schedule:result.schedule,
    historyEntry:result.historyEntry,
    changedDates:result.changedDates
  });

  return result;
}

/* BASIC SELF CHECK */

function validate(){
  const errors=[];

  if(!window.SMART_COACH)
    errors.push("SMART_COACH 연결 확인");

  if(!window.RECIPE_DATA)
    errors.push("RECIPE_DATA 연결 확인");

  if(!window.EXERCISE_DATA)
    errors.push("EXERCISE_DATA 연결 확인");

  if(nextRoutine("A")!=="B"||
     nextRoutine("B")!=="C"||
     nextRoutine("C")!=="A")
    errors.push("운동 순환 규칙 오류");

  if(window.SMART_COACH){
    if(dateRange(
      "2026-12-01","2026-12-31"
    ).length!==31){
      errors.push("날짜 범위 오류");
    }

    if(!isProtected({
      date:"2026-12-01",
      strength:{completed:true}
    },"2026-12-01")){
      errors.push("완료 기록 보호 오류");
    }

    const bounds=monthBounds("2027-02");

    if(bounds.end!=="2027-02-28")
      errors.push("월말 날짜 오류");
  }

  const catalog=getExerciseCatalog();

  const counts={A:0,B:0,C:0};

  for(const item of catalog){
    const routine=getExerciseRoutine(item);
    if(counts[routine]!==undefined)
      counts[routine]++;
  }

  if(!counts.A||!counts.B||!counts.C)
    errors.push("운동 분류 데이터 연결 확인");

  return {
    version:VERSION,
    valid:errors.length===0,
    errors,
    exerciseCount:catalog.length,
    routineCounts:counts
  };
}

/* PUBLIC API */

return Object.freeze({
  VERSION,
  START_DATE,
  END_DATE,
  ROUTINES,
  EVENT_TYPES,
  DEFAULTS,
  PHASES,

  today,
  addDays,
  daysBetween,
  validDate,
  weekday,
  dateRange,
  dateMap,
  monthBounds,
  normalizeProfile,

  normalizeEvent,
  getEventsForDate,
  getEventImpact,
  saveEvent,
  deleteEvent,

  getExerciseCatalog,
  getExerciseId,
  getExerciseName,
  getPrimaryMuscles,
  getExerciseRoutine,
  isExerciseAllowed,
  getRoutineExercises,

  getTrainingPhase,
  phaseRecommendation,
  nextRoutine,
  createRotationContext,
  selectRoutine,
  advanceRotation,

  hasCompletedStrength,
  hasActualRecords,
  isProtected,

  createCardioPlan,
  createStrengthPlan,
  createMealPlan,
  getFreeMeals,
  isShoppingDay,
  createTimeline,
  createDayPlan,

  generatePlans,
  generateWeeklyPlan,
  generateMonthlyPlan,
  getMonthlySummary,

  updateDayOverride,
  rescheduleMissedWorkout,
  createShoppingList,

  buildCoachInput,
  runSmartAnalysis,
  previewAdjustment,
  createHistoryEntry,
  refreshAllPlans,
  applyPreview,
  restorePreviousPlan,

  getAnalysisSignature,
  evaluateAutoPlan,

  loadState,
  previewRefresh,
  getDailyPlan,
  commitPreview,

  validate
});

})();

/* END OF SMART-PLAN.JS */
