/* ==================================================
   BODY PROJECT V1.0
   SMART COACH - PART 1/3
   Local Rule-Based Coaching Engine
================================================== */

"use strict";

window.SMART_COACH = (() => {

const VERSION = 1;

const CONFIG = {
  weightWindowDays:7,
  trendWindowDays:14,
  plateauWindowDays:21,
  minimumWeeklyWeights:4,
  minimumDietRecords:5,
  adjustmentIntervalDays:14,
  maxCalorieAdjustment:100,
  minSleepHours:7,
  highFatigueThreshold:4,
  proteinPerKgMin:1.2,
  proteinPerKgMax:1.6,
  targetWeeklyLossMin:0.25,
  targetWeeklyLossMax:0.75
};

const STATUS = {
  insufficient:"데이터 부족",
  normal:"정상 진행",
  improving:"개선 중",
  attention:"주의 필요",
  recovery:"회복 필요",
  plateau:"정체 가능성",
  review:"계획 검토 필요",
  completed:"목표 달성"
};

const LEVELS = {
  info:"안내",
  success:"양호",
  warning:"주의",
  caution:"확인 필요"
};

/* COMMON UTILITIES */

function clone(value){
  return value===undefined
    ?undefined
    :JSON.parse(JSON.stringify(value));
}

function round(value,digits=1){
  if(value===null||!Number.isFinite(value)){
    return null;
  }
  const factor=10**digits;
  return Math.round(value*factor)/factor;
}

function clamp(value,min,max){
  return Math.min(max,Math.max(min,value));
}

function number(value){
  if(value===null||value===undefined||
     value===""||typeof value==="boolean"){
    return null;
  }
  const result=Number(value);
  return Number.isFinite(result)?result:null;
}

function average(values=[]){
  const valid=values.map(number).filter(
    value=>value!==null
  );
  return valid.length
    ?valid.reduce((a,b)=>a+b,0)/valid.length
    :null;
}

function sum(values=[]){
  return values.map(number)
    .filter(value=>value!==null)
    .reduce((a,b)=>a+b,0);
}

function collection(value){
  if(Array.isArray(value)) return value;
  if(value&&typeof value==="object"){
    return Object.entries(value).map(
      ([key,item])=>
        item&&typeof item==="object"
          ?{date:key,...item}
          :{date:key,weight:item}
    );
  }
  return [];
}

function validDate(value){
  if(typeof value!=="string"||
     !/^\d{4}-\d{2}-\d{2}$/.test(value)){
    return false;
  }
  const date=new Date(value+"T00:00:00Z");
  return Number.isFinite(date.getTime())&&
    date.toISOString().slice(0,10)===value;
}

function today(){
  const d=new Date();
  return [
    d.getFullYear(),
    String(d.getMonth()+1).padStart(2,"0"),
    String(d.getDate()).padStart(2,"0")
  ].join("-");
}

function addDays(date,days){
  if(!validDate(date)) return null;
  const d=new Date(date+"T00:00:00Z");
  d.setUTCDate(d.getUTCDate()+days);
  return d.toISOString().slice(0,10);
}

function daysBetween(start,end){
  if(!validDate(start)||!validDate(end)){
    return null;
  }
  return Math.round(
    (Date.parse(end+"T00:00:00Z")-
     Date.parse(start+"T00:00:00Z"))/86400000
  );
}

function recentRecords(records,days,date=today()){
  const start=addDays(date,-(days-1));

  return collection(records).filter(
    item=>validDate(item.date)&&
      item.date>=start&&item.date<=date
  ).sort((a,b)=>a.date.localeCompare(b.date));
}

function createAdvice(
  id,category,level,title,message,
  actions=[],options={}
){
  return {
    id,
    category,
    level,
    title,
    message,
    actions,
    priority:options.priority??50,
    requiresApproval:
      options.requiresApproval===true,
    suggestedChanges:
      options.suggestedChanges||null
  };
}

/* PERSONAL PROFILE NORMALIZATION */

function normalizeProfile(profile={}){
  const height=number(
    profile.heightCm??profile.height
  );

  const age=number(profile.age);

  const startWeight=number(
    profile.startWeight??profile.initialWeight
  );

  const goalWeight=number(
    profile.goalWeight??profile.targetWeight
  );

  const currentWeight=number(
    profile.currentWeight??profile.weight
  );

  const sex=String(
    profile.sex??profile.gender??""
  ).toLowerCase();

  return {
    ...clone(profile),
    heightCm:height,
    age,
    sex,
    startWeight,
    goalWeight,
    currentWeight,
    startDate:profile.startDate||null,
    goalDate:
      profile.goalDate??profile.targetDate??null,
    experience:profile.experience||"beginner",
    activityFactor:number(profile.activityFactor),
    calorieTarget:number(
      profile.calorieTarget??profile.targetCalories
    ),
    proteinTarget:number(
      profile.proteinTarget??profile.targetProtein
    )
  };
}

/* BODY MASS INDEX */

function calculateBMI(weight,heightCm){
  const w=number(weight);
  const h=number(heightCm);

  if(w===null||h===null||
     w<=0||h<100||h>250){
    return null;
  }

  const meters=h/100;
  return round(w/(meters*meters),1);
}

function classifyBMI(bmi){
  if(bmi===null||!Number.isFinite(bmi)){
    return "unknown";
  }

  if(bmi<18.5) return "underweight";
  if(bmi<25) return "normal";
  if(bmi<30) return "overweight";

  return "high";
}

/* BASAL METABOLIC RATE
   Mifflin-St Jeor estimation
*/

function calculateBMR(profile={},weight=null){
  const p=normalizeProfile(profile);

  const w=number(weight)??p.currentWeight;

  const h=p.heightCm;
  const age=p.age;

  if(w===null||w<25||w>350||
     h===null||h<100||h>250||
     age===null||age<18||age>100){
    return null;
  }

  let constant;

  if(["male","m","남성","남자"].includes(p.sex)){
    constant=5;
  }else if(
    ["female","f","여성","여자"].includes(p.sex)
  ){
    constant=-161;
  }else{
    return null;
  }

  return Math.round(
    10*w+6.25*h-5*age+constant
  );
}

/* ESTIMATED DAILY ENERGY EXPENDITURE */

function calculateTDEE(profile={},weight=null){
  const p=normalizeProfile(profile);

  const bmr=calculateBMR(p,weight);

  if(bmr===null) return null;

  const factors={
    sedentary:1.2,
    light:1.375,
    moderate:1.55,
    active:1.725
  };

  const factor=clamp(
    p.activityFactor??
    factors[p.activityLevel]??1.375,
    1.2,1.9
  );

  return Math.round(bmr*factor);
}

/* PERSONAL NUTRITION TARGETS */

function calculateNutritionTargets(
  profile={},weight=null
){
  const p=normalizeProfile(profile);

  const currentWeight=
    number(weight)??p.currentWeight;

  const bmr=calculateBMR(p,currentWeight);
  const tdee=calculateTDEE(p,currentWeight);

  if(bmr===null||tdee===null){
    return {
      complete:false,
      estimated:true,
      reason:"신체 정보 또는 활동량 확인 필요"
    };
  }

  const currentBMI=calculateBMI(
    currentWeight,p.heightCm
  );

  const goalBMI=calculateBMI(
    p.goalWeight,p.heightCm
  );

  const weightLossAllowed=
    currentBMI!==null&&currentBMI>=18.5&&
    goalBMI!==null&&goalBMI>=18.5&&
    p.goalWeight<currentWeight;

  const mode=weightLossAllowed
    ?"loss":"maintenance";

  const isFemale=[
    "female","f","여성","여자"
  ].includes(p.sex);

  const safetyFloor=Math.max(
    bmr,
    isFemale?1200:1500
  );

  const deficit=weightLossAllowed
    ?Math.min(400,tdee*0.15)
    :0;

  const recommendedCalories=Math.max(
    safetyFloor,
    Math.round((tdee-deficit)/10)*10
  );

  const customMode=
    p.nutritionMode==="custom";

  const validCustomCalories=
    p.calorieTarget!==null&&
    p.calorieTarget>=safetyFloor&&
    p.calorieTarget<=tdee*1.3;

  const kcal=customMode&&validCustomCalories
    ?Math.round(p.calorieTarget)
    :recommendedCalories;

  const referenceWeight=p.goalWeight!==null
    ?clamp(
      currentWeight,
      p.goalWeight,
      p.goalWeight*1.2
    )
    :currentWeight;

  const recommendedProtein=Math.round(
    referenceWeight*1.6
  );

  const customProtein=p.proteinTarget;

  const protein=
    customMode&&customProtein!==null&&
    customProtein>=referenceWeight*1.2&&
    customProtein<=referenceWeight*2&&
    customProtein*4<=kcal*0.35
      ?Math.round(customProtein)
      :recommendedProtein;

  const fat=Math.round(
    Math.max(
      referenceWeight*0.8,
      kcal*0.25/9
    )
  );

  const carbs=Math.round(
    (kcal-protein*4-fat*9)/4
  );

  if(carbs<0){
    return {
      complete:false,
      estimated:true,
      reason:"영양 목표의 재검토 필요"
    };
  }

  return {
    complete:true,
    estimated:true,
    mode,
    bmr,
    tdee,
    kcal,
    protein,
    carbs,
    fat,
    deficit:Math.max(0,tdee-kcal),
    minimumCalories:Math.ceil(safetyFloor),
    currentBMI,
    goalBMI,
    customTargetAccepted:
      customMode&&validCustomCalories,
    requiresReview:
      !weightLossAllowed||
      (customMode&&!validCustomCalories),
    warning:
      "계산값은 초기 추정치이며 실제 활동량과 건강 상태에 따라 달라진다."
  };
}

/* WEIGHT RECORD NORMALIZATION */

function normalizeWeightRecords(records=[]){
  const byDate=new Map();

  for(const item of collection(records)){
    const weight=number(
      item.weight??item.weightKg??item.value
    );

    if(!validDate(item.date)||
       weight===null||weight<25||weight>350){
      continue;
    }

    byDate.set(item.date,{
      date:item.date,
      weight:round(weight,2)
    });
  }

  return Array.from(byDate.values())
    .sort((a,b)=>a.date.localeCompare(b.date));
}

/* WEIGHT TREND REGRESSION */

function calculateWeightTrend(records=[]){
  const data=normalizeWeightRecords(records);

  if(data.length<4) return null;

  const first=data[0].date;
  const span=daysBetween(
    first,data[data.length-1].date
  );

  if(span===null||span<7) return null;

  const points=data.map(item=>({
    x:daysBetween(first,item.date),
    y:item.weight
  }));

  const meanX=average(points.map(p=>p.x));
  const meanY=average(points.map(p=>p.y));

  let numerator=0;
  let denominator=0;

  for(const point of points){
    numerator+=(point.x-meanX)*
      (point.y-meanY);

    denominator+=(point.x-meanX)**2;
  }

  if(denominator===0) return null;

  const dailyChange=numerator/denominator;

  return {
    dailyChange:round(dailyChange,4),
    weeklyChange:round(dailyChange*7,3),
    spanDays:span,
    recordCount:data.length
  };
}

/* WEEKLY WEIGHT ANALYSIS */

function analyzeWeight(
  records=[],profile={},date=today()
){
  const p=normalizeProfile(profile);

  const all=normalizeWeightRecords(records)
    .filter(item=>item.date<=date);

  const latest=all.length
    ?all[all.length-1]:null;

  const currentWeek=recentRecords(all,7,date);

  const previousWeek=recentRecords(
    all,7,addDays(date,-7)
  );

  const trendRecords=recentRecords(
    all,CONFIG.trendWindowDays,date
  );

  const currentAverage=average(
    currentWeek.map(item=>item.weight)
  );

  const previousAverage=average(
    previousWeek.map(item=>item.weight)
  );

  const enoughData=
    currentWeek.length>=
      CONFIG.minimumWeeklyWeights&&
    previousWeek.length>=
      CONFIG.minimumWeeklyWeights;

  const weeklyChange=enoughData
    ?currentAverage-previousAverage:null;

  const weeklyLossPercent=
    weeklyChange!==null&&previousAverage>0
      ?-weeklyChange/previousAverage*100
      :null;

  const trend=calculateWeightTrend(
    trendRecords
  );

  const current=latest?.weight??null;

  const start=p.startWeight;
  const goal=p.goalWeight;

  const lost=current!==null&&start!==null
    ?start-current:null;

  const remaining=current!==null&&goal!==null
    ?Math.max(0,current-goal):null;

  const progress=
    lost!==null&&goal!==null&&start>goal
      ?clamp(lost/(start-goal)*100,0,100)
      :null;

  const plateauRecords=recentRecords(
    all,CONFIG.plateauWindowDays,date
  );

  const plateauTrend=calculateWeightTrend(
    plateauRecords
  );

  const plateauPossible=
    enoughData&&
    plateauRecords.length>=12&&
    plateauTrend!==null&&
    plateauTrend.spanDays>=18&&
    currentAverage!==null&&
    Math.abs(plateauTrend.weeklyChange)<
      currentAverage*0.001;

  let status="insufficient";

  if(current!==null&&goal!==null&&
     current<=goal){
    status="completed";
  }else if(enoughData){
    if(weeklyLossPercent>1){
      status="attention";
    }else if(plateauPossible){
      status="plateau";
    }else if(weeklyLossPercent>=0.25&&
             weeklyLossPercent<=0.75){
      status="normal";
    }else{
      status="review";
    }
  }

  return {
    status,
    label:STATUS[status],
    currentWeight:current,
    lastRecordDate:latest?.date??null,
    daysSinceLastRecord:latest
      ?daysBetween(latest.date,date):null,
    startWeight:start,
    goalWeight:goal,
    lostWeight:round(lost,2),
    remainingWeight:round(remaining,2),
    progress:round(progress,1),
    currentAverage:round(currentAverage,2),
    previousAverage:round(previousAverage,2),
    weeklyChange:round(weeklyChange,2),
    weeklyLossPercent:round(
      weeklyLossPercent,2
    ),
    currentWeekCount:currentWeek.length,
    previousWeekCount:previousWeek.length,
    enoughData,
    trend,
    plateauPossible,
    plateauTrend,
    bmi:calculateBMI(current,p.heightCm)
  };
}

/* GOAL DATE AND ESTIMATED PROGRESS */

function estimateGoalDate(
  analysis,profile={},date=today()
){
  const p=normalizeProfile(profile);

  const remaining=analysis?.remainingWeight;

  const dDay=validDate(p.goalDate)
    ?daysBetween(date,p.goalDate):null;

  const result={
    goalDate:p.goalDate,
    dDay,
    estimatedDate:null,
    estimatedWeeks:null,
    requiredWeeklyLoss:null,
    requiredWeeklyPercent:null,
    confidence:"insufficient",
    warning:null
  };

  if(remaining===null||
     remaining===undefined){
    return result;
  }

  if(remaining<=0){
    result.estimatedDate=
      analysis.lastRecordDate||date;
    result.estimatedWeeks=0;
    result.confidence="goal_reached";
    return result;
  }

  if(dDay!==null&&dDay>0){
    result.requiredWeeklyLoss=round(
      remaining/(dDay/7),2
    );

    if(analysis.currentWeight>0){
      result.requiredWeeklyPercent=round(
        result.requiredWeeklyLoss/
        analysis.currentWeight*100,2
      );
    }
  }

  const trend=analysis.trend;

  if(analysis.enoughData&&trend&&
     trend.weeklyChange< -0.1&&
     analysis.daysSinceLastRecord<=3){

    const weeklyLoss=-trend.weeklyChange;

    const weeks=remaining/weeklyLoss;

    if(weeks<=104){
      result.estimatedWeeks=round(weeks,1);
      result.estimatedDate=addDays(
        date,Math.ceil(weeks*7)
      );
      result.confidence="tentative";
    }
  }

  if(result.requiredWeeklyPercent>1){
    result.warning=
      "목표 날짜에 맞춘 감량 속도가 빠릅니다. 무리한 제한 대신 목표 날짜를 검토하세요.";
  }

  return result;
}

/* BODY COMPOSITION ANALYSIS */

function analyzeBodyComposition(
  records=[],date=today()
){
  const data=collection(records)
    .filter(item=>
      validDate(item.date)&&item.date<=date
    )
    .sort((a,b)=>a.date.localeCompare(b.date));

  const fields={
    bodyFat:[0,75],
    skeletalMuscle:[1,100],
    waist:[30,250]
  };

  const result={};

  for(const [key,range] of Object.entries(fields)){
    const values=data.map(item=>({
      date:item.date,
      value:number(item[key])
    })).filter(item=>
      item.value!==null&&
      item.value>range[0]&&
      item.value<=range[1]
    );

    const first=values[0]||null;
    const latest=values[values.length-1]||null;
    const previous=values[values.length-2]||null;

    result[key]={
      latest:latest?.value??null,
      latestDate:latest?.date??null,
      previous:previous?.value??null,
      change:latest&&previous
        ?round(latest.value-previous.value,2)
        :null,
      totalChange:latest&&first&&values.length>1
        ?round(latest.value-first.value,2)
        :null,
      records:values,
      count:values.length
    };
  }

  return result;
}

/* WEIGHT COACHING ADVICE */

function createWeightAdvice(
  analysis,profile={},date=today()
){
  const advice=[];

  if(!analysis||!analysis.enoughData){
    advice.push(createAdvice(
      "weight_more_data","body","info",
      "체중 기록을 더 모아주세요",
      "현재 기록만으로 감량 추세를 판단하기 어렵습니다.",
      [
        "가능하면 아침 기상 후 같은 조건에서 측정",
        "하루 수치보다 7일 평균을 확인"
      ]
    ));

    return advice;
  }

  if(analysis.status==="completed"){
    advice.push(createAdvice(
      "weight_goal","body","success",
      "목표 체중에 도달했습니다",
      "추가 감량보다 체중 유지와 근육량 관리에 집중하세요.",
      ["유지 칼로리와 운동 계획 검토"],
      {priority:90,requiresApproval:true}
    ));

    return advice;
  }

  if(analysis.weeklyLossPercent>1){
    advice.push(createAdvice(
      "weight_fast_loss","body","warning",
      "감량 속도가 빠릅니다",
      "수분 변화일 수도 있으므로 식사량을 더 줄이지 마세요.",
      [
        "식사량과 피로도를 확인",
        "빠른 감량이 지속되면 전문가 상담"
      ],
      {priority:100}
    ));
  }else if(analysis.plateauPossible){
    advice.push(createAdvice(
      "weight_plateau","body","info",
      "체중 정체 가능성이 있습니다",
      "약 3주 동안 체중 추세의 변화가 작았습니다.",
      [
        "실제 식사 기록과 활동량 확인",
        "수면과 회복 상태 확인",
        "추가 조정은 종합 분석 후 결정"
      ],
      {priority:70}
    ));
  }else if(analysis.status==="normal"){
    advice.push(createAdvice(
      "weight_steady","body","success",
      "안정적인 감량 추세",
      "현재 체중 변화가 완만한 감량 범위에 있습니다.",
      [
        "현재 식단과 운동 계획 유지",
        "근력과 회복 상태도 함께 확인"
      ],
      {priority:30}
    ));
  }else{
    advice.push(createAdvice(
      "weight_review","body","info",
      "체중 추세를 계속 확인하세요",
      "단기간의 체중 변동만으로 계획을 변경하지 않습니다.",
      ["식단과 운동 기록 유지"]
    ));
  }

  const projection=estimateGoalDate(
    analysis,profile,date
  );

  if(projection.warning){
    advice.push(createAdvice(
      "goal_date_review","body","warning",
      "목표 날짜 검토",
      projection.warning,
      ["감량 기간을 유연하게 조정"],
      {priority:80,requiresApproval:true}
    ));
  }

  return advice;
}

/* END PART 1/3 */
/* SMART COACH - PART 2/3 */

/* TRAINING CONFIGURATION */

const TRAINING_CONFIG = {
  minReps:8,
  maxReps:15,
  defaultSets:3,
  beginnerMaxSets:3,
  minimumProgressSessions:2,
  maxWeightIncreasePercent:5,
  maxWeightDecreasePercent:10,
  maxTrainingDays:5,
  recoveryHours:48
};

const DIFFICULTY_MAP = {
  easy:1,
  normal:2,
  hard:3,
  very_hard:4,
  "쉬움":1,
  "적당함":2,
  "힘듦":3,
  "매우 힘듦":4
};

const MUSCLE_NAMES = {
  chest:"가슴",
  back:"등",
  shoulders:"어깨",
  front_delts:"전면 어깨",
  side_delts:"측면 어깨",
  rear_delts:"후면 어깨",
  biceps:"이두",
  triceps:"삼두",
  forearms:"전완",
  quadriceps:"대퇴사두근",
  hamstrings:"햄스트링",
  glutes:"둔근",
  calves:"종아리",
  abs:"복근",
  core:"코어",
  lower_back:"허리",
  traps:"승모근",
  lats:"광배근",
  unknown:"미분류"
};

/* TRAINING SET NORMALIZATION */

function normalizeSet(set={}){
  const weight=number(
    set.weight??set.weightKg??set.actualWeight
  );

  const reps=number(
    set.reps??set.actualReps
  );

  const difficultyRaw=
    set.difficulty??set.rpeCategory;

  const difficulty=
    DIFFICULTY_MAP[difficultyRaw]??
    number(difficultyRaw);

  const completed=
    set.completed===true||
    set.done===true||
    set.checked===true;

  return {
    id:set.id??null,
    weight:weight!==null&&weight>=0
      ?weight:null,
    reps:reps!==null&&reps>0&&reps<=300
      ?reps:null,
    completed,
    difficulty:difficulty!==null
      ?clamp(difficulty,1,4):null,
    pain:set.pain===true,
    restSeconds:number(
      set.restSeconds??set.rest
    )
  };
}

function normalizeExerciseRecord(item={}){
  const sets=collection(item.sets||[])
    .map(normalizeSet);

  const difficultyRaw=item.difficulty;

  const muscles=
    item.primaryMuscles??
    item.muscles?.primary??
    item.muscles??[];

  return {
    ...clone(item),
    exerciseId:
      item.exerciseId??item.id??null,
    name:item.name??null,
    date:item.date??null,
    sets,
    primaryMuscles:
      Array.isArray(muscles)
        ?muscles
        :typeof muscles==="string"
          ?[muscles]:[],
    difficulty:
      DIFFICULTY_MAP[difficultyRaw]??
      number(difficultyRaw),
    pain:item.pain===true||
      sets.some(set=>set.pain),
    completed:
      sets.length>0&&
      sets.every(set=>set.completed)
  };
}

/* TRAINING RECORD COLLECTION */

function normalizeExerciseRecords(records=[]){
  const result=[];

  for(const item of collection(records)){
    if(Array.isArray(item.exercises)){
      for(const exercise of item.exercises){
        const normalized=
          normalizeExerciseRecord({
            ...exercise,
            date:exercise.date||item.date
          });

        if(normalized.exerciseId&&
           validDate(normalized.date)){
          result.push(normalized);
        }
      }
    }else{
      const normalized=
        normalizeExerciseRecord(item);

      if(normalized.exerciseId&&
         validDate(normalized.date)){
        result.push(normalized);
      }
    }
  }

  return result.sort(
    (a,b)=>a.date.localeCompare(b.date)
  );
}

/* COMPLETED SETS */

function getCompletedSets(record){
  return normalizeExerciseRecord(record)
    .sets.filter(set=>set.completed);
}

function getValidPerformanceSets(record){
  return getCompletedSets(record)
    .filter(set=>
      set.weight!==null&&
      set.reps!==null
    );
}

/* TRAINING VOLUME */

function calculateExerciseVolume(record){
  const sets=getCompletedSets(record);

  const valid=getValidPerformanceSets(record);

  const volume=sum(
    valid.map(set=>set.weight*set.reps)
  );

  return {
    exerciseId:
      record.exerciseId??record.id??null,
    completedSets:sets.length,
    recordedSets:valid.length,
    totalReps:sum(
      sets.map(set=>set.reps)
    ),
    volume:valid.length
      ?round(volume,2):null,
    complete:
      sets.length>0&&
      valid.length===sets.length,
    unknownSets:sets.length-valid.length
  };
}

/* ESTIMATED ONE REP MAX */

function estimateOneRepMax(weight,reps){
  const w=number(weight);
  const r=number(reps);

  if(w===null||w<=0||
     r===null||r<1||r>10){
    return null;
  }

  if(r===1) return round(w,2);

  return round(w*(1+r/30),2);
}

function getBestPerformance(record){
  const sets=getValidPerformanceSets(record);

  if(!sets.length) return null;

  const sorted=[...sets].sort(
    (a,b)=>b.weight-a.weight||
      b.reps-a.reps
  );

  const best=sorted[0];

  const estimates=sets.map(set=>
    estimateOneRepMax(set.weight,set.reps)
  ).filter(value=>value!==null);

  return {
    weight:best.weight,
    reps:best.reps,
    estimated1RM:estimates.length
      ?Math.max(...estimates):null,
    volume:calculateExerciseVolume(
      record
    ).volume
  };
}

/* EXERCISE HISTORY */

function getExerciseHistory(
  exerciseId,records=[],date=today()
){
  return normalizeExerciseRecords(records)
    .filter(item=>
      item.exerciseId===exerciseId&&
      item.date<=date&&
      getCompletedSets(item).length>0
    )
    .map(item=>({
      date:item.date,
      exerciseId:item.exerciseId,
      sets:getCompletedSets(item),
      performance:getBestPerformance(item),
      difficulty:item.difficulty,
      pain:item.pain,
      completed:item.completed
    }));
}

/* COMPARABLE STRENGTH PROGRESS */

function analyzeExerciseProgress(
  exerciseId,records=[],date=today()
){
  const history=getExerciseHistory(
    exerciseId,records,date
  );

  const valid=history.filter(
    item=>item.performance!==null
  );

  const latest=valid[valid.length-1]||null;
  const previous=valid[valid.length-2]||null;

  let weightChange=null;
  let repChange=null;
  let comparable=false;

  if(latest&&previous){
    const a=latest.performance;
    const b=previous.performance;

    if(a.reps===b.reps){
      weightChange=round(
        a.weight-b.weight,2
      );
      comparable=true;
    }else if(a.weight===b.weight){
      repChange=a.reps-b.reps;
      comparable=true;
    }
  }

  let status="insufficient";

  if(comparable){
    if(weightChange>0||repChange>0){
      status="improving";
    }else if(weightChange<0||repChange<0){
      status="review";
    }else{
      status="normal";
    }
  }

  return {
    exerciseId,
    status,
    history,
    sessionCount:history.length,
    recordedSessions:valid.length,
    latest,
    previous,
    comparable,
    weightChange,
    repChange
  };
}

/* TRAINING WEIGHT ROUNDING */

function roundTrainingWeight(
  weight,increment=2.5,direction="nearest"
){
  const w=number(weight);
  const step=number(increment);

  if(w===null||w<0||
     step===null||step<=0){
    return null;
  }

  const ratio=w/step;

  const rounded=
    direction==="down"
      ?Math.floor(ratio)
      :direction==="up"
        ?Math.ceil(ratio)
        :Math.round(ratio);

  return round(
    Math.max(0,rounded*step),3
  );
}

/* NEXT WORKOUT LOAD RECOMMENDATION */

function recommendNextWeight(
  exerciseId,records=[],options={}
){
  const history=getExerciseHistory(
    exerciseId,
    records,
    options.date||today()
  );

  const latest=history[history.length-1];

  const targetMin=number(
    options.minReps
  )??TRAINING_CONFIG.minReps;

  const targetMax=number(
    options.maxReps
  )??TRAINING_CONFIG.maxReps;

  const increment=number(
    options.increment
  );

  const targetSets=number(
    options.targetSets
  )??TRAINING_CONFIG.defaultSets;

  const result={
    exerciseId,
    action:"maintain",
    currentWeight:null,
    recommendedWeight:null,
    minReps:targetMin,
    maxReps:targetMax,
    targetSets,
    reason:null,
    requiresApproval:false
  };

  if(!latest){
    return {
      ...result,
      action:"initial",
      reason:
        "첫 운동입니다. 자세를 유지하며 목표 반복을 수행할 수 있는 가벼운 중량부터 확인하세요."
    };
  }

  if(latest.pain||options.pain===true){
    return {
      ...result,
      action:"stop_review",
      reason:
        "통증 기록이 있습니다. 해당 운동을 중단하고 원인을 확인하세요.",
      requiresApproval:true
    };
  }

  const sets=latest.sets.filter(set=>
    set.weight!==null&&set.reps!==null
  );

  if(!sets.length){
    return {
      ...result,
      action:"insufficient",
      reason:
        "실제 중량과 반복 횟수를 기록하면 다음 중량을 추천할 수 있습니다."
    };
  }

  const workSets=sets.filter(
    set=>set.weight===sets[0].weight
  );

  const weight=workSets[0].weight;

  result.currentWeight=weight;
  result.recommendedWeight=weight;

  const lowRecovery=
    options.recoveryStatus==="recovery"||
    options.highFatigue===true||
    options.lowSleep===true;

  if(lowRecovery){
    return {
      ...result,
      action:"recovery",
      reason:
        "회복 상태가 좋지 않아 중량을 올리지 않습니다. 필요하면 운동량을 줄이거나 휴식하세요."
    };
  }

  const difficulty=average([
    latest.difficulty,
    ...workSets.map(set=>set.difficulty)
  ]);

  const failedTarget=
    workSets.some(set=>set.reps<targetMin);

  if(failedTarget&&
     difficulty!==null&&difficulty>=3){

    if(increment!==null&&increment>0){
      const next=roundTrainingWeight(
        weight*0.95,increment,"down"
      );

      if(next>0&&next<weight&&
         (weight-next)/weight<=0.1){
        result.recommendedWeight=next;
        result.action="decrease";
      }
    }

    result.reason=
      "목표 반복 횟수를 달성하지 못했고 난이도가 높았습니다. 중량을 낮추거나 자세를 점검하세요.";

    return result;
  }

  if(options.bodyweight===true||weight===0){
    return {
      ...result,
      action:"reps_progress",
      reason:
        "맨몸 운동은 중량보다 반복 횟수와 자세를 우선 개선하세요."
    };
  }

  const recent=history.slice(
    -TRAINING_CONFIG.minimumProgressSessions
  );

  const readyToIncrease=
    recent.length>=
      TRAINING_CONFIG.minimumProgressSessions&&
    recent.every(session=>{

      const completed=session.sets;

      const valid=completed.filter(set=>
        set.weight===weight&&
        set.reps!==null
      );

      const effort=average([
        session.difficulty,
        ...valid.map(set=>set.difficulty)
      ]);

      return session.completed&&
        !session.pain&&
        valid.length>=targetSets&&
        valid.every(set=>
          set.reps>=targetMax
        )&&
        effort!==null&&effort<=2;
    });

  if(readyToIncrease&&
     increment!==null&&increment>0){

    const candidate=round(
      weight+increment,3
    );

    const increasePercent=
      (candidate-weight)/weight*100;

    if(increasePercent<=
       TRAINING_CONFIG.maxWeightIncreasePercent){

      return {
        ...result,
        action:"increase",
        recommendedWeight:candidate,
        reason:
          "최근 두 번의 운동에서 목표 반복을 안정적으로 달성했습니다. 가능한 최소 단위의 중량 증가를 추천합니다."
      };
    }
  }

  result.reason=readyToIncrease
    ?"목표 반복을 달성했습니다. 기구의 중량 증가 폭이 크면 현재 중량을 유지하세요."
    :"현재 중량에서 정확한 자세와 목표 반복 횟수를 우선 달성하세요.";

  return result;
}

/* MUSCLE GROUP TRAINING VOLUME */

function analyzeMuscleVolume(
  records=[],days=7,date=today()
){
  const data=recentRecords(
    normalizeExerciseRecords(records),
    days,date
  );

  const muscles={};

  for(const item of data){

    const sets=getCompletedSets(item).length;

    if(!sets) continue;

    const groups=item.primaryMuscles.length
      ?[...new Set(item.primaryMuscles)]
      :["unknown"];

    for(const muscle of groups){

      if(!muscles[muscle]){
        muscles[muscle]={
          id:muscle,
          name:MUSCLE_NAMES[muscle]||muscle,
          sets:0,
          sessions:0,
          dates:[]
        };
      }

      const group=muscles[muscle];

      group.sets+=sets;

      if(!group.dates.includes(item.date)){
        group.dates.push(item.date);
        group.sessions++;
      }
    }
  }

  return Object.values(muscles).sort(
    (a,b)=>b.sets-a.sets
  );
}

/* STRENGTH TRAINING SUMMARY */

function analyzeStrength(
  records=[],days=7,date=today()
){
  const all=normalizeExerciseRecords(records);

  const data=recentRecords(all,days,date);

  const previous=recentRecords(
    all,days,addDays(date,-days)
  );

  function summarize(items){

    const active=items.filter(
      item=>getCompletedSets(item).length>0
    );

    const volumes=active.map(
      calculateExerciseVolume
    );

    const trainingDates=[
      ...new Set(active.map(item=>item.date))
    ];

    const totalSets=sum(
      volumes.map(item=>item.completedSets)
    );

    const recordedSets=sum(
      volumes.map(item=>item.recordedSets)
    );

    return {
      trainingDays:trainingDates.length,
      trainingDates,
      exerciseCount:active.length,
      completedSets:totalSets,
      recordedSets,
      totalReps:sum(
        volumes.map(item=>item.totalReps)
      ),
      knownVolume:recordedSets
        ?round(sum(
          volumes.map(item=>item.volume)
        ),2):null,
      volumeComplete:
        totalSets>0&&
        totalSets===recordedSets,
      painRecords:items.filter(
        item=>item.pain
      ).length
    };
  }

  const current=summarize(data);
  const prior=summarize(previous);

  const exerciseIds=[
    ...new Set(data.map(
      item=>item.exerciseId
    ))
  ];

  const progress=exerciseIds.map(id=>
    analyzeExerciseProgress(id,all,date)
  );

  return {
    days,
    current,
    previous:prior,
    trainingDayChange:
      current.trainingDays-prior.trainingDays,
    completedSetChange:
      current.completedSets-prior.completedSets,
    muscles:analyzeMuscleVolume(
      all,days,date
    ),
    exerciseProgress:progress,
    improvingExercises:progress.filter(
      item=>item.status==="improving"
    ).length,
    reviewExercises:progress.filter(
      item=>item.status==="review"
    ).length
  };
}

/* CARDIO NORMALIZATION */

function normalizeCardioRecords(records=[]){
  const result=[];

  for(const item of collection(records)){

    const entries=[];

    if(item.am||item.pm){
      if(item.am){
        entries.push({
          ...item.am,date:item.date,period:"am"
        });
      }
      if(item.pm){
        entries.push({
          ...item.pm,date:item.date,period:"pm"
        });
      }
    }else{
      entries.push(item);
    }

    for(const entry of entries){

      if(!validDate(entry.date)) continue;

      const completed=
        entry.completed===true||
        entry.done===true;

      const minutes=number(
        entry.actualMinutes??
        entry.actualDuration??
        entry.minutes
      );

      const speed=number(
        entry.actualSpeed??entry.speed
      );

      const incline=number(
        entry.actualIncline??entry.incline
      );

      result.push({
        date:entry.date,
        period:entry.period||"unknown",
        type:entry.type||"treadmill",
        completed,
        minutes:
          completed&&minutes!==null&&
          minutes>0&&minutes<=300
            ?minutes:null,
        speed:
          completed&&speed!==null&&speed>=0
            ?speed:null,
        incline:
          completed&&incline!==null
            ?incline:null,
        plannedMinutes:number(
          entry.plannedMinutes
        ),
        intensity:
          entry.intensity||null,
        pain:entry.pain===true
      });
    }
  }

  return result;
}

/* CARDIO ANALYSIS */

function analyzeCardio(
  records=[],days=7,date=today()
){
  const data=recentRecords(
    normalizeCardioRecords(records),
    days,date
  );

  const completed=data.filter(
    item=>item.completed
  );

  const recorded=completed.filter(
    item=>item.minutes!==null
  );

  const morning=recorded.filter(
    item=>item.period==="am"
  );

  const evening=recorded.filter(
    item=>item.period==="pm"
  );

  const planned=data.filter(
    item=>item.plannedMinutes!==null&&
      item.plannedMinutes>0
  );

  return {
    days,
    sessions:completed.length,
    recordedSessions:recorded.length,
    unknownDurationSessions:
      completed.length-recorded.length,
    totalMinutes:recorded.length
      ?round(sum(recorded.map(
        item=>item.minutes
      ))):null,
    morningMinutes:morning.length
      ?round(sum(morning.map(
        item=>item.minutes
      ))):null,
    eveningMinutes:evening.length
      ?round(sum(evening.map(
        item=>item.minutes
      ))):null,
    averageMinutes:round(
      average(recorded.map(
        item=>item.minutes
      ))
    ),
    plannedSessions:planned.length,
    adherence:planned.length
      ?round(planned.filter(
        item=>item.completed
      ).length/planned.length*100)
      :null,
    durationComplete:
      completed.length>0&&
      completed.length===recorded.length,
    painRecords:data.filter(
      item=>item.pain
    ).length
  };
}

/* RECOVERY RECORD NORMALIZATION */

function normalizeRecoveryRecords(records=[]){
  const result=new Map();

  for(const item of collection(records)){

    if(!validDate(item.date)) continue;

    const sleep=number(
      item.sleepHours??item.sleep
    );

    const fatigue=number(
      item.fatigue??item.fatigueLevel
    );

    const soreness=number(
      item.soreness??item.muscleSoreness
    );

    result.set(item.date,{
      date:item.date,
      sleepHours:
        sleep!==null&&sleep>=0&&sleep<=24
          ?sleep:null,
      fatigue:
        fatigue!==null&&
        fatigue>=1&&fatigue<=5
          ?fatigue:null,
      soreness:
        soreness!==null&&
        soreness>=1&&soreness<=5
          ?soreness:null,
      pain:item.pain===true,
      dizziness:item.dizziness===true,
      illness:item.illness===true
    });
  }

  return Array.from(result.values()).sort(
    (a,b)=>a.date.localeCompare(b.date)
  );
}

/* RECOVERY ANALYSIS */

function analyzeRecovery(
  records=[],date=today()
){
  const all=normalizeRecoveryRecords(records)
    .filter(item=>item.date<=date);

  const week=recentRecords(all,7,date);
  const lastThree=recentRecords(all,3,date);

  const latest=all[all.length-1]||null;

  const todayRecord=all.find(
    item=>item.date===date
  )||null;

  const sleepRecords=week.filter(
    item=>item.sleepHours!==null
  );

  const fatigueRecords=week.filter(
    item=>item.fatigue!==null
  );

  const averageSleep=average(
    sleepRecords.map(item=>item.sleepHours)
  );

  const averageFatigue=average(
    fatigueRecords.map(item=>item.fatigue)
  );

  const poorSleepDays=lastThree.filter(
    item=>item.sleepHours!==null&&
      item.sleepHours<6
  ).length;

  const highFatigueDays=lastThree.filter(
    item=>item.fatigue!==null&&
      item.fatigue>=4
  ).length;

  const currentSymptoms=Boolean(
    todayRecord&&(
      todayRecord.pain||
      todayRecord.dizziness||
      todayRecord.illness
    )
  );

  const highFatigue=
    highFatigueDays>=2||
    (
      todayRecord?.fatigue!==null&&
      todayRecord?.fatigue>=4
    );

  const lowSleep=
    poorSleepDays>=2||
    (
      todayRecord?.sleepHours!=null&&
      todayRecord.sleepHours<5
    );

  const enoughData=
    sleepRecords.length>=4&&
    fatigueRecords.length>=4;

  let status="insufficient";

  if(currentSymptoms||highFatigue||lowSleep){
    status="recovery";
  }else if(enoughData){
    status=averageSleep>=7&&averageFatigue<=3
      ?"normal":"review";
  }

  return {
    status,
    label:STATUS[status],
    enoughData,
    averageSleep:round(averageSleep),
    averageFatigue:round(averageFatigue),
    sleepRecordDays:sleepRecords.length,
    fatigueRecordDays:fatigueRecords.length,
    poorSleepDays,
    highFatigueDays,
    highFatigue,
    lowSleep,
    currentSymptoms,
    latest,
    todayRecord,
    allowIntensityIncrease:
      enoughData&&status==="normal"&&
      todayRecord!==null
  };
}

/* ACTUAL MEAL NUTRITION */

function getActualMealNutrition(meal={}){
  if(meal.skipped===true){
    return {
      kcal:0,
      protein:0,
      carbs:0,
      fat:0,
      complete:true,
      estimated:false
    };
  }

  const nutrition=
    meal.actualNutrition??
    meal.loggedNutrition??null;

  if(!nutrition||
     nutrition.complete===false){
    return null;
  }

  const result={};

  for(const key of [
    "kcal","protein","carbs","fat"
  ]){
    const value=number(nutrition[key]);

    if(value===null||value<0){
      return null;
    }

    result[key]=value;
  }

  return {
    ...result,
    estimated:nutrition.estimated!==false,
    complete:true
  };
}

/* DAILY DIET RECORD NORMALIZATION */

function normalizeDietRecords(records=[]){
  const result=[];

  for(const item of collection(records)){

    if(!validDate(item.date)) continue;

    const meals=Array.isArray(item.meals)
      ?item.meals
      :Object.entries(item.meals||{})
        .map(([mealType,meal])=>({
          mealType,...meal
        }));

    const target=item.target??
      item.nutritionTarget??{};

    const totals={
      kcal:0,
      protein:0,
      carbs:0,
      fat:0
    };

    let loggedMeals=0;
    let plannedMeals=0;
    let completedMeals=0;
    let unknownMeals=0;
    let freeMeals=0;
    let estimated=false;

    for(const meal of meals){

      if(!meal||meal.disabled===true||
         meal.planned===false) continue;

      plannedMeals++;

      if(meal.completed===true){
        completedMeals++;
      }

      if(meal.freeMeal===true){
        freeMeals++;
      }

      const nutrition=getActualMealNutrition(
        meal
      );

      if(!nutrition){
        unknownMeals++;
        continue;
      }

      loggedMeals++;

      for(const key of Object.keys(totals)){
        totals[key]+=nutrition[key];
      }

      if(nutrition.estimated){
        estimated=true;
      }
    }

    const complete=
      plannedMeals>=3&&
      loggedMeals===plannedMeals&&
      item.dayConfirmed===true;

    const subtotal={};

    for(const key of Object.keys(totals)){
      subtotal[key]=round(totals[key]);
    }

    result.push({
      date:item.date,
      target:{
        kcal:number(target.kcal),
        protein:number(target.protein),
        carbs:number(target.carbs),
        fat:number(target.fat)
      },
      nutrition:complete
        ?subtotal:null,
      knownSubtotal:subtotal,
      plannedMeals,
      completedMeals,
      loggedMeals,
      unknownMeals,
      freeMeals,
      estimated,
      complete
    });
  }

  return result.sort(
    (a,b)=>a.date.localeCompare(b.date)
  );
}

/* DIET ADHERENCE ANALYSIS */

function analyzeDiet(
  records=[],days=7,date=today()
){
  const data=recentRecords(
    normalizeDietRecords(records),
    days,date
  );

  const complete=data.filter(
    item=>item.complete
  );

  const calorieDays=complete.filter(item=>
    item.target.kcal!==null&&
    item.target.kcal>0
  );

  const proteinDays=complete.filter(item=>
    item.target.protein!==null&&
    item.target.protein>0
  );

  const averages={};

  for(const key of [
    "kcal","protein","carbs","fat"
  ]){
    averages[key]=round(
      average(complete.map(
        item=>item.nutrition[key]
      ))
    );
  }

  const calorieAdherence=calorieDays.length
    ?round(
      calorieDays.filter(item=>
        Math.abs(
          item.nutrition.kcal-item.target.kcal
        )<=item.target.kcal*0.15
      ).length/calorieDays.length*100
    )
    :null;

  const proteinAdherence=proteinDays.length
    ?round(
      proteinDays.filter(item=>
        item.nutrition.protein>=
          item.target.protein*0.9
      ).length/proteinDays.length*100
    )
    :null;

  const averageCalorieRatio=average(
    calorieDays.map(item=>
      item.nutrition.kcal/item.target.kcal
    )
  );

  const averageProteinRatio=average(
    proteinDays.map(item=>
      item.nutrition.protein/item.target.protein
    )
  );

  const plannedMeals=sum(
    data.map(item=>item.plannedMeals)
  );

  const completedMeals=sum(
    data.map(item=>item.completedMeals)
  );

  const minimumDays=Math.min(
    days,
    Math.ceil(days*5/7)
  );

  const enoughData=
    complete.length>=minimumDays;

  return {
    days,
    records:data,
    recordDays:data.length,
    completeDays:complete.length,
    incompleteDays:data.length-complete.length,
    enoughData,
    averages,
    calorieAdherence,
    proteinAdherence,
    averageCalorieRatio:round(
      averageCalorieRatio,3
    ),
    averageProteinRatio:round(
      averageProteinRatio,3
    ),
    plannedMeals,
    completedMeals,
    mealCompletionRate:plannedMeals
      ?round(completedMeals/plannedMeals*100)
      :null,
    freeMeals:sum(
      data.map(item=>item.freeMeals)
    ),
    unknownMeals:sum(
      data.map(item=>item.unknownMeals)
    ),
    estimated:complete.some(
      item=>item.estimated
    ),
    consistentCalorieRecords:
      enoughData&&
      calorieDays.length>=minimumDays
  };
}

/* STRENGTH COACHING ADVICE */

function createStrengthAdvice(
  analysis,recovery={}
){
  const advice=[];

  if(!analysis) return advice;

  if(analysis.current.painRecords>0){
    advice.push(createAdvice(
      "training_pain",
      "exercise","warning",
      "운동 중 통증 확인",
      "통증이 발생한 운동은 중단하고 원인을 확인해야 합니다.",
      [
        "통증이 있는 동작을 무리하게 반복하지 않기",
        "통증이 지속되면 의료 전문가 상담"
      ],
      {priority:100}
    ));
  }

  if(analysis.current.trainingDays===0){
    advice.push(createAdvice(
      "training_no_records",
      "exercise","info",
      "근력운동 기록이 없습니다",
      "현재 기록으로는 운동 성과를 판단할 수 없습니다.",
      ["운동 완료 및 실제 중량과 반복 횟수 기록"]
    ));

    return advice;
  }

  if(analysis.improvingExercises>0){
    advice.push(createAdvice(
      "training_improving",
      "exercise","success",
      "근력운동 성과가 개선되고 있습니다",
      analysis.improvingExercises+
        "개 운동에서 비교 가능한 성과 개선이 확인됐습니다.",
      ["정확한 자세와 현재 운동 습관 유지"],
      {priority:35}
    ));
  }

  if(analysis.reviewExercises>=2){
    advice.push(createAdvice(
      "training_performance_review",
      "exercise","info",
      "운동 수행능력 확인",
      "일부 운동에서 중량 또는 반복 횟수가 감소했습니다.",
      [
        "수면과 피로도 확인",
        "중량과 자세 점검",
        "무리한 중량 증가 금지"
      ],
      {priority:75}
    ));
  }

  if(recovery.status==="recovery"){
    advice.push(createAdvice(
      "training_recovery",
      "exercise","warning",
      "운동 강도 조절 필요",
      "회복 상태를 고려해 중량과 운동량 증가를 보류합니다.",
      [
        "필요에 따라 세트 수 감소",
        "가벼운 운동 또는 휴식"
      ],
      {priority:95}
    ));
  }

  return advice;
}

/* CARDIO COACHING ADVICE */

function createCardioAdvice(
  analysis,recovery={}
){
  const advice=[];

  if(!analysis) return advice;

  if(analysis.painRecords>0){
    advice.push(createAdvice(
      "cardio_pain","cardio","warning",
      "유산소 운동 중 통증 확인",
      "통증을 유발하는 유산소 운동은 중단하세요.",
      ["통증 원인 확인"],
      {priority:100}
    ));
  }

  if(analysis.unknownDurationSessions>0){
    advice.push(createAdvice(
      "cardio_duration_missing",
      "cardio","info",
      "유산소 운동 시간을 기록해주세요",
      "완료 여부와 실제 운동 시간은 별도로 관리합니다.",
      ["실제 운동 시간 입력"]
    ));
  }

  if(recovery.status==="recovery"){
    advice.push(createAdvice(
      "cardio_recovery","cardio","info",
      "유산소 강도 증가 보류",
      "회복이 필요한 날에는 아침과 저녁 운동을 모두 강행하지 않아도 됩니다.",
      ["가벼운 걷기 또는 휴식 선택"],
      {priority:85}
    ));
  }

  return advice;
}

/* DIET COACHING ADVICE */

function createDietAdvice(
  analysis,profile={},weightAnalysis={}
){
  const advice=[];

  if(!analysis||!analysis.enoughData){
    advice.push(createAdvice(
      "diet_more_data",
      "diet","info",
      "실제 식단 기록이 더 필요합니다",
      "추천 식단과 실제 섭취량을 구분하여 분석합니다.",
      [
        "실제 먹은 음식과 분량 기록",
        "양념과 간식도 함께 기록"
      ],
      {priority:55}
    ));

    return advice;
  }

  if(analysis.averageProteinRatio!==null&&
     analysis.averageProteinRatio<0.85){

    advice.push(createAdvice(
      "diet_protein_low",
      "diet","warning",
      "단백질 섭취량 확인",
      "기록된 단백질 섭취량이 개인 목표보다 낮습니다.",
      [
        "매 끼니 단백질 식품을 포함",
        "닭고기, 생선, 달걀, 두부 등을 활용"
      ],
      {priority:75}
    ));
  }

  if(analysis.averageCalorieRatio!==null&&
     analysis.averageCalorieRatio<0.8){

    advice.push(createAdvice(
      "diet_under_target",
      "diet","warning",
      "계획보다 식사량이 적습니다",
      "반복적인 섭취 부족은 회복과 운동 수행에 영향을 줄 수 있습니다.",
      [
        "누락된 식사 기록이 있는지 확인",
        "추가적인 칼로리 제한 금지",
        "규칙적인 식사 유지"
      ],
      {priority:95}
    ));
  }

  if(analysis.averageCalorieRatio!==null&&
     analysis.averageCalorieRatio>1.15){

    advice.push(createAdvice(
      "diet_over_target",
      "diet","info",
      "식사량과 영양 목표 확인",
      "기록상 평균 섭취량이 설정된 목표보다 높습니다.",
      [
        "실제 음식 분량과 양념 사용량 확인",
        "현재 목표가 현실적인지 검토",
        "다음 날 굶거나 보상 운동하지 않기"
      ],
      {priority:65}
    ));
  }

  if(analysis.calorieAdherence!==null&&
     analysis.calorieAdherence>=80&&
     analysis.proteinAdherence!==null&&
     analysis.proteinAdherence>=80){

    advice.push(createAdvice(
      "diet_consistent",
      "diet","success",
      "식단이 안정적으로 유지되고 있습니다",
      "칼로리와 단백질 목표를 꾸준히 충족하고 있습니다.",
      ["현재 식사 패턴 유지"],
      {priority:30}
    ));
  }

  if(analysis.freeMeals>0){
    advice.push(createAdvice(
      "diet_free_meal",
      "diet","info",
      "자유 식사 관리",
      "자유 식사 후에는 기존의 정상적인 식단으로 돌아가세요.",
      ["보상 단식 및 과도한 운동 금지"],
      {priority:25}
    ));
  }

  return advice;
}

/* RECOVERY COACHING ADVICE */

function createRecoveryAdvice(analysis){
  const advice=[];

  if(!analysis) return advice;

  if(analysis.currentSymptoms){
    advice.push(createAdvice(
      "recovery_symptoms",
      "recovery","warning",
      "오늘은 건강 상태를 우선 확인하세요",
      "통증, 어지럼증 또는 몸 상태 이상이 기록됐습니다.",
      [
        "무리한 운동 중단",
        "증상이 지속되거나 심하면 의료기관 상담"
      ],
      {priority:100}
    ));
  }

  if(analysis.lowSleep){
    advice.push(createAdvice(
      "recovery_sleep",
      "recovery","warning",
      "수면 부족",
      "최근 수면시간이 부족한 날이 확인됐습니다.",
      [
        "운동 강도 증가 보류",
        "충분한 수면시간 확보"
      ],
      {priority:90}
    ));
  }

  if(analysis.highFatigue){
    advice.push(createAdvice(
      "recovery_fatigue",
      "recovery","warning",
      "누적 피로 확인",
      "높은 피로도가 기록됐습니다.",
      [
        "아침과 저녁 운동량 검토",
        "필요하면 휴식일 추가"
      ],
      {priority:90}
    ));
  }

  if(!analysis.enoughData){
    advice.push(createAdvice(
      "recovery_more_data",
      "recovery","info",
      "회복 상태 기록이 부족합니다",
      "수면과 피로도 기록이 부족하면 강도 증가 추천을 제한합니다.",
      ["가능하면 수면시간과 피로도 기록"],
      {priority:45}
    ));
  }

  if(analysis.status==="normal"){
    advice.push(createAdvice(
      "recovery_normal",
      "recovery","success",
      "회복 상태가 양호합니다",
      "현재 기록에서 뚜렷한 회복 부족 신호가 확인되지 않았습니다.",
      ["현재 수면과 휴식 습관 유지"],
      {priority:25}
    ));
  }

  return advice;
}

/* END PART 2/3 */
/* STRENGTH COACHING */

function createStrengthAdvice(

  analysis,

  recovery=null,

  profile={}

){

  const advice=[];

  if(!analysis?.current){

    return advice;

  }

  const current=analysis.current;

  if(current.painRecords>0){

    advice.push(createAdvice(

      "strength_pain",

      "exercise",

      "warning",

      "통증이 발생한 운동 확인",

      "최근 운동 기록에 통증이 포함되어 있습니다.",

      [

        "통증을 유발하는 운동 중단",

        "자세와 운동 강도 확인",

        "통증이 지속되면 전문가 상담"

      ],

      {priority:100}

    ));

  }

  if(current.completedSets===0){

    advice.push(createAdvice(

      "strength_no_records",

      "exercise",

      "info",

      "근력운동 기록이 필요합니다",

      "완료된 근력운동 기록이 없습니다.",

      ["실제 수행한 세트와 반복 횟수 기록"],

      {priority:40}

    ));

    return advice;

  }

  if(current.recordedSets<

     current.completedSets){

    advice.push(createAdvice(

      "strength_missing_performance",

      "exercise",

      "info",

      "중량 및 반복 횟수 기록",

      "일부 완료 세트에 실제 운동 수치가 없습니다.",

      ["운동 상세 화면에서 실제 중량과 반복 횟수 입력"],

      {priority:40}

    ));

  }

  if(analysis.improvingExercises>0){

    advice.push(createAdvice(

      "strength_improving",

      "exercise",

      "success",

      "근력운동 성과가 개선되고 있습니다",

      analysis.improvingExercises+

      "개 운동에서 비교 가능한 성과 향상이 확인되었습니다.",

      [

        "정확한 자세 유지",

        "회복 상태를 확인한 뒤 점진적으로 진행"

      ],

      {priority:35}

    ));

  }

  if(analysis.reviewExercises>0){

    advice.push(createAdvice(

      "strength_review",

      "exercise",

      "info",

      "운동 성과 변화 확인",

      "일부 운동의 중량 또는 반복 횟수가 감소했습니다.",

      [

        "최근 수면과 식사 상태 확인",

        "무리하게 이전 중량을 달성하지 않기"

      ],

      {priority:60}

    ));

  }

  if(recovery?.status==="recovery"){

    advice.push(createAdvice(

      "strength_recovery",

      "exercise",

      "warning",

      "운동 강도 증가 보류",

      "회복 상태를 고려해 현재 운동량을 재검토하세요.",

      ["필요하면 세트 감소 또는 휴식"],

      {priority:90}

    ));

  }

  return advice;

}

/* CARDIO COACHING */

function createCardioAdvice(

  analysis,

  recovery=null

){

  const advice=[];

  if(!analysis) return advice;

  if(analysis.painRecords>0){

    advice.push(createAdvice(

      "cardio_pain",

      "exercise",

      "warning",

      "유산소 운동 중 통증 확인",

      "통증이 발생한 유산소 운동을 중단하고 상태를 확인하세요.",

      ["속도와 경사 증가 보류"],

      {priority:100}

    ));

    return advice;

  }

  if(analysis.unknownDurationSessions>0){

    advice.push(createAdvice(

      "cardio_missing_duration",

      "exercise",

      "info",

      "실제 유산소 시간을 기록하세요",

      "완료 여부는 확인되지만 일부 운동시간이 기록되지 않았습니다.",

      ["실제로 수행한 시간 입력"],

      {priority:35}

    ));

  }

  if(recovery?.status==="recovery"){

    advice.push(createAdvice(

      "cardio_recovery",

      "exercise",

      "warning",

      "유산소 강도를 낮춰주세요",

      "피로와 회복 상태에 맞춰 가벼운 운동 또는 휴식을 선택하세요.",

      [

        "경사와 속도 증가 보류",

        "놓친 운동을 보충하기 위한 추가 운동 금지"

      ],

      {priority:85}

    ));

  }else if(

    analysis.adherence!==null&&

    analysis.adherence>=80

  ){

    advice.push(createAdvice(

      "cardio_consistent",

      "exercise",

      "success",

      "유산소 운동을 꾸준히 수행하고 있습니다",

      "기록된 계획 대비 완료율이 안정적입니다.",

      ["현재 운동 강도 유지"],

      {priority:25}

    ));

  }

  return advice;

}

/* END PART 2/3 - CONTINUATION A */
/* SMART COACH - PART 2/3-B */

/* ACTUAL MEAL NUTRITION */

function getActualMealNutrition(meal={}){
  if(meal.skipped===true){
    return {
      kcal:0,
      protein:0,
      carbs:0,
      fat:0,
      complete:true,
      estimated:false
    };
  }

  const nutrition=
    meal.actualNutrition??
    meal.loggedNutrition??null;

  if(!nutrition||
     nutrition.complete===false){
    return null;
  }

  const result={};

  for(const key of [
    "kcal","protein","carbs","fat"
  ]){
    const value=number(nutrition[key]);

    if(value===null||value<0){
      return null;
    }

    result[key]=value;
  }

  return {
    ...result,
    estimated:nutrition.estimated!==false,
    complete:true
  };
}

/* DAILY DIET RECORDS */

function normalizeDietRecords(records=[]){
  const result=[];

  for(const item of collection(records)){

    if(!validDate(item.date)) continue;

    const meals=Array.isArray(item.meals)
      ?item.meals
      :Object.entries(item.meals||{})
        .map(([mealType,meal])=>({
          mealType,...meal
        }));

    const target=item.target??
      item.nutritionTarget??{};

    const totals={
      kcal:0,
      protein:0,
      carbs:0,
      fat:0
    };

    let loggedMeals=0;
    let plannedMeals=0;
    let completedMeals=0;
    let unknownMeals=0;
    let freeMeals=0;
    let estimated=false;

    for(const meal of meals){

      if(!meal||meal.disabled===true){
        continue;
      }

      const planned=meal.planned!==false;

      if(planned){
        plannedMeals++;

        if(meal.completed===true){
          completedMeals++;
        }
      }

      if(meal.freeMeal===true){
        freeMeals++;
      }

      const nutrition=
        getActualMealNutrition(meal);

      if(!nutrition){

        if(planned||
           meal.completed===true){
          unknownMeals++;
        }

        continue;
      }

      loggedMeals++;

      for(const key of Object.keys(totals)){
        totals[key]+=nutrition[key];
      }

      if(nutrition.estimated){
        estimated=true;
      }
    }

    const complete=
      plannedMeals>=3&&
      unknownMeals===0&&
      item.dayConfirmed===true;

    const subtotal={};

    for(const key of Object.keys(totals)){
      subtotal[key]=round(totals[key]);
    }

    result.push({
      date:item.date,
      target:{
        kcal:number(target.kcal),
        protein:number(target.protein),
        carbs:number(target.carbs),
        fat:number(target.fat)
      },
      nutrition:complete?subtotal:null,
      knownSubtotal:subtotal,
      plannedMeals,
      completedMeals,
      loggedMeals,
      unknownMeals,
      freeMeals,
      estimated,
      complete
    });
  }

  return result.sort(
    (a,b)=>a.date.localeCompare(b.date)
  );
}

/* DIET ANALYSIS */

function analyzeDiet(
  records=[],days=7,date=today()
){
  const data=recentRecords(
    normalizeDietRecords(records),
    days,date
  );

  const complete=data.filter(
    item=>item.complete
  );

  const calorieDays=complete.filter(item=>
    item.target.kcal!==null&&
    item.target.kcal>0
  );

  const proteinDays=complete.filter(item=>
    item.target.protein!==null&&
    item.target.protein>0
  );

  const averages={};

  for(const key of [
    "kcal","protein","carbs","fat"
  ]){
    averages[key]=round(
      average(complete.map(
        item=>item.nutrition[key]
      ))
    );
  }

  const calorieAdherence=
    calorieDays.length
      ?round(
        calorieDays.filter(item=>
          Math.abs(
            item.nutrition.kcal-
            item.target.kcal
          )<=item.target.kcal*0.15
        ).length/calorieDays.length*100
      )
      :null;

  const proteinAdherence=
    proteinDays.length
      ?round(
        proteinDays.filter(item=>
          item.nutrition.protein>=
          item.target.protein*0.9
        ).length/proteinDays.length*100
      )
      :null;

  const averageCalorieRatio=average(
    calorieDays.map(item=>
      item.nutrition.kcal/item.target.kcal
    )
  );

  const averageProteinRatio=average(
    proteinDays.map(item=>
      item.nutrition.protein/item.target.protein
    )
  );

  const plannedMeals=sum(
    data.map(item=>item.plannedMeals)
  );

  const completedMeals=sum(
    data.map(item=>item.completedMeals)
  );

  const minimumDays=Math.min(
    days,Math.ceil(days*5/7)
  );

  const enoughData=
    complete.length>=minimumDays;

  return {
    days,
    records:data,
    recordDays:data.length,
    completeDays:complete.length,
    incompleteDays:data.length-complete.length,
    enoughData,
    averages,
    calorieAdherence,
    proteinAdherence,
    averageCalorieRatio:round(
      averageCalorieRatio,3
    ),
    averageProteinRatio:round(
      averageProteinRatio,3
    ),
    plannedMeals,
    completedMeals,
    mealCompletionRate:plannedMeals
      ?round(
        completedMeals/plannedMeals*100
      )
      :null,
    freeMeals:sum(
      data.map(item=>item.freeMeals)
    ),
    unknownMeals:sum(
      data.map(item=>item.unknownMeals)
    ),
    estimated:complete.some(
      item=>item.estimated
    ),
    consistentCalorieRecords:
      enoughData&&
      calorieDays.length>=minimumDays
  };
}

/* DIET COACHING */

function createDietAdvice(
  analysis,
  profile={},
  weightAnalysis={}
){
  const advice=[];

  if(!analysis||!analysis.enoughData){

    advice.push(createAdvice(
      "diet_more_data",
      "diet","info",
      "실제 식단 기록이 필요합니다",
      "추천 식단과 실제 섭취량을 구분하여 분석합니다.",
      [
        "실제 먹은 음식과 분량 기록",
        "양념과 간식도 함께 기록"
      ],
      {priority:55}
    ));

    return advice;
  }

  if(
    analysis.averageProteinRatio!==null&&
    analysis.averageProteinRatio<0.85
  ){

    advice.push(createAdvice(
      "diet_protein_low",
      "diet","warning",
      "단백질 섭취량 확인",
      "기록된 단백질 섭취량이 개인 목표보다 낮습니다.",
      [
        "매 끼니 단백질 식품 포함",
        "닭고기, 생선, 달걀, 두부 활용"
      ],
      {priority:75}
    ));
  }

  if(
    analysis.averageCalorieRatio!==null&&
    analysis.averageCalorieRatio<0.8
  ){

    advice.push(createAdvice(
      "diet_under_target",
      "diet","warning",
      "계획보다 식사량이 적습니다",
      "반복적인 섭취 부족은 회복과 운동 수행에 영향을 줄 수 있습니다.",
      [
        "누락된 식사 기록 확인",
        "추가적인 칼로리 제한 금지",
        "규칙적인 식사 유지"
      ],
      {priority:95}
    ));
  }

  if(
    analysis.averageCalorieRatio!==null&&
    analysis.averageCalorieRatio>1.15
  ){

    advice.push(createAdvice(
      "diet_over_target",
      "diet","info",
      "식사량과 영양 목표 확인",
      "기록상 평균 섭취량이 설정된 목표보다 높습니다.",
      [
        "실제 식사량과 양념 사용량 확인",
        "현재 목표가 현실적인지 검토",
        "보상 단식 및 과도한 운동 금지"
      ],
      {priority:65}
    ));
  }

  if(
    analysis.calorieAdherence!==null&&
    analysis.calorieAdherence>=80&&
    analysis.proteinAdherence!==null&&
    analysis.proteinAdherence>=80
  ){

    advice.push(createAdvice(
      "diet_consistent",
      "diet","success",
      "식단이 안정적입니다",
      "칼로리와 단백질 목표를 꾸준히 충족하고 있습니다.",
      ["현재 식사 패턴 유지"],
      {priority:30}
    ));
  }

  if(analysis.freeMeals>0){

    advice.push(createAdvice(
      "diet_free_meal",
      "diet","info",
      "자유 식사 관리",
      "자유 식사 후에는 기존의 정상적인 식단으로 돌아가세요.",
      ["보상 단식 및 과도한 운동 금지"],
      {priority:25}
    ));
  }

  if(
    weightAnalysis.weeklyLossPercent!==null&&
    weightAnalysis.weeklyLossPercent>1
  ){

    advice.push(createAdvice(
      "diet_fast_loss",
      "diet","warning",
      "추가적인 식사량 감소 보류",
      "현재 감량 속도를 고려하여 섭취량을 더 줄이지 않습니다.",
      ["충분한 영양 섭취와 회복 상태 확인"],
      {priority:95}
    ));
  }

  return advice;
}

/* RECOVERY FIELD COMPATIBILITY */

function normalizeRecoverySummary(value={}){
  return {
    ...value,
    sleepRecordDays:
      value.sleepRecordDays??
      value.sleepRecordCount??0,
    fatigueRecordDays:
      value.fatigueRecordDays??
      value.fatigueRecordCount??0,
    allowIntensityIncrease:
      value.allowWeightIncrease===true
  };
}

/* END PART 2/3-B */
/* END PART 2/3 */
/* SMART COACH - PART 3/3 */

/* ANALYSIS INPUT */

function normalizeAnalysisInput(input={}){
  return {
    profile:input.profile||{},
    weights:input.weights??input.weightRecords??{},
    body:input.body??input.bodyRecords??input.bodyMetrics??{},
    exercise:input.exercise??input.exerciseRecords??input.workouts??{},
    cardio:input.cardio??input.cardioRecords??{},
    diet:input.diet??input.dietRecords??{},
    recovery:input.recovery??input.recoveryRecords??{},
    schedule:input.schedule??input.plans??{},
    history:input.history??input.planHistory??[],
    date:validDate(input.date)?input.date:today()
  };
}

/* SCORE CALCULATION */

function calculateScores(analysis={}){
  const w=analysis.weight||{};
  const d=analysis.diet||{};
  const s=analysis.strength||{};
  const c=analysis.cardio||{};
  const r=analysis.recovery||{};

  let body=null;
  let diet=null;
  let exercise=null;
  let recovery=null;

  if(w.enoughData){
    if(w.status==="completed") body=100;
    else if(w.weeklyLossPercent>1) body=50;
    else if(w.status==="normal") body=90;
    else if(w.plateauPossible) body=65;
    else body=70;
  }

  if(d.enoughData){
    diet=average([
      d.calorieAdherence,
      d.proteinAdherence
    ]);
  }

  if(s.current?.trainingDays>0||
     c.sessions>0){
    const parts=[];

    if(c.adherence!==null&&
       c.adherence!==undefined){
      parts.push(c.adherence);
    }

    if(s.adherence!==null&&
       s.adherence!==undefined){
      parts.push(s.adherence);
    }

    exercise=average(parts);
  }

  if(r.enoughData){
    const sleep=clamp(
      r.averageSleep/7*100,0,100
    );

    const fatigue=clamp(
      (5-r.averageFatigue)/4*100,0,100
    );

    recovery=average([sleep,fatigue]);
  }

  if(r.currentSymptoms) recovery=0;

  const scores={
    body:round(body),
    diet:round(diet),
    exercise:round(exercise),
    recovery:round(recovery)
  };

  const values=Object.values(scores)
    .filter(value=>value!==null);

  return {
    ...scores,
    overall:values.length>=3
      ?round(average(values)):null,
    availableCategories:values.length,
    complete:values.length===4,
    explanation:
      "기록 기반 참고 점수이며 건강 상태나 의학적 평가를 의미하지 않습니다."
  };
}

/* PLANNED TRAINING ADHERENCE */

function analyzeTrainingAdherence(
  schedule={},records=[],days=7,date=today()
){
  const plans=recentRecords(
    schedule,days,date
  );

  const actual=recentRecords(
    normalizeExerciseRecords(records),
    days,date
  );

  const completedDates=new Set(
    actual.filter(item=>
      getCompletedSets(item).length>0
    ).map(item=>item.date)
  );

  const plannedDates=plans.filter(item=>{
    const routine=
      item.routine??item.type??item.workoutType;

    return ["A","B","C","PUSH","PULL","LEGS"]
      .includes(String(routine).toUpperCase())&&
      item.cancelled!==true;
  }).map(item=>item.date);

  const unique=[...new Set(plannedDates)];

  const completed=unique.filter(
    day=>completedDates.has(day)
  );

  return {
    plannedDays:unique.length,
    completedDays:completed.length,
    adherence:unique.length
      ?round(completed.length/unique.length*100)
      :null,
    missedDays:unique.filter(
      day=>!completedDates.has(day)&&day<date
    )
  };
}

/* FULL PERSONAL ANALYSIS */

function analyze(input={}){
  const data=normalizeAnalysisInput(input);

  const date=data.date;

  const weight=analyzeWeight(
    data.weights,data.profile,date
  );

  const profile=normalizeProfile({
    ...data.profile,
    currentWeight:weight.currentWeight??
      data.profile.currentWeight??
      data.profile.startWeight
  });

  const nutritionTargets=
    calculateNutritionTargets(
      profile,profile.currentWeight
    );

  const body=analyzeBodyComposition(
    data.body,date
  );

  const goal=estimateGoalDate(
    weight,profile,date
  );

  const strength=analyzeStrength(
    data.exercise,7,date
  );

  const adherence=analyzeTrainingAdherence(
    data.schedule,data.exercise,7,date
  );

  strength.adherence=adherence.adherence;
  strength.planAdherence=adherence;

  const cardio=analyzeCardio(
    data.cardio,7,date
  );

  const diet=analyzeDiet(
    data.diet,7,date
  );

  const recovery=normalizeRecoverySummary(
    analyzeRecovery(data.recovery,date)
  );

  const result={
    date,
    profile,
    weight,
    body,
    goal,
    nutritionTargets,
    strength,
    cardio,
    diet,
    recovery
  };

  result.scores=calculateScores(result);

  result.advice=buildAdvice(
    result,profile,date
  );

  result.adjustments=proposeAdjustments(
    result,{
      profile,
      history:data.history,
      date,
      dietRecords:data.diet,
      recoveryRecords:data.recovery
    }
  );

  return result;
}

/* COMBINED COACHING ADVICE */

function buildAdvice(
  analysis,profile={},date=today()
){
  const advice=[
    ...createWeightAdvice(
      analysis.weight,profile,date
    ),
    ...createStrengthAdvice(
      analysis.strength,analysis.recovery,profile
    ),
    ...createCardioAdvice(
      analysis.cardio,analysis.recovery
    ),
    ...createDietAdvice(
      analysis.diet,profile,analysis.weight
    ),
    ...createRecoveryAdvice(
      analysis.recovery
    )
  ];

  if(analysis.weight?.plateauPossible){
    advice.push(
      ...analyzePlateau(analysis)
    );
  }

  if(analysis.goal?.warning){
    advice.push(createAdvice(
      "goal_schedule_review",
      "body","warning",
      "목표 일정 확인",
      analysis.goal.warning,
      ["목표 날짜를 유연하게 조정"],
      {priority:85,requiresApproval:true}
    ));
  }

  if(analysis.nutritionTargets?.complete===false){
    advice.push(createAdvice(
      "nutrition_profile_missing",
      "diet","info",
      "개인 신체 정보 확인",
      "영양 목표를 계산하는 데 필요한 정보가 부족합니다.",
      ["개인 설정에서 신체 정보 확인"],
      {priority:60}
    ));
  }

  const unique=new Map();

  for(const item of advice){
    if(item?.id) unique.set(item.id,item);
  }

  return Array.from(unique.values())
    .sort((a,b)=>b.priority-a.priority);
}

/* WEIGHT PLATEAU ANALYSIS */

function analyzePlateau(analysis={}){
  const advice=[];

  const w=analysis.weight||{};
  const d=analysis.diet||{};
  const r=analysis.recovery||{};

  if(!w.plateauPossible) return advice;

  if(!d.enoughData){
    advice.push(createAdvice(
      "plateau_diet_data",
      "body","info",
      "정체 원인을 판단하기 어렵습니다",
      "식단 기록이 부족해 실제 섭취량을 확인할 수 없습니다.",
      [
        "최소 1~2주간 실제 식사량 기록",
        "현재 칼로리 목표 유지"
      ],
      {priority:80}
    ));
  }

  if(r.status==="recovery"){
    advice.push(createAdvice(
      "plateau_recovery",
      "body","warning",
      "회복 상태 우선 확인",
      "피로와 수면 부족이 체중 변화에 영향을 줄 가능성이 있습니다.",
      [
        "충분한 수면과 휴식",
        "칼로리 추가 감소 보류",
        "운동량 증가 보류"
      ],
      {priority:95}
    ));
  }

  if(d.averageCalorieRatio!=null&&
     d.averageCalorieRatio>1.15){
    advice.push(createAdvice(
      "plateau_intake_review",
      "diet","info",
      "실제 섭취량 확인",
      "기록된 식사량이 개인 목표보다 높습니다.",
      [
        "식용유와 소스 사용량 확인",
        "간식 및 외식 기록 확인"
      ],
      {priority:75}
    ));
  }

  if(d.averageCalorieRatio!=null&&
     d.averageCalorieRatio<0.85){
    advice.push(createAdvice(
      "plateau_under_eating",
      "diet","warning",
      "식사량을 더 줄이지 마세요",
      "기록상 섭취량이 이미 낮습니다.",
      [
        "영양 섭취와 기록 정확도 확인",
        "필요한 경우 전문가 상담"
      ],
      {priority:95}
    ));
  }

  advice.push(createAdvice(
    "plateau_other_factors",
    "body","info",
    "체중 이외의 변화도 확인하세요",
    "수분, 염분, 장 내용물 및 운동 후 변화로 체중 추세가 영향을 받을 수 있습니다.",
    [
      "허리둘레와 근력 변화 확인",
      "단기간 체중 변동에 따른 계획 변경 금지"
    ],
    {priority:65}
  ));

  return advice;
}

/* ADJUSTMENT HISTORY */

function getLastAdjustment(history=[],category){
  return collection(history)
    .filter(item=>
      item.category===category&&
      item.status==="applied"&&
      validDate(item.appliedDate??item.date)
    )
    .sort((a,b)=>
      (a.appliedDate??a.date).localeCompare(
        b.appliedDate??b.date
      )
    ).pop()||null;
}

function canAdjust(
  history=[],category,date=today(),days=14
){
  const last=getLastAdjustment(
    history,category
  );

  if(!last) return true;

  const elapsed=daysBetween(
    last.appliedDate??last.date,date
  );

  return elapsed!==null&&elapsed>=days;
}

function createAdjustment(
  category,action,reason,changes={},
  options={}
){
  const date=options.date||today();

  return {
    id:[
      category,action,date
    ].join("_"),
    date,
    category,
    action,
    reason,
    changes:clone(changes),
    status:"proposed",
    effectiveDate:options.immediate===true
      ?date:addDays(date,1),
    requiresApproval:
      options.requiresApproval!==false,
    priority:options.priority??50,
    reviewAfterDays:
      options.reviewAfterDays??14,
    preserveCompletedRecords:true,
    preservePastPlans:true
  };
}

/* SMART AUTO PLAN ADJUSTMENT PROPOSALS */

function proposeAdjustments(
  analysis={},options={}
){
  const date=options.date||
    analysis.date||today();

  const history=options.history||[];

  const profile=options.profile||
    analysis.profile||{};

  const w=analysis.weight||{};
  const d=analysis.diet||{};
  const r=analysis.recovery||{};
  const n=analysis.nutritionTargets||{};

  const result=[];

  const diet21=analyzeDiet(
    options.dietRecords||{},21,date
  );

  const recovery21=recentRecords(
    normalizeRecoveryRecords(
      options.recoveryRecords||{}
    ),21,date
  );

  const recentSymptoms=recovery21.some(
    item=>item.pain||
      item.dizziness||item.illness
  );

  const autoNutrition=
    profile.autoNutrition!==false;

  const autoTraining=
    profile.autoTraining!==false;

  const autoCardio=
    profile.autoCardio!==false;

  const insufficientRecovery=
    !r.enoughData||
    r.status!=="normal";

  const safetyConcern=
    r.currentSymptoms||
    r.status==="recovery"||
    (w.weeklyLossPercent!=null&&
     w.weeklyLossPercent>1)||
    (d.averageCalorieRatio!=null&&
     d.averageCalorieRatio<0.8);

  if(r.currentSymptoms){
    result.push(createAdjustment(
      "training","pause",
      "오늘 몸 상태 이상이 기록되었습니다.",
      {
        pauseStrength:true,
        pauseCardio:true,
        increaseIntensity:false
      },
      {
        date,
        immediate:true,
        priority:100,
        requiresApproval:true,
        reviewAfterDays:1
      }
    ));

    return result;
  }

  if(autoTraining&&
     r.status==="recovery"){
    result.push(createAdjustment(
      "training","recovery",
      "수면 부족 또는 높은 피로도가 확인되었습니다.",
      {
        increaseIntensity:false,
        suggestRestDay:true,
        setMultiplier:0.75
      },
      {
        date,
        priority:95,
        reviewAfterDays:2
      }
    ));
  }

  if(autoCardio&&
     r.status==="recovery"){
    result.push(createAdjustment(
      "cardio","reduce",
      "회복 상태에 맞춰 유산소 강도를 검토합니다.",
      {
        increaseIntensity:false,
        optionalMorningCardio:true,
        optionalEveningCardio:true
      },
      {
        date,
        priority:90,
        reviewAfterDays:2
      }
    ));
  }

  if(w.status==="completed"&&
     w.currentWeight!=null){
    result.push(createAdjustment(
      "nutrition","maintenance",
      "목표 체중에 도달하여 유지 계획 검토가 필요합니다.",
      {
        mode:"maintenance",
        stopFurtherDeficit:true
      },
      {
        date,
        priority:90,
        requiresApproval:true
      }
    ));

    return result;
  }

  if(w.weeklyLossPercent!=null&&
     w.weeklyLossPercent>1){
    result.push(createAdjustment(
      "nutrition","review_fast_loss",
      "최근 감량 속도가 빠릅니다.",
      {
        preventCalorieReduction:true,
        reviewEnergyIntake:true
      },
      {
        date,
        priority:95,
        requiresApproval:true
      }
    ));

    return result;
  }

  if(d.averageCalorieRatio!=null&&
     d.averageCalorieRatio<0.8){
    result.push(createAdjustment(
      "nutrition","review_low_intake",
      "평균 섭취량이 개인 목표보다 낮습니다.",
      {
        preventCalorieReduction:true,
        reviewActualIntake:true
      },
      {date,priority:95}
    ));

    return result;
  }

  if(safetyConcern||
     insufficientRecovery||
     recentSymptoms){
    return result;
  }

  const plateauEligible=
    w.plateauPossible===true&&
    w.enoughData===true&&
    w.daysSinceLastRecord!=null&&
    w.daysSinceLastRecord<=3&&
    diet21.consistentCalorieRecords===true&&
    diet21.averageCalorieRatio!=null&&
    diet21.averageCalorieRatio>=0.9&&
    diet21.averageCalorieRatio<=1.1&&
    diet21.calorieAdherence>=80&&
    diet21.proteinAdherence>=80;

  if(!plateauEligible){
    return result;
  }

  if(!canAdjust(
    history,"nutrition",date,
    CONFIG.adjustmentIntervalDays
  )||!canAdjust(
    history,"cardio",date,
    CONFIG.adjustmentIntervalDays
  )){
    return result;
  }

  if(autoNutrition&&
     profile.nutritionMode!=="custom"&&
     n.complete&&n.mode==="loss"&&
     Number.isFinite(n.kcal)&&
     Number.isFinite(n.minimumCalories)){

    const currentCalories=number(
      profile.calorieTarget
    )??n.kcal;

    const newCalories=currentCalories-
      CONFIG.maxCalorieAdjustment;

    if(newCalories>=n.minimumCalories&&
       newCalories>=n.tdee*0.8){

      result.push(createAdjustment(
        "nutrition","small_decrease",
        "충분한 기록에서 체중 정체 가능성이 확인되어 소폭 조정을 검토합니다.",
        {
          previousCalories:currentCalories,
          calorieTarget:newCalories,
          proteinTarget:n.protein,
          recalculateMacros:true
        },
        {
          date,
          priority:60,
          requiresApproval:true,
          reviewAfterDays:14
        }
      ));

      return result;
    }
  }

  if(autoCardio&&
     analysis.cardio?.durationComplete===true&&
     analysis.cardio?.adherence>=80&&
     r.allowIntensityIncrease===true){

    result.push(createAdjustment(
      "cardio","review_small_increase",
      "식단과 회복 상태를 유지하면서 활동량 조정을 검토합니다.",
      {
        suggestedAdditionalMinutes:5,
        maximumChangedSessionsPerWeek:2,
        increaseSpeed:false,
        increaseIncline:false,
        addExtraTrainingDay:false
      },
      {
        date,
        priority:55,
        requiresApproval:true,
        reviewAfterDays:14
      }
    ));
  }

  return result;
}

/* TRAINING PHASE RECOMMENDATION */

function recommendTrainingPhase(
  profile={},analysis={},options={}
){
  const date=options.date||
    analysis.date||today();

  const startDate=profile.startDate;

  const elapsed=validDate(startDate)
    ?Math.max(
      0,daysBetween(startDate,date)
    ):0;

  const recovery=analysis.recovery||{};
  const strength=analysis.strength||{};

  let phase="adaptation";

  const canProgress=
    recovery.enoughData===true&&
    recovery.status==="normal"&&
    strength.current?.painRecords===0&&
    strength.adherence!=null&&
    strength.adherence>=80&&
    strength.current?.trainingDays>=3;

  if(elapsed>=28&&canProgress){
    phase="development";
  }

  if(elapsed>=56&&canProgress&&
     strength.current.trainingDays>=4){
    phase="continuous";
  }

  if(recovery.status==="recovery"||
     recovery.currentSymptoms){
    phase="recovery";
  }

  const phases={
    adaptation:{
      name:"적응 단계",
      weeklyStrengthDays:3,
      exercisesPerSession:4,
      setsPerExercise:2,
      minReps:8,
      maxReps:15,
      morningCardioMinutes:20,
      eveningCardioMinutes:10,
      rotation:["A","B","C"]
    },
    development:{
      name:"발전 단계",
      weeklyStrengthDays:4,
      exercisesPerSession:5,
      setsPerExercise:3,
      minReps:8,
      maxReps:15,
      morningCardioMinutes:25,
      eveningCardioMinutes:15,
      rotation:["A","B","C","R"]
    },
    continuous:{
      name:"순환 훈련 단계",
      weeklyStrengthDays:5,
      exercisesPerSession:5,
      setsPerExercise:3,
      minReps:8,
      maxReps:15,
      morningCardioMinutes:30,
      eveningCardioMinutes:15,
      rotation:["A","B","C","R"]
    },
    recovery:{
      name:"회복 단계",
      weeklyStrengthDays:null,
      exercisesPerSession:null,
      setsPerExercise:null,
      morningCardioMinutes:0,
      eveningCardioMinutes:0,
      rotation:["R"],
      reviewRequired:true
    }
  };

  return {
    phase,
    elapsedDays:elapsed,
    canProgress,
    requiresApproval:
      phase==="recovery"||
      phase!==profile.trainingPhase,
    ...clone(phases[phase])
  };
}

/* PERIOD REPORT */

function createPeriodReport(
  input={},days=7
){
  const data=normalizeAnalysisInput(input);
  const date=data.date;
  const startDate=addDays(date,-(days-1));

  const weights=recentRecords(
    normalizeWeightRecords(data.weights),
    days,date
  );

  const body=analyzeBodyComposition(
    recentRecords(data.body,days,date),
    date
  );

  const strength=analyzeStrength(
    data.exercise,days,date
  );

  const cardio=analyzeCardio(
    data.cardio,days,date
  );

  const diet=analyzeDiet(
    data.diet,days,date
  );

  const recovery=recentRecords(
    normalizeRecoveryRecords(data.recovery),
    days,date
  );

  const adherence=analyzeTrainingAdherence(
    data.schedule,data.exercise,days,date
  );

  const firstWeight=weights[0]||null;

  const lastWeight=
    weights[weights.length-1]||null;

  const weightChange=
    weights.length>=2
      ?round(
        lastWeight.weight-firstWeight.weight,2
      ):null;

  const highlights=[];

  if(strength.improvingExercises>0){
    highlights.push(
      "비교 가능한 운동 성과 개선: "+
      strength.improvingExercises+"개"
    );
  }

  if(adherence.adherence!=null){
    highlights.push(
      "근력운동 실시율: "+
      adherence.adherence+"%"
    );
  }

  if(diet.enoughData&&
     diet.proteinAdherence>=80){
    highlights.push(
      "단백질 목표 달성률 양호"
    );
  }

  if(weights.length<4){
    highlights.push(
      "체중 추세 판단에 필요한 기록 부족"
    );
  }

  return {
    type:days===7?"weekly":
      days>=28?"monthly":"custom",
    startDate,
    endDate:date,
    days,
    generatedAt:new Date().toISOString(),
    weight:{
      records:weights,
      recordCount:weights.length,
      firstWeight:firstWeight?.weight??null,
      lastWeight:lastWeight?.weight??null,
      change:weightChange,
      average:round(
        average(weights.map(item=>item.weight)),2
      ),
      trend:calculateWeightTrend(weights)
    },
    body,
    strength,
    cardio,
    diet,
    adherence,
    recovery:{
      averageSleep:round(
        average(recovery.map(item=>item.sleepHours))
      ),
      averageFatigue:round(
        average(recovery.map(item=>item.fatigue))
      ),
      recordDays:recovery.length,
      symptomDays:recovery.filter(
        item=>item.pain||
          item.dizziness||item.illness
      ).length
    },
    highlights,
    estimated:
      diet.estimated===true
  };
}

/* WEEKLY REPORT */

function createWeeklyReport(input={}){
  const report=createPeriodReport(input,7);

  const analysis=analyze(input);

  return {
    ...report,
    scores:analysis.scores,
    advice:analysis.advice,
    suggestedAdjustments:
      analysis.adjustments,
    goal:analysis.goal
  };
}

/* MONTHLY REPORT */

function createMonthlyReport(
  input={},month=null
){
  const data=normalizeAnalysisInput(input);

  const selected=month||
    data.date.slice(0,7);

  if(!/^\d{4}-\d{2}$/.test(selected)){
    throw new Error("월 선택 오류");
  }

  const first=selected+"-01";

  if(!validDate(first)){
    throw new Error("월 선택 오류");
  }

  if(first>data.date){
    throw new Error(
      "미래 월의 실제 기록은 분석할 수 없습니다."
    );
  }

  const end=new Date(first+"T00:00:00Z");

  end.setUTCMonth(end.getUTCMonth()+1);
  end.setUTCDate(0);

  const monthEnd=end.toISOString().slice(0,10);

  const last=monthEnd>data.date
    ?data.date:monthEnd;

  const days=daysBetween(first,last)+1;

  const report=createPeriodReport(
    {...data,date:last},
    days
  );

  return {
    ...report,
    type:"monthly",
    month:selected,
    startDate:first,
    endDate:last,
    partial:last!==monthEnd
  };
}

/* ADJUSTMENT DEDUPLICATION */

function getAdjustmentKey(item={}){
  return [
    item.category||"",
    item.action||"",
    JSON.stringify(item.changes||{})
  ].join("|");
}

function filterNewAdjustments(
  proposals=[],history=[]
){
  const existing=collection(history);

  return proposals.filter(item=>{
    const key=getAdjustmentKey(item);

    return !existing.some(previous=>{
      const pending=
        previous.status==="proposed"||
        previous.status==="pending";

      const sameDay=
        previous.date===item.date;

      return getAdjustmentKey(previous)===key&&
        (pending||sameDay);
    });
  });
}

/* DAILY COACH RESULT */

function createDailyCoach(input={}){
  const data=normalizeAnalysisInput(input);

  const analysis=analyze(data);

  const phase=recommendTrainingPhase(
    analysis.profile,analysis,
    {date:data.date}
  );

  const adjustments=filterNewAdjustments(
    analysis.adjustments,data.history
  );

  const urgent=analysis.advice.filter(
    item=>item.priority>=90
  );

  return {
    date:data.date,
    mode:"local_rule_based",
    version:VERSION,
    analysis,
    scores:analysis.scores,
    phase,
    urgent,
    advice:analysis.advice,
    adjustments,
    requiresAttention:urgent.length>0,
    generatedAt:new Date().toISOString()
  };
}

/* AUTOMATIC LOAD PROPOSALS */

function buildLoadRecommendations(
  exerciseIds=[],records=[],
  recovery={},options={}
){
  const result={};

  for(const exerciseId of exerciseIds){
    const settings=
      options.exerciseSettings?.[exerciseId]||{};

    const recommendation=recommendNextWeight(
      exerciseId,records,{
        ...settings,
        date:options.date||today(),
        recoveryStatus:recovery.status,
        highFatigue:recovery.highFatigue,
        lowSleep:recovery.lowSleep,
        pain:recovery.currentSymptoms
      }
    );

    if(
      recommendation.action==="increase"&&
      recovery.allowIntensityIncrease!==true
    ){
      recommendation.action="maintain";
      recommendation.recommendedWeight=
        recommendation.currentWeight;

      recommendation.reason=
        "회복 상태 확인이 충분하지 않아 중량 증가를 보류합니다.";
    }

    result[exerciseId]=recommendation;
  }

  return result;
}

/* PLAN CHANGE SAFETY CHECK */

function validateAdjustment(
  adjustment,analysis={}
){
  const errors=[];

  if(!adjustment||
     typeof adjustment!=="object"){
    return {
      valid:false,
      errors:["잘못된 변경 요청"]
    };
  }

  if(adjustment.preservePastPlans!==true){
    errors.push("과거 계획 변경 금지");
  }

  if(
    adjustment.preserveCompletedRecords!==true
  ){
    errors.push("완료 기록 변경 금지");
  }

  const changes=adjustment.changes||{};

  if(changes.calorieTarget!=null){
    const target=number(
      changes.calorieTarget
    );

    const minimum=
      analysis.nutritionTargets?.minimumCalories;

    if(target===null||
       !Number.isFinite(minimum)||
       target<minimum){
      errors.push("칼로리 안전 범위 확인 필요");
    }

    if(
      analysis.recovery?.status!=="normal"||
      analysis.recovery?.enoughData!==true
    ){
      errors.push("회복 상태 확인 필요");
    }

    if(
      analysis.weight?.weeklyLossPercent>1
    ){
      errors.push("빠른 감량 중 식사량 감소 금지");
    }

    if(
      analysis.diet?.averageCalorieRatio!=null&&
      analysis.diet.averageCalorieRatio<0.8
    ){
      errors.push("섭취 부족 상태 확인 필요");
    }

    if(
      changes.previousCalories!=null&&
      changes.previousCalories-target>
        CONFIG.maxCalorieAdjustment
    ){
      errors.push("칼로리 변경 폭 초과");
    }
  }

  if(adjustment.requiresApproval!==true){
    errors.push("사용자 승인 필요");
  }

  return {
    valid:errors.length===0,
    errors
  };
}

/* DATA COMPATIBILITY */

function getRecoveryAnalysis(
  records=[],date=today()
){
  return normalizeRecoverySummary(
    analyzeRecovery(records,date)
  );
}

/* BASIC ENGINE SELF CHECK */

function validate(){
  const errors=[];

  const profile={
    sex:"male",
    age:35,
    heightCm:168,
    startWeight:79,
    currentWeight:79,
    goalWeight:60,
    activityLevel:"light"
  };

  const bmr=calculateBMR(profile,79);

  if(bmr!==1660){
    errors.push("BMR calculation check");
  }

  const targets=calculateNutritionTargets(
    profile,79
  );

  if(!targets.complete||
     targets.kcal<targets.minimumCalories){
    errors.push("Nutrition target check");
  }

  if(calculateBMI(60,168)!==21.3){
    errors.push("BMI calculation check");
  }

  if(daysBetween(
    "2026-12-01","2026-12-08"
  )!==7){
    errors.push("Date calculation check");
  }

  const emptyWeight=analyzeWeight(
    [],profile,"2026-12-01"
  );

  if(emptyWeight.currentWeight!==null||
     emptyWeight.enoughData!==false){
    errors.push("Missing weight check");
  }

  const emptyDiet=analyzeDiet(
    [],7,"2026-12-01"
  );

  if(emptyDiet.averages.kcal!==null||
     emptyDiet.enoughData!==false){
    errors.push("Missing diet check");
  }

  const emptyRecovery=getRecoveryAnalysis(
    [],"2026-12-01"
  );

  if(emptyRecovery.allowIntensityIncrease){
    errors.push("Recovery safety check");
  }

  return {
    valid:errors.length===0,
    errors,
    version:VERSION,
    mode:"local_rule_based"
  };
}

/* PUBLIC API */

return Object.freeze({
  VERSION,
  CONFIG,
  STATUS,
  LEVELS,
  TRAINING_CONFIG,
  DIFFICULTY_MAP,
  MUSCLE_NAMES,

  round,
  clamp,
  number,
  average,
  sum,
  collection,
  validDate,
  today,
  addDays,
  daysBetween,
  recentRecords,
  createAdvice,

  normalizeProfile,
  calculateBMI,
  classifyBMI,
  calculateBMR,
  calculateTDEE,
  calculateNutritionTargets,

  normalizeWeightRecords,
  calculateWeightTrend,
  analyzeWeight,
  estimateGoalDate,
  analyzeBodyComposition,
  createWeightAdvice,

  normalizeSet,
  normalizeExerciseRecord,
  normalizeExerciseRecords,
  getCompletedSets,
  getValidPerformanceSets,
  calculateExerciseVolume,
  estimateOneRepMax,
  getBestPerformance,
  getExerciseHistory,
  analyzeExerciseProgress,
  roundTrainingWeight,
  recommendNextWeight,
  analyzeMuscleVolume,
  analyzeStrength,

  normalizeCardioRecords,
  analyzeCardio,

  normalizeRecoveryRecords,
  analyzeRecovery:getRecoveryAnalysis,

  getActualMealNutrition,
  normalizeDietRecords,
  analyzeDiet,

  createStrengthAdvice,
  createCardioAdvice,
  createDietAdvice,
  createRecoveryAdvice,

  normalizeAnalysisInput,
  calculateScores,
  analyzeTrainingAdherence,
  analyze,
  analyzeAll:analyze,
  buildAdvice,
  analyzePlateau,

  getLastAdjustment,
  canAdjust,
  createAdjustment,
  proposeAdjustments,
  validateAdjustment,
  filterNewAdjustments,

  recommendTrainingPhase,
  buildLoadRecommendations,

  createPeriodReport,
  createWeeklyReport,
  createMonthlyReport,
  createDailyCoach,

  validate
});

})();

/* END PART 3/3 */
/* END OF SMART-COACH.JS */

