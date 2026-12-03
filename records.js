/* BODY PROJECT V1.0 - WORKOUT RECORDS V2 */
/* PART 1/2 */
"use strict";

window.RECORDS = (() => {

const VERSION=2;
const START_DATE="2026-12-01";
const END_DATE="2027-12-31";

const COLORS={
  A:"#b7f536",
  B:"#60a5fa",
  C:"#a78bfa",
  R:"#8b928b"
};

const ROUTINES={
  A:"PUSH",
  B:"PULL",
  C:"LEGS",
  R:"REST"
};

const WEEKDAYS=[
  "일","월","화","수","목","금","토"
];

let adapter=null;
let selectedDate=null;
let selectedTab="daily";
let currentState=null;
let expanded=new Set();
let calendarMonth=null;
let renderToken=0;

/* COMMON UTILITIES */

function clone(value){
  return value===undefined
    ?undefined:JSON.parse(JSON.stringify(value));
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

function values(data){
  return Array.isArray(data)
    ?data:Object.values(data||{});
}

function today(){
  return SMART_COACH.today();
}

function addDays(date,days){
  return SMART_COACH.addDays(date,days);
}

function validDate(date){
  return SMART_COACH.validDate(date);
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

function getRoot(){
  return document.getElementById(
    "page-records"
  );
}

function getName(item){
  if(typeof item?.name==="string")
    return item.name;

  if(item?.name?.ko)
    return item.name.ko;

  const catalog=SMART_PLAN.getExerciseCatalog()
    .find(exercise=>
      SMART_PLAN.getExerciseId(exercise)===
        item?.exerciseId
    );

  return catalog
    ?SMART_PLAN.getExerciseName(catalog).ko
    :item?.exerciseId||"운동";
}

/* ICONS */

function icon(name,size=22){
  const paths={
    left:'<path d="m15 18-6-6 6-6"/>',
    right:'<path d="m9 18 6-6-6-6"/>',
    up:'<path d="m6 15 6-6 6 6"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    dumbbell:'<path d="m6 6 12 12M4 9l5-5M2 7l5-5M15 20l5-5M17 22l5-5"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l2 2M17 17l2 2"/>',
    moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',
    chart:'<path d="M3 3v18h18M7 15l5-5 4 3 5-7"/>',
    activity:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7h.01"/>'
  };

  return `<svg width="${size}" height="${size}"
    viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true">
    ${paths[name]||""}
  </svg>`;
}

/* APPLICATION ADAPTER */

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

  throw new Error(
    "데이터베이스 연결 필요"
  );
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

  const element=document.getElementById(
    "toast"
  );

  if(!element) return;

  element.textContent=message;
  element.hidden=false;

  clearTimeout(notify.timer);

  notify.timer=setTimeout(()=>{
    element.hidden=true;
  },2500);
}

/* PERIOD MANAGEMENT */

function getPeriod(
  date=selectedDate||today(),
  tab=selectedTab
){
  date=clampDate(date);

  let start=date;
  let end=date;

  if(tab==="weekly"){

    start=addDays(
      date,-((weekday(date)+6)%7)
    );

    end=addDays(start,6);

  }else if(tab==="monthly"){

    const bounds=SMART_PLAN.monthBounds(
      date.slice(0,7)
    );

    start=bounds.start;
    end=bounds.end;
  }

  if(start<START_DATE) start=START_DATE;
  if(end>END_DATE) end=END_DATE;

  const actualEnd=end>today()
    ?today():end;

  return {
    tab,
    date,
    start,
    end,
    actualEnd,
    days:SMART_PLAN.dateRange(start,end),
    actualDays:actualEnd>=start
      ?SMART_PLAN.dateRange(start,actualEnd)
      :[]
  };
}

function shiftPeriod(offset){

  const date=selectedDate||today();

  if(selectedTab==="weekly"){
    return clampDate(
      addDays(date,offset*7)
    );
  }

  if(selectedTab==="monthly"){
    const d=new Date(date+"T00:00:00Z");

    d.setUTCDate(1);

    d.setUTCMonth(
      d.getUTCMonth()+offset
    );

    return clampDate(
      d.toISOString().slice(0,10)
    );
  }

  return clampDate(
    addDays(date,offset)
  );
}

function periodLabel(period){

  if(period.tab==="daily"){
    return dateLabel(period.date);
  }

  if(period.tab==="monthly"){
    const [year,month]=
      period.date.split("-");

    return year+"년 "+Number(month)+"월";
  }

  return period.start.replaceAll("-",".")+
    " ~ "+
    period.end.slice(5).replace("-",".");
}

/* SCHEDULE LOOKUP */

function getSchedule(state=currentState||{}){
  return SMART_PLAN.dateMap(
    state.schedule??state.plans??{}
  );
}

function getDayPlan(
  date,state=currentState||{}
){
  return getSchedule(state)[date]||null;
}

/* STRENGTH RECORD COLLECTION */

function collectStrengthRecords(
  state=currentState||{}
){

  const result=new Map();

  const stored=SMART_COACH
    .normalizeExerciseRecords(
      state.exerciseRecords??
      state.workouts??{}
    );

  for(const item of stored){

    if(!item.exerciseId||
       !validDate(item.date)){
      continue;
    }

    result.set(
      item.date+"_"+item.exerciseId,
      clone(item)
    );
  }

  const schedule=getSchedule(state);

  for(const day of Object.values(schedule)){

    if(!validDate(day.date)) continue;

    for(const item of
        day.strength?.exercises||[]){

      if(!item.exerciseId) continue;

      const key=day.date+"_"+item.exerciseId;

      const hasActual=(item.sets||[]).some(
        set=>
          set.completed===true||
          set.actualWeight!=null||
          set.actualReps!=null||
          set.weight!=null||
          set.reps!=null
      )||item.pain===true;

      if(hasActual||!result.has(key)){

        result.set(key,{
          ...clone(item),
          date:day.date,
          routine:day.routine
        });
      }
    }
  }

  return Array.from(result.values())
    .filter(item=>
      validDate(item.date)&&
      item.date<=today()
    )
    .sort((a,b)=>
      a.date.localeCompare(b.date)
    );
}

/* CARDIO RECORD COLLECTION */

function collectCardioRecords(
  state=currentState||{}
){

  const result=new Map();

  const stored=SMART_COACH
    .normalizeCardioRecords(
      state.cardioRecords??
      state.cardio??{}
    );

  for(const item of stored){

    result.set(
      item.date+"_"+item.period,
      clone(item)
    );
  }

  for(const day of
      Object.values(getSchedule(state))){

    if(!validDate(day.date)) continue;

    for(const period of ["am","pm"]){

      const item=day.cardio?.[period];

      if(!item) continue;

      const key=day.date+"_"+period;

      const hasActual=
        item.completed===true||
        item.actualMinutes!=null||
        item.actualSpeed!=null||
        item.actualIncline!=null;

      if(hasActual||!result.has(key)){

        const normalized=
          SMART_COACH.normalizeCardioRecords([
            {
              ...clone(item),
              date:day.date,
              period,
              minutes:item.actualMinutes??null,
              speed:item.actualSpeed??null,
              incline:item.actualIncline??null
            }
          ])[0];

        if(normalized){

          result.set(key,{
            ...normalized,
            time:item.time??null,
            planned:item.planned===true,
            plannedSpeed:item.plannedSpeed??null,
            plannedIncline:item.plannedIncline??null
          });
        }
      }
    }
  }

  return Array.from(result.values())
    .filter(item=>
      validDate(item.date)&&
      item.date<=today()
    )
    .sort((a,b)=>
      a.date.localeCompare(b.date)||
      a.period.localeCompare(b.period)
    );
}

/* ACTUAL EXERCISE SUMMARY */

function summarizeExercise(item){

  const normalized=SMART_COACH
    .normalizeExerciseRecord(item);

  const completed=normalized.sets.filter(
    set=>set.completed===true
  );

  const valid=completed.filter(
    set=>set.weight!==null&&
      set.reps!==null
  );

  const knownReps=completed.filter(
    set=>set.reps!==null
  );

  const volume=valid.reduce(
    (sum,set)=>sum+set.weight*set.reps,
    0
  );

  return {
    ...normalized,
    name:normalized.name||getName(item),

    totalSets:normalized.sets.length,

    completedSets:completed.length,

    recordedSets:valid.length,

    unknownSets:
      completed.length-valid.length,

    totalReps:knownReps.length
      ?knownReps.reduce(
        (sum,set)=>sum+set.reps,0
      ):null,

    repsComplete:
      completed.length>0&&
      completed.length===knownReps.length,

    volume:valid.length
      ?Math.round(volume*100)/100
      :null,

    volumeComplete:
      completed.length>0&&
      completed.length===valid.length,

    hasActual:
      completed.length>0||
      normalized.sets.some(set=>
        set.weight!==null||
        set.reps!==null
      )||normalized.pain===true
  };
}

/* DAILY WORKOUT RECORD */

function getDailyRecord(
  date,state=currentState||{}
){

  const plan=getDayPlan(date,state);

  const exercises=collectStrengthRecords(state)
    .filter(item=>item.date===date)
    .map(summarizeExercise)
    .filter(item=>item.hasActual);

  const cardio=collectCardioRecords(state)
    .filter(item=>
      item.date===date&&
      item.completed===true
    );

  const recordedCardio=cardio.filter(
    item=>item.minutes!==null
  );

  const sets=exercises.reduce(
    (sum,item)=>sum+item.completedSets,0
  );

  const recordedSets=exercises.reduce(
    (sum,item)=>sum+item.recordedSets,0
  );

  const knownVolume=exercises.filter(
    item=>item.volume!==null
  );

  const routine=
    plan?.routine||
    exercises.find(item=>item.routine)
      ?.routine||null;

  const completedStrength=
    exercises.some(
      item=>item.completedSets>0
    );

  const totalVolume=knownVolume.length
    ?knownVolume.reduce(
      (sum,item)=>sum+item.volume,0
    ):null;

  const totalMinutes=recordedCardio.length
    ?recordedCardio.reduce(
      (sum,item)=>sum+item.minutes,0
    ):null;

  return {
    date,
    routine,

    routineName:
      ROUTINES[routine]||"미정",

    hasPlan:Boolean(plan),

    strengthPlanned:
      plan?.strength?.planned===true,

    strengthCompleted:
      SMART_PLAN.hasCompletedStrength(plan),

    strengthPerformed:completedStrength,

    exercises,
    cardio,

    exerciseCount:exercises.filter(
      item=>item.completedSets>0
    ).length,

    completedSets:sets,
    recordedSets,

    unknownSets:sets-recordedSets,

    totalVolume,

    volumeComplete:
      sets>0&&sets===recordedSets,

    cardioSessions:cardio.length,

    cardioRecordedSessions:
      recordedCardio.length,

    cardioMinutes:totalMinutes,

    cardioComplete:
      cardio.length>0&&
      cardio.length===recordedCardio.length,

    hasActual:
      exercises.length>0||
      cardio.length>0,

    pain:exercises.some(
      item=>item.pain===true
    )||cardio.some(
      item=>item.pain===true
    )
  };
}

/* PERIOD WORKOUT SUMMARY */

function getPeriodRecords(
  period=getPeriod(),
  state=currentState||{}
){

  return period.actualDays.map(
    date=>getDailyRecord(date,state)
  );
}

function summarizePeriod(
  period=getPeriod(),
  state=currentState||{}
){

  const records=getPeriodRecords(
    period,state
  );

  const active=records.filter(
    item=>item.hasActual
  );

  const strengthDays=records.filter(
    item=>item.strengthPerformed
  );

  const cardioDays=records.filter(
    item=>item.cardioSessions>0
  );

  const plannedDays=records.filter(
    item=>item.strengthPlanned
  );

  const completedDays=records.filter(
    item=>item.strengthCompleted
  );

  const sumField=key=>records.reduce(
    (sum,item)=>sum+(num(item[key])??0),
    0
  );

  const sets=sumField("completedSets");
  const recordedSets=sumField("recordedSets");

  const cardioSessions=sumField(
    "cardioSessions"
  );

  const cardioRecordedSessions=sumField(
    "cardioRecordedSessions"
  );

  const volumeRecords=records.filter(
    item=>item.totalVolume!==null
  );

  const durationRecords=records.filter(
    item=>item.cardioMinutes!==null
  );

  const routineCounts={
    A:0,B:0,C:0,R:0
  };

  for(const item of strengthDays){

    if(["A","B","C"].includes(item.routine)){
      routineCounts[item.routine]++;
    }
  }

  return {
    period,
    records,
    activeRecords:active,

    activeDays:active.length,

    strengthDays:strengthDays.length,

    cardioDays:cardioDays.length,

    plannedStrengthDays:plannedDays.length,

    completedStrengthDays:completedDays.length,

    exerciseCount:sumField("exerciseCount"),

    completedSets:sets,

    recordedSets,

    unknownSets:sets-recordedSets,

    totalVolume:volumeRecords.length
      ?sumField("totalVolume"):null,

    volumeComplete:
      sets>0&&sets===recordedSets,

    cardioSessions,

    cardioRecordedSessions,

    cardioMinutes:durationRecords.length
      ?sumField("cardioMinutes"):null,

    cardioComplete:
      cardioSessions>0&&
      cardioSessions===cardioRecordedSessions,

    routineCounts,

    painDays:records.filter(
      item=>item.pain
    ).length
  };
}

/* MUSCLE GROUP SUMMARY */

function getMuscleSummary(
  period=getPeriod(),
  state=currentState||{}
){

  const data=collectStrengthRecords(state)
    .filter(item=>
      item.date>=period.start&&
      item.date<=period.actualEnd
    );

  const groups=new Map();

  for(const record of data){

    const item=summarizeExercise(record);

    if(item.completedSets===0) continue;

    let muscles=item.primaryMuscles||[];

    if(!muscles.length){

      const catalog=SMART_PLAN
        .getExerciseCatalog()
        .find(exercise=>
          SMART_PLAN.getExerciseId(exercise)===
            item.exerciseId
        );

      muscles=catalog
        ?SMART_PLAN.getPrimaryMuscles(catalog)
        :[];
    }

    if(!muscles.length) muscles=["unknown"];

    for(const muscle of new Set(muscles)){

      const current=groups.get(muscle)||{
        id:muscle,

        name:SMART_COACH
          .MUSCLE_NAMES[muscle]||muscle,

        sets:0,

        dates:new Set()
      };

      current.sets+=item.completedSets;
      current.dates.add(item.date);

      groups.set(muscle,current);
    }
  }

  return Array.from(groups.values())
    .map(item=>({
      id:item.id,
      name:item.name,
      sets:item.sets,
      days:item.dates.size
    }))
    .sort((a,b)=>b.sets-a.sets);
}

/* DISPLAY COMPONENTS */

function sectionTitle(
  title,subtitle=""
){

  return `
    <div style="margin-bottom:14px">

      <strong style="font-size:16px">
        ${esc(title)}
      </strong>

      ${subtitle?`
        <div style="color:#9ca69c;
          font-size:10px;margin-top:4px">
          ${esc(subtitle)}
        </div>`:""}

    </div>`;
}

function stat(
  label,value,unit="",note=""
){

  return `
    <div style="background:#151815;
      border:1px solid #353d35;
      border-radius:12px;padding:14px 8px;
      min-width:0">

      <div style="color:#9ca69c;
        font-size:11px">
        ${esc(label)}
      </div>

      <div style="color:#b7f536;
        font-size:25px;font-weight:800;
        margin-top:7px">

        ${esc(value)}

        <small style="font-size:11px">
          ${esc(unit)}
        </small>

      </div>

      ${note?`
        <div style="color:#9ca69c;
          font-size:10px;margin-top:5px">
          ${esc(note)}
        </div>`:""}

    </div>`;
}

function emptyState(message){

  return `
    <div style="display:flex;
      flex-direction:column;
      align-items:center;justify-content:center;
      padding:35px 15px;gap:12px;
      color:#9ca69c;text-align:center">

      ${icon("dumbbell",35)}

      <div style="font-size:13px">
        ${esc(message)}
      </div>

      <small style="line-height:1.6">
        홈과 운동 상세에서 기록한 내용이
        자동으로 표시됩니다.
      </small>

    </div>`;
}

/* END PART 1/2 */
/* WORKOUT RECORDS V2 - PART 2/2 */

/* PAGE HEADER */

function renderHeader(){
  return `
    <div style="margin-bottom:18px">
      <small style="color:#b7f536;
        font-size:10px;letter-spacing:1.5px">
        WORKOUT LOG
      </small>
      <h2 style="font-size:25px;margin:6px 0">
        운동 기록
      </h2>
      <small style="color:#9ca69c">
        실제 수행한 운동 기록을 확인하세요.
      </small>
    </div>`;
}

/* PERIOD TABS */

function renderTabs(){
  const tabs={
    daily:"일간",
    weekly:"주간",
    monthly:"월간"
  };

  return `
    <div style="display:grid;
      grid-template-columns:repeat(3,1fr);
      gap:5px;background:#202420;
      border-radius:12px;padding:5px;
      margin-bottom:15px">

      ${Object.entries(tabs).map(([key,label])=>`
        <button type="button"
          data-record-action="tab"
          data-tab="${key}"
          aria-pressed="${selectedTab===key}"
          style="border:0;border-radius:8px;
          padding:12px 5px;font-weight:700;
          background:${selectedTab===key
            ?"#b7f536":"transparent"};
          color:${selectedTab===key
            ?"#101210":"#aab2aa"}">
          ${label}
        </button>
      `).join("")}

    </div>`;
}

/* DATE NAVIGATION */

function renderDateNavigation(period){
  return `
    <div style="display:flex;
      align-items:center;
      justify-content:space-between;
      gap:8px;margin-bottom:18px">

      <button type="button"
        class="icon-button"
        data-record-action="previous"
        aria-label="이전 기간"
        ${period.start<=START_DATE?"disabled":""}>
        ${icon("left")}
      </button>

      <button type="button"
        data-record-action="calendar"
        style="display:flex;align-items:center;
        justify-content:center;gap:7px;
        border:0;background:transparent;
        color:inherit;font-size:14px;
        font-weight:700">

        ${esc(periodLabel(period))}
        ${icon("calendar",17)}

      </button>

      <button type="button"
        class="icon-button"
        data-record-action="next"
        aria-label="다음 기간"
        ${period.end>=END_DATE?"disabled":""}>
        ${icon("right")}
      </button>

    </div>

    ${selectedDate!==today()?`
      <button type="button"
        data-record-action="today"
        style="display:block;margin:0 auto 16px;
        background:transparent;border:0;
        color:#b7f536;font-size:12px">
        오늘로 이동
      </button>`:""}`;
}

/* SUMMARY CARD */

function renderSummary(summary){
  const daily=selectedTab==="daily";

  return `
  <section class="card"
    style="margin-bottom:15px">

    ${sectionTitle(
      daily?"오늘의 운동 기록":"기간별 운동 요약",
      "WORKOUT SUMMARY"
    )}

    <div style="display:grid;
      grid-template-columns:repeat(2,minmax(0,1fr));
      gap:8px">

      ${stat(
        daily?"수행 운동":"근력운동 실시일",
        daily?summary.exerciseCount:
          summary.strengthDays,
        daily?"종":"일"
      )}

      ${stat(
        "완료 세트",
        summary.completedSets,
        "세트"
      )}

      ${stat(
        summary.volumeComplete
          ?"총 운동량":"기록된 운동량",
        fmt(summary.totalVolume),
        summary.totalVolume===null?"":"kg·회"
      )}

      ${stat(
        summary.cardioComplete
          ?"총 유산소 시간":"기록된 유산소 시간",
        fmt(summary.cardioMinutes),
        summary.cardioMinutes===null?"":"분"
      )}

    </div>

    ${!daily?`
      <div style="display:grid;
        grid-template-columns:1fr 1fr;
        gap:8px;margin-top:8px">

        ${stat(
          "운동 기록일",
          summary.activeDays,"일"
        )}

        ${stat(
          "유산소 실시",
          summary.cardioSessions,"회"
        )}

      </div>`:""}

    ${summary.unknownSets>0?`
      <div style="font-size:11px;color:#9ca69c;
        line-height:1.7;margin-top:12px">
        중량 또는 반복 횟수가 미입력된
        ${summary.unknownSets}개 완료 세트는
        운동량 계산에서 제외했습니다.
      </div>`:""}

    ${summary.cardioSessions>
      summary.cardioRecordedSessions?`
      <div style="font-size:11px;color:#9ca69c;
        line-height:1.7;margin-top:8px">
        실제 운동 시간이 미입력된
        유산소 기록이 있습니다.
      </div>`:""}

    ${summary.painDays>0?`
      <div style="background:#322b19;
        color:#fbbf24;border-radius:9px;
        padding:12px;margin-top:12px;
        font-size:12px">
        통증 기록 ${summary.painDays}일 ·
        통증을 유발하는 운동은 중단하고
        상태를 확인하세요.
      </div>`:""}

  </section>`;
}

/* ROUTINE LABEL */

function routineBadge(routine){
  if(!ROUTINES[routine]){
    return `<span style="color:#9ca69c">
      미정
    </span>`;
  }

  return `
    <span style="display:inline-block;
      color:${COLORS[routine]};
      border:1px solid ${COLORS[routine]};
      border-radius:7px;padding:5px 8px;
      font-size:11px;font-weight:700">
      ${routine} ${ROUTINES[routine]}
    </span>`;
}

/* INDIVIDUAL EXERCISE RECORD */

function renderExercise(item,date){
  const key=date+"_"+item.exerciseId;

  const isOpen=expanded.has(key);

  return `
    <div style="background:#171a17;
      border:1px solid #353d35;
      border-radius:11px;margin-top:9px;
      overflow:hidden">

      <button type="button"
        data-record-action="expand-exercise"
        data-key="${esc(key)}"
        aria-expanded="${isOpen}"
        style="display:flex;align-items:center;
        gap:10px;width:100%;
        text-align:left;border:0;
        background:transparent;color:inherit;
        padding:13px">

        <span style="color:#b7f536">
          ${icon("dumbbell",20)}
        </span>

        <div style="flex:1;min-width:0">

          <strong style="font-size:14px">
            ${esc(getName(item))}
          </strong>

          <div style="font-size:11px;
            color:#9ca69c;margin-top:5px">

            완료 ${item.completedSets}
            / ${item.totalSets}세트

            ${item.volume!==null
              ?" · "+fmt(item.volume)+"kg·회"
              :""}

          </div>

        </div>

        ${item.completed?`
          <span style="color:#b7f536">
            ${icon("check",17)}
          </span>`:""}

        ${icon(isOpen?"up":"down",17)}

      </button>

      ${isOpen?`

        <div style="padding:0 12px 12px">

          <div style="display:grid;
            grid-template-columns:1fr 1fr 1fr 1fr;
            gap:5px;text-align:center;
            padding:12px 0;
            color:#9ca69c;font-size:10px;
            border-top:1px solid #353d35">

            <span>SET</span>
            <span>중량(kg)</span>
            <span>반복(회)</span>
            <span>상태</span>

          </div>

          ${item.sets.map((set,index)=>`

            <div style="display:grid;
              grid-template-columns:1fr 1fr 1fr 1fr;
              gap:5px;text-align:center;
              align-items:center;
              border-top:1px solid #353d35;
              padding:12px 0;font-size:12px">

              <span>
                ${String(index+1).padStart(2,"0")}
              </span>

              <span>
                ${set.weight===null
                  ?"미입력":fmt(set.weight)}
              </span>

              <span>
                ${set.reps===null
                  ?"미입력":fmt(set.reps)}
              </span>

              <span style="color:${set.completed
                ?"#b7f536":"#9ca69c"}">
                ${set.completed?"완료":"미완료"}
              </span>

            </div>

          `).join("")}

          ${item.difficulty!=null?`
            <div style="font-size:12px;
              color:#aab2aa;margin-top:10px">

              난이도 · ${esc({
                1:"쉬움",2:"적당함",
                3:"힘듦",4:"매우 힘듦",
                easy:"쉬움",
                normal:"적당함",
                hard:"힘듦"
              }[item.difficulty]||
                item.difficulty)}

            </div>`:""}

          ${item.pain?`
            <div style="font-size:12px;
              color:#fbbf24;margin-top:10px">
              운동 중 통증 기록 있음
            </div>`:""}

        </div>

      `:""}

    </div>`;
}

/* CARDIO RECORD */

function renderCardio(item){
  const am=item.period==="am";

  return `
    <div style="background:#171a17;
      border:1px solid #353d35;
      border-radius:11px;
      padding:13px;margin-top:10px">

      <div style="display:flex;
        align-items:center;gap:10px">

        <span style="color:#b7f536">
          ${icon(am?"sun":"moon",23)}
        </span>

        <div style="flex:1">
          <strong style="font-size:14px">
            ${am?"아침 유산소":
              item.period==="pm"
                ?"저녁 유산소":"유산소 운동"}
          </strong>

          <div style="color:#9ca69c;
            font-size:11px;margin-top:5px">

            ${item.type==="bike"
              ?"실내 자전거":
              item.type==="treadmill"
                ?"트레드밀":
                esc(item.type||"유산소")}

          </div>
        </div>

        <span style="color:#b7f536;
          font-size:11px">
          ✓ 완료
        </span>

      </div>

      <div style="display:grid;
        grid-template-columns:repeat(3,minmax(0,1fr));
        gap:6px;margin-top:13px">

        ${[
          ["실제 시간",item.minutes,"분"],
          ["실제 경사",item.incline,"%"],
          ["실제 속도",item.speed,"km/h"]
        ].map(([label,value,unit])=>`

          <div style="background:#101210;
            border-radius:8px;padding:11px 3px;
            text-align:center">

            <div style="color:#9ca69c;
              font-size:10px">
              ${label}
            </div>

            <div style="font-size:16px;
              color:#b7f536;font-weight:700;
              margin-top:6px">

              ${fmt(value)}

              <small style="font-size:9px">
                ${value===null?"":unit}
              </small>

            </div>

          </div>

        `).join("")}

      </div>

      ${item.minutes===null?`
        <small style="display:block;
          color:#9ca69c;margin-top:10px">
          완료 기록은 있으나 실제 시간은 미입력
        </small>`:""}

      ${item.pain?`
        <small style="display:block;
          color:#fbbf24;margin-top:10px">
          운동 중 통증 기록 있음
        </small>`:""}

    </div>`;
}

/* DAILY STRENGTH RECORDS */

function renderDailyStrength(record){
  return `
  <section class="card"
    style="margin-bottom:15px">

    <div style="display:flex;
      align-items:center;
      justify-content:space-between;
      gap:8px;margin-bottom:14px">

      <div>
        <strong>근력운동 기록</strong>
        <div style="color:#9ca69c;
          font-size:10px;margin-top:4px">
          STRENGTH TRAINING
        </div>
      </div>

      ${routineBadge(record.routine)}

    </div>

    ${record.exercises.length
      ?record.exercises.map(item=>
        renderExercise(item,record.date)
      ).join("")
      :emptyState(
        record.routine==="R"
          ?"휴식일 · 근력운동 기록 없음"
          :"저장된 근력운동 기록이 없습니다."
      )}

  </section>`;
}

/* DAILY CARDIO RECORDS */

function renderDailyCardio(record){
  return `
  <section class="card"
    style="margin-bottom:15px">

    ${sectionTitle(
      "유산소 운동 기록",
      "CARDIO TRAINING"
    )}

    ${record.cardio.length
      ?record.cardio.map(
        renderCardio
      ).join("")
      :emptyState(
        "완료된 유산소 운동 기록이 없습니다."
      )}

  </section>`;
}

/* ROUTINE DISTRIBUTION */

function renderRoutineSummary(summary){
  const count=summary.strengthDays;

  return `
  <section class="card"
    style="margin-bottom:15px">

    ${sectionTitle(
      "운동 루틴별 실시 기록",
      "ROUTINE DISTRIBUTION"
    )}

    ${["A","B","C"].map(routine=>{

      const value=
        summary.routineCounts[routine]||0;

      const percent=count>0
        ?value/count*100:0;

      return `
        <div style="margin-bottom:16px">

          <div style="display:flex;
            align-items:center;
            justify-content:space-between;
            margin-bottom:8px">

            <strong style="font-size:12px;
              color:${COLORS[routine]}">
              ${routine} ${ROUTINES[routine]}
            </strong>

            <span style="font-size:12px">
              ${value}일
            </span>

          </div>

          <div style="height:8px;
            border-radius:8px;
            overflow:hidden;background:#353d35">

            <div style="height:100%;
              width:${percent}%;
              background:${COLORS[routine]};
              border-radius:8px">
            </div>

          </div>

        </div>`;
    }).join("")}

    <small style="color:#9ca69c;
      font-size:11px">
      실제 완료 세트가 있는 운동일만 집계합니다.
    </small>

  </section>`;
}

/* MUSCLE GROUP RECORDS */

function renderMuscleSummary(period){
  const muscles=getMuscleSummary(
    period,currentState
  );

  if(!muscles.length) return "";

  const max=Math.max(
    1,...muscles.map(item=>item.sets)
  );

  return `
  <section class="card"
    style="margin-bottom:15px">

    ${sectionTitle(
      "근육 부위별 운동량",
      "MUSCLE GROUP SETS"
    )}

    ${muscles.map(item=>`

      <div style="margin-bottom:13px">

        <div style="display:flex;
          align-items:center;
          justify-content:space-between;
          font-size:12px;margin-bottom:7px">

          <span>${esc(item.name)}</span>

          <strong style="color:#b7f536">
            ${item.sets}세트
          </strong>

        </div>

        <div style="background:#353d35;
          height:7px;border-radius:7px;
          overflow:hidden">

          <div style="background:#b7f536;
            height:100%;
            width:${item.sets/max*100}%">
          </div>

        </div>

      </div>

    `).join("")}

    <small style="display:block;
      color:#9ca69c;font-size:11px;
      line-height:1.7">

      주요 자극 근육 기준입니다.
      복수 근육을 사용하는 운동은
      각 근육에 세트 수가 반영될 수 있습니다.

    </small>

  </section>`;
}

/* PERIOD ACTIVITY CHART */

function renderActivityChart(summary){
  const records=summary.records;

  const chartData=records.map(item=>({
    date:item.date,
    sets:item.completedSets,
    hasActual:item.hasActual
  }));

  if(!chartData.length||
     !chartData.some(item=>item.sets>0)){
    return `
      <section class="card"
        style="margin-bottom:15px">

        ${sectionTitle(
          "운동 활동 그래프",
          "TRAINING ACTIVITY"
        )}

        ${emptyState(
          "표시할 완료 세트 기록이 없습니다."
        )}

      </section>`;
  }

  const width=340;
  const height=170;
  const left=27;
  const right=10;
  const top=20;
  const bottom=27;

  const plotWidth=width-left-right;
  const plotHeight=height-top-bottom;

  const max=Math.max(
    4,
    Math.ceil(Math.max(
      ...chartData.map(item=>item.sets)
    )/4)*4
  );

  const step=plotWidth/chartData.length;

  const barWidth=Math.min(
    22,Math.max(2,step*0.6)
  );

  const ticks=Array.from(
    {length:5},
    (_,index)=>max-index*max/4
  );

  return `
  <section class="card"
    style="margin-bottom:15px">

    ${sectionTitle(
      "운동 활동 그래프",
      "DAILY COMPLETED SETS"
    )}

    <svg viewBox="0 0 ${width} ${height}"
      width="100%" role="img"
      aria-label="날짜별 완료 운동 세트 수">

      ${ticks.map(value=>{
        const y=top+
          (max-value)/max*plotHeight;

        return `
          <line x1="${left}" y1="${y}"
            x2="${width-right}" y2="${y}"
            stroke="#353d35"
            stroke-dasharray="3 4"/>

          <text x="${left-5}" y="${y+3}"
            text-anchor="end"
            font-size="9" fill="#9ca69c">
            ${value}
          </text>`;
      }).join("")}

      ${chartData.map((item,index)=>{

        const x=left+step*index+
          (step-barWidth)/2;

        const h=item.sets/max*plotHeight;

        const y=top+plotHeight-h;

        const showLabel=
          chartData.length<=7||
          index%5===0||
          index===chartData.length-1;

        return `

          ${item.sets>0?`
            <rect x="${x}" y="${y}"
              width="${barWidth}" height="${h}"
              fill="#b7f536" rx="2">
              <title>
                ${item.date}: ${item.sets}세트
              </title>
            </rect>`:""}

          ${showLabel?`
            <text x="${x+barWidth/2}"
              y="${height-8}"
              text-anchor="middle"
              font-size="9" fill="#9ca69c">
              ${Number(item.date.slice(-2))}
            </text>`:""}

        `;
      }).join("")}

    </svg>

    <small style="color:#9ca69c;
      font-size:11px">
      실제 완료된 근력운동 세트 수
    </small>

  </section>`;
}

/* PERIOD DAILY RECORD LIST */

function renderPeriodRecords(summary){
  const records=[...summary.activeRecords]
    .reverse();

  return `
  <section class="card"
    style="margin-bottom:15px">

    ${sectionTitle(
      "날짜별 운동 기록",
      "WORKOUT HISTORY"
    )}

    ${records.length?records.map(item=>`

      <button type="button"
        data-record-action="open-day"
        data-date="${item.date}"
        style="display:flex;align-items:center;
        gap:10px;text-align:left;
        width:100%;padding:14px 0;
        border:0;
        border-bottom:1px solid #353d35;
        background:transparent;color:inherit">

        <div style="flex:1;min-width:0">

          <div style="display:flex;
            align-items:center;gap:7px;
            flex-wrap:wrap">

            <strong style="font-size:13px">
              ${esc(dateLabel(item.date))}
            </strong>

            ${routineBadge(item.routine)}

          </div>

          <div style="font-size:11px;
            color:#9ca69c;
            line-height:1.7;margin-top:7px">

            근력 ${item.exerciseCount}종
            · ${item.completedSets}세트

            <br>

            유산소 ${item.cardioSessions}회
            · ${item.cardioMinutes===null
              ?"시간 미입력":
              fmt(item.cardioMinutes)+"분"}

          </div>

        </div>

        ${icon("right",17)}

      </button>

    `).join(""):emptyState(
      "이 기간에 저장된 운동 기록이 없습니다."
    )}

  </section>`;
}

/* ANALYSIS LINK */

function renderAnalysisLink(){
  return `
    <button type="button"
      data-record-action="analysis"
      style="width:100%;display:flex;
      align-items:center;gap:12px;
      padding:16px;text-align:left;
      background:#202420;color:inherit;
      border:1px solid #526d29;
      border-radius:12px;margin-bottom:20px">

      <span style="color:#b7f536">
        ${icon("chart",26)}
      </span>

      <div style="flex:1">
        <strong style="font-size:14px">
          운동 상세 분석
        </strong>

        <div style="font-size:11px;
          color:#9ca69c;margin-top:5px">
          중량 변화 및 스마트 코칭 확인
        </div>
      </div>

      ${icon("right",18)}

    </button>`;
}

/* DATE SELECTION CALENDAR */

function shiftMonth(month,offset){
  const date=new Date(
    month+"-01T00:00:00Z"
  );

  date.setUTCMonth(
    date.getUTCMonth()+offset
  );

  return date.toISOString().slice(0,7);
}

function closeCalendar(){
  const overlay=document.getElementById(
    "modal-overlay"
  );

  if(overlay) overlay.hidden=true;
}

function openCalendar(
  month=selectedDate.slice(0,7)
){
  calendarMonth=month;

  const overlay=document.getElementById(
    "modal-overlay"
  );

  const modal=document.getElementById(
    "modal-content"
  );

  if(!overlay||!modal){
    notify("달력 연결 오류");
    return;
  }

  const bounds=SMART_PLAN.monthBounds(month);

  const total=Number(bounds.end.slice(-2));

  const cells=[];

  for(let i=0;i<weekday(bounds.start);i++){
    cells.push("<div></div>");
  }

  const strength=collectStrengthRecords(
    currentState
  );

  const cardio=collectCardioRecords(
    currentState
  );

  const recordedDates=new Set([
    ...strength.filter(item=>
      SMART_COACH.getCompletedSets(item).length>0
    ).map(item=>item.date),

    ...cardio.filter(
      item=>item.completed
    ).map(item=>item.date)
  ]);

  const schedule=getSchedule(currentState);

  for(let day=1;day<=total;day++){

    const date=month+"-"+
      String(day).padStart(2,"0");

    const selected=date===selectedDate;

    const recorded=recordedDates.has(date);

    const routine=schedule[date]?.routine;

    cells.push(`
      <button type="button"
        data-record-modal="select-date"
        data-date="${date}"
        ${date<START_DATE||date>END_DATE
          ?"disabled":""}
        style="min-width:0;min-height:48px;
        border-radius:9px;padding:6px 0;
        border:1px solid ${date===today()
          ?"#b7f536":"#353d35"};
        background:${selected
          ?"#b7f536":"#202420"};
        color:${selected
          ?"#101210":"#f5f7f5"}">

        <strong style="font-size:14px">
          ${day}
        </strong>

        <div style="font-size:10px;
          margin-top:4px;
          color:${selected?"#101210":
            COLORS[routine]||"#9ca69c"}">

          ${ROUTINES[routine]?routine:""}
          ${recorded?" •":""}

        </div>

      </button>`);
  }

  modal.innerHTML=`

    <div style="display:flex;
      align-items:center;
      justify-content:space-between;
      margin-bottom:17px">

      <strong style="font-size:18px">
        기록 날짜 선택
      </strong>

      <button type="button"
        class="icon-button"
        data-record-modal="close"
        aria-label="닫기">
        ${icon("close")}
      </button>

    </div>

    <div style="display:flex;
      align-items:center;
      justify-content:space-between;
      margin-bottom:15px">

      <button type="button"
        class="icon-button"
        data-record-modal="previous-month"
        ${month<=START_DATE.slice(0,7)
          ?"disabled":""}>
        ${icon("left")}
      </button>

      <strong>
        ${esc(month.replace("-","년 "))}월
      </strong>

      <button type="button"
        class="icon-button"
        data-record-modal="next-month"
        ${month>=END_DATE.slice(0,7)
          ?"disabled":""}>
        ${icon("right")}
      </button>

    </div>

    <div style="display:grid;
      grid-template-columns:repeat(7,minmax(0,1fr));
      gap:5px;text-align:center">

      ${WEEKDAYS.map(day=>`
        <small style="color:#9ca69c;
          padding:7px 0">
          ${day}
        </small>
      `).join("")}

      ${cells.join("")}

    </div>

    <small style="display:block;
      margin:15px 0;color:#9ca69c">
      • 실제 완료 운동 기록이 있는 날짜
    </small>

    <button type="button"
      data-record-modal="today"
      style="width:100%;padding:14px;
      border:0;border-radius:10px;
      background:#b7f536;color:#101210;
      font-weight:700">
      오늘 날짜 선택
    </button>`;

  overlay.hidden=false;

  modal.onsubmit=null;

  modal.onclick=async event=>{
    const element=event.target.closest(
      "[data-record-modal]"
    );

    if(!element||element.disabled) return;

    const action=element.dataset.recordModal;

    if(action==="close"){
      closeCalendar();
    }

    if(action==="previous-month"){
      openCalendar(
        shiftMonth(calendarMonth,-1)
      );
    }

    if(action==="next-month"){
      openCalendar(
        shiftMonth(calendarMonth,1)
      );
    }

    if(action==="select-date"||
       action==="today"){

      closeCalendar();

      await setDate(
        action==="today"
          ?today():element.dataset.date
      );
    }
  };

  overlay.onclick=event=>{
    if(event.target===overlay){
      closeCalendar();
    }
  };
}

/* MAIN SCREEN */

function paint(){
  const root=getRoot();

  if(!root||!currentState) return;

  const period=getPeriod();

  const summary=summarizePeriod(
    period,currentState
  );

  let body="";

  if(selectedTab==="daily"){

    const record=getDailyRecord(
      selectedDate,currentState
    );

    body=`
      ${renderSummary(summary)}

      ${renderDailyStrength(record)}

      ${renderDailyCardio(record)}
    `;

  }else{

    body=`
      ${renderSummary(summary)}

      ${renderActivityChart(summary)}

      ${renderRoutineSummary(summary)}

      ${renderMuscleSummary(period)}

      ${renderPeriodRecords(summary)}
    `;
  }

  root.innerHTML=`

    <div class="records-page-content"
      style="width:100%;min-width:0">

      ${renderHeader()}

      ${renderTabs()}

      ${renderDateNavigation(period)}

      ${selectedDate>today()?`
        <div style="padding:12px;
          background:#202420;
          color:#aab2aa;
          border-radius:10px;
          font-size:12px;margin-bottom:14px">
          미래 날짜에는 실제 운동 기록이 없습니다.
        </div>`:""}

      ${body}

      ${renderAnalysisLink()}

      <div style="font-size:11px;
        color:#9ca69c;line-height:1.7;
        text-align:center;margin-bottom:20px">

        이 화면은 실제 운동 기록을
        자동으로 집계하는 조회 전용 메뉴입니다.

        <br>

        운동 기록 수정은 홈 또는
        운동 상세 화면에서 진행하세요.

      </div>

    </div>`;

  root.onclick=handleClick;
}

/* SCREEN ACTIONS */

async function setDate(date){
  selectedDate=clampDate(date);

  expanded.clear();

  return render();
}

async function setTab(tab){
  if(!["daily","weekly","monthly"]
    .includes(tab)){
    return;
  }

  selectedTab=tab;

  expanded.clear();

  return render();
}

async function handleClick(event){
  const element=event.target.closest(
    "[data-record-action]"
  );

  if(!element||element.disabled) return;

  const action=element.dataset.recordAction;

  try{

    switch(action){

      case "tab":

        return setTab(
          element.dataset.tab
        );

      case "previous":

        return setDate(
          shiftPeriod(-1)
        );

      case "next":

        return setDate(
          shiftPeriod(1)
        );

      case "today":

        return setDate(today());

      case "calendar":

        return openCalendar();

      case "expand-exercise":{

        const key=element.dataset.key;

        if(expanded.has(key)){
          expanded.delete(key);
        }else{
          expanded.add(key);
        }

        return paint();
      }

      case "open-day":

        selectedTab="daily";

        return setDate(
          element.dataset.date
        );

      case "analysis":

        return navigate("analysis",{
          date:selectedDate,
          tab:"exercise"
        });

    }

  }catch(error){

    notify(error.message||
      "운동 기록 조회 오류");

  }
}

/* LOAD RECORDS PAGE */

async function render(options={}){
  const root=getRoot();

  if(!root) return;

  const token=++renderToken;

  if(typeof options==="string"){
    options={date:options};
  }

  if(options.date){
    selectedDate=clampDate(options.date);
    expanded.clear();
  }

  if(!selectedDate){
    selectedDate=clampDate(today());
  }

  if(["daily","weekly","monthly"]
    .includes(options.tab)){
    selectedTab=options.tab;
  }

  try{

    const state=await loadState();

    if(token!==renderToken) return;

    currentState=state;

    paint();

  }catch(error){

    if(token!==renderToken) return;

    root.innerHTML=`

      <div class="card"
        style="padding:26px;text-align:center">

        <strong>
          운동 기록 연결 확인
        </strong>

        <p style="font-size:13px;
          color:#aab2aa;line-height:1.7">
          ${esc(error.message||
            "운동 기록을 불러올 수 없습니다.")}
        </p>

        <button type="button"
          id="records-retry"
          class="btn btn-primary">
          다시 시도
        </button>

      </div>`;

    document.getElementById(
      "records-retry"
    )?.addEventListener(
      "click",()=>render()
    );
  }
}

/* INITIALIZATION */

async function init(options={}){
  if(options.adapter){
    configure(options.adapter);
  }

  return render(options);
}

function getSelectedDate(){
  return selectedDate||
    clampDate(today());
}

function getSelectedTab(){
  return selectedTab;
}

function getCurrentSummary(){
  return summarizePeriod(
    getPeriod(),
    currentState||{}
  );
}

function destroy(){
  renderToken++;

  closeCalendar();
}

/* BASIC SELF CHECK */

function validate(){
  const errors=[];

  if(!window.SMART_COACH){
    errors.push("SMART_COACH 연결 오류");
  }

  if(!window.SMART_PLAN){
    errors.push("SMART_PLAN 연결 오류");
  }

  if(errors.length){
    return {valid:false,errors};
  }

  const sample=summarizeExercise({
    exerciseId:"test_exercise",
    name:"테스트 운동",
    date:"2026-12-01",
    sets:[
      {
        weight:30,
        reps:12,
        completed:true
      },
      {
        weight:null,
        reps:null,
        plannedWeight:30,
        plannedReps:12,
        completed:true
      }
    ]
  });

  if(sample.completedSets!==2){
    errors.push("완료 세트 계산 오류");
  }

  if(sample.volume!==360){
    errors.push("실제 운동량 계산 오류");
  }

  if(sample.unknownSets!==1){
    errors.push("미입력 기록 구분 오류");
  }

  if(sample.volumeComplete!==false){
    errors.push("운동량 완전성 판정 오류");
  }

  return {
    valid:errors.length===0,
    errors,
    version:VERSION
  };
}

/* PUBLIC API */

return Object.freeze({

  VERSION,
  COLORS,
  ROUTINES,

  configure,
  init,
  render,
  refresh:render,
  destroy,

  setDate,
  setTab,
  getSelectedDate,
  getSelectedTab,
  getCurrentSummary,

  getPeriod,
  getSchedule,
  getDayPlan,

  collectStrengthRecords,
  collectCardioRecords,

  summarizeExercise,
  getDailyRecord,
  getPeriodRecords,
  summarizePeriod,
  getMuscleSummary,

  openCalendar,
  closeCalendar,

  validate

});

})();

window.RecordsPage=window.RECORDS;
window.WORKOUT_RECORDS=window.RECORDS;

/* END PART 2/2 */
/* END OF RECORDS.JS */
