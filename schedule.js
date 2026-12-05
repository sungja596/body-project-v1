/* BODY PROJECT V1.0 - SCHEDULE V1 */
/* PART 1/3 */
"use strict";

window.SCHEDULE = (() => {

const VERSION=1;

const START_DATE="2026-12-01";
const END_DATE="2027-12-31";

const COLORS={
  A:"#b7f536",
  B:"#60a5fa",
  C:"#a78bfa",
  R:"#8b928b",
  freeMeal:"#fbbf24",
  shopping:"#fb923c",
  event:"#f472b6",
  accent:"#b7f536",
  muted:"#9ca69c"
};

const ROUTINES={
  A:"PUSH",
  B:"PULL",
  C:"LEGS",
  R:"REST"
};

const ROUTINE_LABELS={
  A:"가슴 · 어깨 · 삼두",
  B:"등 · 이두",
  C:"하체",
  R:"휴식 및 회복"
};

const WEEKDAYS=[
  "일","월","화","수","목","금","토"
];

const EVENT_TYPES={
  dinner:"회식",
  date:"데이트",
  overtime:"야근",
  travel:"여행",
  appointment:"개인 약속",
  hospital:"병원",
  other:"기타"
};

const MEAL_TYPES={
  breakfast:"아침 식사",
  lunch:"점심 식사",
  dinner:"저녁 식사",
  snack:"간식"
};

let adapter=null;
let selectedDate=null;
let selectedMonth=null;
let currentState=null;
let currentPlan=null;
let expandedSections=new Set();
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

function values(data){
  return Array.isArray(data)
    ?data:Object.values(data||{});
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
  return SMART_COACH.daysBetween(
    start,end
  );
}

function weekday(date){
  return new Date(
    date+"T00:00:00Z"
  ).getUTCDay();
}

function clampDate(date){
  if(!validDate(date)){
    date=today();
  }

  if(date<START_DATE){
    return START_DATE;
  }

  if(date>END_DATE){
    return END_DATE;
  }

  return date;
}

function dateLabel(date){
  return date.replaceAll("-",".")+
    " ("+WEEKDAYS[weekday(date)]+")";
}

function monthLabel(month){
  const [year,m]=month.split("-");

  return year+"년 "+Number(m)+"월";
}

function uid(){
  if(window.DB&&
     typeof DB.uid==="function"){
    return DB.uid();
  }

  return globalThis.crypto?.randomUUID?.()||
    Date.now()+"_"+Math.random()
      .toString(36).slice(2);
}

function getRoot(){
  return document.getElementById(
    "page-schedule"
  );
}

function canChange(date=selectedDate){
  return date>=today()&&
    date>=START_DATE&&
    date<=END_DATE;
}

/* SVG ICONS */

function icon(name,size=22){

  const paths={
    left:'<path d="m15 18-6-6 6-6"/>',
    right:'<path d="m9 18 6-6-6-6"/>',
    up:'<path d="m6 15 6-6 6 6"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    dumbbell:'<path d="m6 6 12 12M4 9l5-5M2 7l5-5M15 20l5-5M17 22l5-5"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l2 2M17 17l2 2"/>',
    moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',
    food:'<path d="M4 3v6a4 4 0 0 0 8 0V3M8 3v18M20 3c-3 3-4 6-4 10h4M20 3v18"/>',
    cart:'<path d="M2 3h3l3 12h11l3-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
    edit:'<path d="m15 4 5 5M4 20l5-1L21 7l-5-5L4 14Z"/>',
    trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15"/>',
    refresh:'<path d="M3 12a9 9 0 1 1 3 7M3 5v7h7"/>',
    warning:'<path d="M12 3 2 21h20L12 3ZM12 9v5M12 17h.01"/>',
    activity:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    history:'<path d="M3 12a9 9 0 1 0 3-7M3 4v8h8M12 7v5l3 2"/>'
  };

  return `<svg width="${size}"
    height="${size}"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true">
    ${paths[name]||""}
  </svg>`;
}

/* APPLICATION ADAPTER */

function configure(options={}){
  adapter={
    ...adapter,
    ...options
  };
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

async function dispatch(action,payload={}){
  if(!adapter?.dispatch){

    throw new Error(
      "일정 저장 기능 연결 필요"
    );
  }

  return await adapter.dispatch(
    action,{
      date:selectedDate,
      ...payload
    }
  );
}

function navigate(page,params={}){
  if(adapter?.navigate){

    return adapter.navigate(
      page,params
    );
  }

  document.dispatchEvent(
    new CustomEvent(
      "bodyproject:navigate",{
        detail:{
          page,...params
        }
      }
    )
  );
}

function notify(message){
  if(adapter?.toast){

    return adapter.toast(
      message
    );
  }

  const toast=document.getElementById(
    "toast"
  );

  if(!toast) return;

  toast.textContent=message;

  toast.hidden=false;

  clearTimeout(notify.timer);

  notify.timer=setTimeout(()=>{

    toast.hidden=true;

  },2500);
}

/* STATE ACCESS */

function getProfile(
  state=currentState||{}
){
  return SMART_PLAN.normalizeProfile(
    state.profile||{}
  );
}

function getSchedule(
  state=currentState||{}
){
  return SMART_PLAN.dateMap(
    state.schedule??
    state.plans??
    {}
  );
}

function getDayPlan(
  date=selectedDate,
  state=currentState||{}
){
  return getSchedule(state)[date]||
    null;
}

function getEvents(
  state=currentState||{}
){
  return values(
    state.events??
    state.personalEvents??
    {}
  ).filter(Boolean);
}

function getEventStart(event){
  return event.startDate??
    event.date??
    null;
}

function getEventEnd(event){
  return event.endDate??
    getEventStart(event);
}

function getEventsForDate(
  date,state=currentState||{}
){
  const result=new Map();

  const plan=getDayPlan(
    date,state
  );

  for(const event of [
    ...getEvents(state),
    ...values(plan?.events||[])
  ]){

    const start=getEventStart(event);

    const end=getEventEnd(event);

    if(start&&end&&
       start<=date&&date<=end){

      const key=event.id||
        [
          event.title,
          start,
          event.startTime
        ].join("_");

      result.set(key,event);
    }
  }

  return Array.from(
    result.values()
  ).sort((a,b)=>
    (a.startTime||"00:00")
      .localeCompare(
        b.startTime||"00:00"
      )
  );
}

/* ROUTINE INFORMATION */

function getRoutine(plan){
  return Object.hasOwn(
    ROUTINES,plan?.routine||""
  )
    ?plan.routine:null;
}

function hasFreeMeal(plan){
  if(!plan) return false;

  if(plan.freeMeal===true){
    return true;
  }

  return values(
    plan.meals||{}
  ).some(
    meal=>meal.freeMeal===true
  );
}

function hasShopping(plan){
  return Boolean(
    plan?.shopping===true||
    plan?.shopping?.planned===true||
    plan?.shoppingDay===true
  );
}

function hasActualStrength(plan){
  return Boolean(
    plan?.strength?.exercises?.some(
      exercise=>
        (exercise.sets||[]).some(
          set=>
            set.completed===true||
            set.actualWeight!=null||
            set.actualReps!=null||
            set.weight!=null||
            set.reps!=null
        )||
        exercise.pain===true
    )
  );
}

function hasActualCardio(plan){
  return ["am","pm"].some(
    period=>{

      const item=plan?.cardio?.[period];

      return Boolean(item&&(
        item.completed===true||
        item.actualMinutes!=null||
        item.actualSpeed!=null||
        item.actualIncline!=null
      ));
    }
  );
}

function hasActualMeal(plan){
  return values(
    plan?.meals||{}
  ).some(meal=>

    meal.completed===true||
    meal.actualNutrition!=null||
    meal.actualIngredients!=null||
    meal.skipped===true
  );
}

function hasActualRecords(plan){
  return Boolean(
    hasActualStrength(plan)||
    hasActualCardio(plan)||
    hasActualMeal(plan)
  );
}

function isStrengthCompleted(plan){
  if(!plan) return false;

  return SMART_PLAN
    .hasCompletedStrength(plan);
}

/* MONTH MANAGEMENT */

function getMonthBounds(
  month=selectedMonth
){
  const bounds=
    SMART_PLAN.monthBounds(month);

  const start=bounds.start<START_DATE
    ?START_DATE:bounds.start;

  const end=bounds.end>END_DATE
    ?END_DATE:bounds.end;

  return {
    start,
    end,
    calendarStart:bounds.start,
    calendarEnd:bounds.end
  };
}

function getMonthDates(
  month=selectedMonth
){
  const bounds=getMonthBounds(
    month
  );

  return SMART_PLAN.dateRange(
    bounds.start,
    bounds.end
  );
}

function shiftMonth(month,offset){
  const date=new Date(
    month+"-01T00:00:00Z"
  );

  date.setUTCMonth(
    date.getUTCMonth()+offset
  );

  const result=date.toISOString()
    .slice(0,7);

  if(result<START_DATE.slice(0,7)){
    return START_DATE.slice(0,7);
  }

  if(result>END_DATE.slice(0,7)){
    return END_DATE.slice(0,7);
  }

  return result;
}

/* MONTHLY SCHEDULE SUMMARY */

function getMonthSummary(
  month=selectedMonth,
  state=currentState||{}
){
  const schedule=getSchedule(
    state
  );

  const dates=getMonthDates(
    month
  );

  const counts={
    A:0,
    B:0,
    C:0,
    R:0
  };

  let plannedStrength=0;
  let completedStrength=0;
  let freeMeals=0;
  let shoppingDays=0;
  let eventDays=0;
  let missedDays=0;
  let unplannedDays=0;

  for(const date of dates){

    const plan=schedule[date];

    const routine=getRoutine(
      plan
    );

    if(routine){
      counts[routine]++;
    }

    if(!routine){
      unplannedDays++;
    }

    if(["A","B","C"]
      .includes(routine)){

      plannedStrength++;

      if(date<=today()&&
         isStrengthCompleted(plan)){

        completedStrength++;

      }else if(
        date<today()&&
        !hasActualStrength(plan)&&
        !plan?.rescheduledTo&&
        !plan?.strength?.cancelled
      ){

        missedDays++;
      }
    }

    if(hasFreeMeal(plan)){
      freeMeals++;
    }

    if(hasShopping(plan)){
      shoppingDays++;
    }

    if(getEventsForDate(
      date,state
    ).length){

      eventDays++;
    }
  }

  return {
    month,
    counts,
    plannedStrength,
    completedStrength,
    freeMeals,
    shoppingDays,
    eventDays,
    missedDays,
    unplannedDays,
    totalDays:dates.length
  };
}

/* REUSABLE DISPLAY COMPONENTS */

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

        </div>

      `:""}

    </div>`;
}

function primaryButton(
  label,action,extra=""
){
  return `
    <button type="button"
      data-schedule-action="${action}"
      ${extra}
      style="display:flex;
      align-items:center;
      justify-content:center;
      width:100%;
      background:#b7f536;
      color:#101210;
      border:0;border-radius:10px;
      padding:14px;
      font-size:13px;
      font-weight:700">

      ${esc(label)}

    </button>`;
}

function secondaryButton(
  label,action,extra=""
){
  return `
    <button type="button"
      data-schedule-action="${action}"
      ${extra}
      style="background:#151815;
      color:#b7f536;
      border:1px solid #353d35;
      border-radius:10px;
      padding:12px;
      font-size:12px;
      font-weight:600">

      ${esc(label)}

    </button>`;
}

function emptyState(message){
  return `
    <div style="display:flex;
      flex-direction:column;
      align-items:center;
      justify-content:center;
      gap:12px;padding:30px 12px;
      color:#9ca69c;
      text-align:center;
      font-size:13px">

      ${icon("calendar",34)}

      ${esc(message)}

    </div>`;
}

function routineBadge(routine){
  if(!ROUTINES[routine]){

    return `<span style="
      color:#9ca69c;font-size:11px">
      미정
    </span>`;
  }

  return `
    <span style="display:inline-block;
      color:${COLORS[routine]};
      border:1px solid ${COLORS[routine]};
      padding:5px 9px;
      border-radius:7px;
      font-weight:700;
      font-size:11px">

      ${routine} ${ROUTINES[routine]}

    </span>`;
}

/* PAGE HEADER */

function renderHeader(){
  return `
    <div style="display:flex;
      align-items:flex-start;
      justify-content:space-between;
      gap:10px;margin-bottom:18px">

      <div>

        <small style="color:#b7f536;
          font-size:10px;
          letter-spacing:1.5px">

          PERSONAL SCHEDULE

        </small>

        <h2 style="font-size:25px;
          margin:6px 0">

          일정 관리

        </h2>

        <small style="color:#9ca69c;
          font-size:12px">

          운동 · 식단 · 개인 일정

        </small>

      </div>

      <button type="button"
        data-schedule-action="today"
        style="background:#202420;
        border:1px solid #526d29;
        color:#b7f536;
        border-radius:9px;
        padding:10px 13px;
        font-size:12px;
        font-weight:700">

        TODAY

      </button>

    </div>`;
}

/* MONTH NAVIGATION */

function renderMonthNavigation(){
  return `
    <div style="display:flex;
      align-items:center;
      justify-content:space-between;
      gap:10px;
      margin-bottom:18px">

      <button type="button"
        class="icon-button"
        data-schedule-action="previous-month"
        ${selectedMonth<=START_DATE.slice(0,7)
          ?"disabled":""}
        aria-label="이전 달">

        ${icon("left")}

      </button>

      <strong style="font-size:19px">

        ${esc(
          monthLabel(selectedMonth)
        )}

      </strong>

      <button type="button"
        class="icon-button"
        data-schedule-action="next-month"
        ${selectedMonth>=END_DATE.slice(0,7)
          ?"disabled":""}
        aria-label="다음 달">

        ${icon("right")}

      </button>

    </div>`;
}

/* CALENDAR LEGEND */

function renderCalendarLegend(){
  return `
    <div style="display:flex;
      flex-wrap:wrap;gap:11px;
      padding-top:15px;
      margin-top:14px;
      border-top:1px solid #353d35;
      font-size:10px;color:#aab2aa">

      ${Object.entries(ROUTINES)
        .map(([key,label])=>`

          <span style="display:flex;
            align-items:center;gap:4px">

            <b style="color:${COLORS[key]}">

              ${key}

            </b>

            ${label}

          </span>

        `).join("")}

      <span>

        <b style="color:#fbbf24">F</b>
        자유 식사

      </span>

      <span>

        <b style="color:#fb923c">S</b>
        장보기

      </span>

      <span>

        <b style="color:#f472b6">P</b>
        개인 일정

      </span>

      <span>

        <b style="color:#b7f536">✓</b>
        근력 완료

      </span>

    </div>`;
}

/* CALENDAR DAY CELL */

function renderCalendarCell(
  date,plan
){
  const routine=getRoutine(
    plan
  );

  const selected=
    date===selectedDate;

  const isToday=
    date===today();

  const freeMeal=
    hasFreeMeal(plan);

  const shopping=
    hasShopping(plan);

  const events=getEventsForDate(
    date
  );

  const completed=
    date<=today()&&
    isStrengthCompleted(plan);

  const missed=
    date<today()&&
    ["A","B","C"].includes(routine)&&
    !hasActualStrength(plan)&&
    !plan?.rescheduledTo&&
    !plan?.strength?.cancelled;

  const color=
    COLORS[routine]||"#9ca69c";

  return `
    <button type="button"
      data-schedule-action="select-date"
      data-date="${date}"
      aria-pressed="${selected}"
      aria-label="${esc(
        dateLabel(date)
      )}"
      style="position:relative;
      display:flex;
      flex-direction:column;
      align-items:center;
      justify-content:flex-start;
      min-width:0;
      min-height:70px;
      padding:7px 1px;
      background:${selected
        ?"#303b24":"#171a17"};
      border:1px solid ${selected
        ?"#b7f536":isToday
          ?"#738f38":"#303730"};
      border-radius:9px;
      color:#f5f7f5">

      <span style="font-size:12px;
        font-weight:${selected||isToday
          ?800:500};
        color:${selected||isToday
          ?"#b7f536":"#dce2dc"}">

        ${Number(date.slice(-2))}

      </span>

      <span style="font-size:17px;
        font-weight:800;
        color:${color};
        margin-top:4px">

        ${routine||"—"}

      </span>

      <span style="font-size:8px;
        color:${color};
        margin-top:1px">

        ${ROUTINES[routine]||""}

      </span>

      <div style="display:flex;
        gap:3px;align-items:center;
        justify-content:center;
        min-height:12px;
        margin-top:4px;
        font-size:9px;font-weight:700">

        ${freeMeal?`
          <span style="color:#fbbf24">F</span>
        `:""}

        ${shopping?`
          <span style="color:#fb923c">S</span>
        `:""}

        ${events.length?`
          <span style="color:#f472b6">P</span>
        `:""}

        ${completed?`
          <span style="color:#b7f536">✓</span>
        `:""}

        ${missed?`
          <span style="color:#f87171">!</span>
        `:""}

      </div>

    </button>`;
}

/* MONTHLY CALENDAR */

function renderCalendar(){
  const bounds=getMonthBounds();

  const schedule=getSchedule();

  const count=Number(
    bounds.calendarEnd.slice(-2)
  );

  const cells=[];

  const offset=weekday(
    bounds.calendarStart
  );

  for(let i=0;i<offset;i++){

    cells.push("<div></div>");
  }

  for(let day=1;day<=count;day++){

    const date=selectedMonth+"-"+
      String(day).padStart(2,"0");

    if(date<START_DATE||
       date>END_DATE){

      cells.push("<div></div>");

      continue;
    }

    cells.push(
      renderCalendarCell(
        date,schedule[date]
      )
    );
  }

  return `
  <section class="card"
    style="margin-bottom:15px">

    ${renderMonthNavigation()}

    <div style="display:grid;
      grid-template-columns:
        repeat(7,minmax(0,1fr));
      gap:4px;text-align:center">

      ${WEEKDAYS.map((day,index)=>`

        <span style="font-size:11px;
          color:${index===0
            ?"#f87171":index===6
              ?"#60a5fa":"#aab2aa"};
          padding:6px 0 10px">

          ${day}

        </span>

      `).join("")}

      ${cells.join("")}

    </div>

    ${renderCalendarLegend()}

  </section>`;
}

/* MONTHLY ROUTINE COUNTS */

function renderMonthSummary(){
  const summary=getMonthSummary();

  return `
  <section class="card"
    style="margin-bottom:15px">

    ${sectionTitle(
      "이번 달 운동 계획",
      "MONTHLY OVERVIEW"
    )}

    <div style="display:grid;
      grid-template-columns:
        repeat(4,minmax(0,1fr));
      gap:6px">

      ${Object.entries(ROUTINES)
        .map(([key,label])=>`

          <div style="background:#151815;
            border:1px solid #353d35;
            border-radius:10px;
            padding:12px 2px;
            text-align:center">

            <div style="font-size:20px;
              font-weight:800;
              color:${COLORS[key]}">

              ${key}

            </div>

            <div style="font-size:10px;
              color:${COLORS[key]};
              margin-top:3px">

              ${label}

            </div>

            <div style="font-size:21px;
              font-weight:700;
              margin-top:8px">

              ${summary.counts[key]}

              <small style="font-size:10px">
                일
              </small>

            </div>

          </div>

        `).join("")}

    </div>

    <div style="display:grid;
      grid-template-columns:1fr 1fr;
      gap:8px;margin-top:10px">

      ${[
        [
          "근력운동 계획",
          summary.plannedStrength,
          "#b7f536"
        ],
        [
          "근력운동 완료",
          summary.completedStrength,
          "#b7f536"
        ],
        [
          "자유 식사",
          summary.freeMeals,
          "#fbbf24"
        ],
        [
          "장보기",
          summary.shoppingDays,
          "#fb923c"
        ]
      ].map(([label,count,color])=>`

        <div style="background:#151815;
          padding:12px;
          border-radius:10px">

          <small style="color:#9ca69c;
            font-size:11px">

            ${label}

          </small>

          <div style="color:${color};
            font-size:23px;
            font-weight:800;
            margin-top:7px">

            ${count}

            <small style="font-size:10px">
              일
            </small>

          </div>

        </div>

      `).join("")}

    </div>

    ${summary.missedDays>0?`

      <div style="background:#322b19;
        color:#fbbf24;
        padding:12px;
        border-radius:9px;
        margin-top:12px;
        font-size:12px;
        line-height:1.7">

        완료 기록이 없는 근력운동 일정:
        ${summary.missedDays}일

        <br>

        아래 일정 관리에서 재배치할 수 있습니다.

      </div>

    `:""}

    ${summary.unplannedDays>0?`

      <div style="font-size:11px;
        line-height:1.7;
        color:#9ca69c;
        margin-top:12px">

        미생성 운동 일정
        ${summary.unplannedDays}일

      </div>

      <div style="margin-top:10px">

        ${secondaryButton(
          "이번 달 일정 생성",
          "ensure-month-plans"
        )}

      </div>

    `:""}

  </section>`;
}

/* TRAINING PHASE INFORMATION */

function getTrainingPhase(
  plan=currentPlan
){
  const name=
    plan?.phaseName||
    plan?.phase?.name||
    null;

  return {
    name,
    description:
      plan?.phase?.description||
      plan?.phaseDescription||
      null
  };
}

function renderTrainingPhase(){
  const phase=getTrainingPhase();

  return `
  <section class="card"
    style="margin-bottom:15px;
    border:1px solid #526d29">

    <div style="display:flex;
      align-items:center;
      gap:9px">

      <span style="color:#b7f536">

        ${icon("activity",24)}

      </span>

      <div style="flex:1">

        <strong style="color:#b7f536;
          font-size:12px;
          letter-spacing:1px">

          SMART AUTO PLAN

        </strong>

        <div style="color:#9ca69c;
          font-size:11px;
          margin-top:4px">

          현재 훈련 단계

        </div>

      </div>

    </div>

    <h3 style="font-size:18px;
      margin:14px 0 8px">

      ${esc(
        phase.name||
        "개인 운동 계획"
      )}

    </h3>

    <p style="font-size:12px;
      color:#aab2aa;
      line-height:1.8">

      ${esc(
        phase.description||
        "실제 운동 수행 기록과 회복 상태를 바탕으로 훈련 일정을 조정합니다."
      )}

    </p>

    <div style="background:#151815;
      padding:12px;border-radius:9px;
      color:#9ca69c;
      font-size:11px;
      line-height:1.8">

      초기에는 적응과 자세 습득을 우선하며,
      회복 상태에 따라 운동 빈도와 강도를
      점진적으로 조정합니다.

      <br>

      운동을 놓친 경우에도 무리하게
      두 번의 운동을 하루에 몰아서
      수행하지 않습니다.

    </div>

  </section>`;
}

/* END PART 1/3 */
/* SCHEDULE V1 - PART 2/3 */

/* DAILY SCHEDULE HEADER */

function renderSelectedDate(){
  const plan=currentPlan;

  const routine=getRoutine(plan);

  const editable=canChange();

  return `
  <section class="card"
    style="margin-bottom:15px">

    <div style="display:flex;
      align-items:center;
      justify-content:space-between;
      margin-bottom:15px">

      <button type="button"
        class="icon-button"
        data-schedule-action="previous-day"
        ${selectedDate<=START_DATE?"disabled":""}>
        ${icon("left")}
      </button>

      <div style="text-align:center">

        <small style="color:#9ca69c;
          font-size:10px">
          SELECTED DATE
        </small>

        <h3 style="font-size:17px;
          margin:5px 0">
          ${esc(dateLabel(selectedDate))}
        </h3>

      </div>

      <button type="button"
        class="icon-button"
        data-schedule-action="next-day"
        ${selectedDate>=END_DATE?"disabled":""}>
        ${icon("right")}
      </button>

    </div>

    <div style="display:flex;
      align-items:center;gap:12px;
      background:#151815;
      border-radius:12px;padding:15px">

      <div style="width:55px;height:55px;
        display:flex;align-items:center;
        justify-content:center;
        border-radius:12px;
        border:1px solid ${COLORS[routine]||"#353d35"};
        font-size:30px;font-weight:800;
        color:${COLORS[routine]||"#9ca69c"}">

        ${routine||"—"}

      </div>

      <div style="flex:1">

        <strong style="font-size:19px;
          color:${COLORS[routine]||"#aab2aa"}">

          ${ROUTINES[routine]||"일정 미정"}

        </strong>

        <div style="color:#aab2aa;
          font-size:12px;margin-top:6px">

          ${ROUTINE_LABELS[routine]||
            "생성된 운동 일정이 없습니다."}

        </div>

      </div>

    </div>

    ${editable?`

      <div style="margin-top:12px">

        ${primaryButton(
          "운동 루틴 변경",
          "change-routine",
          hasActualStrength(plan)
            ?"disabled":""
        )}

      </div>

    `:`
      <small style="display:block;
        color:#9ca69c;margin-top:12px">
        과거 운동 일정은 보호됩니다.
      </small>
    `}

    ${hasActualStrength(plan)?`
      <small style="display:block;
        color:#fbbf24;font-size:11px;
        line-height:1.7;margin-top:10px">
        실제 근력운동 기록이 있는 일정은
        루틴을 변경할 수 없습니다.
      </small>`:""}

  </section>`;
}

/* COLLAPSIBLE SECTIONS */

function sectionToggle(
  key,title,subtitle,content,
  iconName="calendar"
){
  const open=expandedSections.has(key);

  return `
  <section class="card"
    style="margin-bottom:14px">

    <button type="button"
      data-schedule-action="expand-section"
      data-section="${key}"
      aria-expanded="${open}"
      style="display:flex;
      align-items:center;
      gap:10px;width:100%;
      background:transparent;
      border:0;color:inherit;
      padding:0;text-align:left">

      <span style="color:#b7f536">

        ${icon(iconName,23)}

      </span>

      <div style="flex:1">

        <strong style="font-size:15px">

          ${esc(title)}

        </strong>

        <div style="color:#9ca69c;
          font-size:11px;margin-top:5px">

          ${esc(subtitle)}

        </div>

      </div>

      ${icon(open?"up":"down",18)}

    </button>

    ${open?`

      <div style="border-top:1px solid #353d35;
        margin-top:15px;padding-top:15px">

        ${content}

      </div>

    `:""}

  </section>`;
}

/* CARDIO SCHEDULE */

function renderCardioItem(period,item){
  if(!item||item.planned===false){
    return "";
  }

  const morning=period==="am";

  const minutes=num(
    item.plannedMinutes??
    item.durationMinutes??
    item.minutes
  );

  const speed=num(
    item.plannedSpeed??item.speed
  );

  const incline=num(
    item.plannedIncline??item.incline
  );

  return `
    <div style="background:#151815;
      padding:13px;border-radius:10px;
      margin-bottom:10px">

      <div style="display:flex;
        align-items:center;gap:9px">

        <span style="color:#b7f536">

          ${icon(morning?"sun":"moon",22)}

        </span>

        <div style="flex:1">

          <strong style="font-size:13px">

            ${morning
              ?"아침 유산소"
              :"저녁 유산소"}

          </strong>

          <div style="color:#9ca69c;
            font-size:11px;margin-top:4px">

            ${esc(item.time||"시간 미정")}

          </div>

        </div>

        <small style="color:${
          item.completed
            ?"#b7f536":"#9ca69c"
        }">

          ${item.completed
            ?"✓ 완료":"추천 계획"}

        </small>

      </div>

      <div style="display:grid;
        grid-template-columns:
          repeat(3,minmax(0,1fr));
        gap:6px;margin-top:13px">

        ${[
          ["시간",minutes,"분"],
          ["경사",incline,"%"],
          ["속도",speed,"km/h"]
        ].map(([label,value,unit])=>`

          <div style="background:#202420;
            border-radius:8px;
            padding:10px 3px;
            text-align:center">

            <small style="font-size:10px;
              color:#9ca69c">

              ${label}

            </small>

            <div style="font-size:17px;
              font-weight:700;color:#b7f536;
              margin-top:6px">

              ${fmt(value)}

              <small style="font-size:9px">
                ${value===null?"":unit}
              </small>

            </div>

          </div>

        `).join("")}

      </div>

    </div>`;
}

function renderCardioSchedule(){
  const cardio=currentPlan?.cardio||{};

  const items=["am","pm"].filter(
    period=>cardio[period]&&
      cardio[period].planned!==false
  );

  return sectionToggle(
    "cardio",
    "유산소 운동 일정",
    items.length
      ?"아침 · 저녁 유산소 계획"
      :"등록된 유산소 일정 없음",

    items.length
      ?items.map(period=>
        renderCardioItem(
          period,cardio[period]
        )
      ).join("")
      :emptyState("유산소 운동 계획이 없습니다."),

    "activity"
  );
}

/* STRENGTH TRAINING SCHEDULE */

function getExerciseName(item){
  if(typeof item?.name==="string"){
    return item.name;
  }

  if(item?.name?.ko){
    return item.name.ko;
  }

  const catalog=SMART_PLAN
    .getExerciseCatalog();

  const found=catalog.find(
    exercise=>
      SMART_PLAN.getExerciseId(exercise)===
        item.exerciseId
  );

  return found
    ?SMART_PLAN.getExerciseName(found).ko
    :item.exerciseId||"운동";
}

function renderStrengthItem(item,index){
  const sets=num(
    item.recommendedSets
  )??item.sets?.length??null;

  const minReps=num(item.minReps);
  const maxReps=num(item.maxReps);

  const reps=minReps!==null&&
    maxReps!==null
      ?minReps+"~"+maxReps
      :"미정";

  return `
    <button type="button"
      data-schedule-action="exercise-detail"
      data-exercise="${esc(item.exerciseId)}"
      style="display:flex;
      align-items:center;gap:10px;
      background:#151815;color:inherit;
      border:1px solid #353d35;
      border-radius:10px;
      width:100%;padding:13px;
      text-align:left;margin-bottom:9px">

      <div style="width:30px;
        color:#b7f536;
        font-weight:800;font-size:17px">

        ${String(index+1).padStart(2,"0")}

      </div>

      <div style="flex:1;min-width:0">

        <strong style="font-size:13px">

          ${esc(getExerciseName(item))}

        </strong>

        <div style="font-size:11px;
          color:#9ca69c;
          line-height:1.7;margin-top:5px">

          ${fmt(sets)}세트 · ${reps}회

          <br>

          추천 중량:
          ${item.recommendedWeight==null
            ?"직접 확인":
              fmt(item.recommendedWeight)+"kg"}

          · 휴식 ${fmt(item.restSeconds)}초

        </div>

      </div>

      ${item.completed?`
        <span style="color:#b7f536">
          ${icon("check",18)}
        </span>`:""}

      ${icon("right",16)}

    </button>`;
}

function renderStrengthSchedule(){
  const strength=
    currentPlan?.strength||{};

  const exercises=
    strength.exercises||[];

  const routine=getRoutine(
    currentPlan
  );

  const rest=routine==="R";

  const completed=exercises.filter(
    item=>item.sets?.length&&
      item.sets.every(
        set=>set.completed===true
      )
  ).length;

  let content="";

  if(rest){

    content=`

      <div style="background:#151815;
        border-radius:10px;padding:15px;
        color:#aab2aa;
        font-size:13px;line-height:1.8">

        오늘은 근력운동 휴식일입니다.

        <br>

        충분한 수면과 식사를 유지하고,
        피로도에 따라 가벼운 활동 또는
        완전한 휴식을 선택하세요.

      </div>`;

  }else if(exercises.length){

    content=exercises.map(
      renderStrengthItem
    ).join("");

  }else{

    content=emptyState(
      "등록된 근력운동 계획이 없습니다."
    );
  }

  return sectionToggle(
    "strength",
    "근력운동 일정",

    rest?"휴식 및 회복":
      exercises.length+
      "종목 · 완료 "+
      completed+"/"+exercises.length,

    content,

    "dumbbell"
  );
}

/* MEAL SCHEDULE */

function getMealName(meal){
  if(meal?.freeMeal){
    return "자유 식사";
  }

  if(meal?.externalMeal){
    return "외식 · 개인 일정 식사";
  }

  if(window.DIET&&
     typeof DIET.getMealName==="function"){
    return DIET.getMealName(meal);
  }

  return typeof meal?.name==="string"
    ?meal.name:
      meal?.name?.ko||"식단 미정";
}

function renderMealSchedule(){
  const meals=currentPlan?.meals||{};

  const keys=[
    "breakfast","lunch","snack","dinner"
  ].filter(
    key=>meals[key]&&
      meals[key].disabled!==true
  );

  const content=keys.map(key=>{

    const meal=meals[key];

    const free=meal.freeMeal===true;

    return `
      <button type="button"
        data-schedule-action="meal-detail"
        data-meal="${key}"
        style="display:flex;
        align-items:center;gap:9px;
        width:100%;text-align:left;
        background:#151815;color:inherit;
        border:1px solid #353d35;
        border-radius:10px;padding:12px;
        margin-bottom:9px">

        <div style="width:45px;
          flex-shrink:0;
          color:#9ca69c;font-size:11px">

          ${esc(MEAL_TYPES[key])}

          <div style="margin-top:4px">

            ${esc(meal.time||"")}

          </div>

        </div>

        <div style="flex:1">

          <strong style="font-size:13px;
            color:${free
              ?"#fbbf24":"#dce2dc"}">

            ${esc(getMealName(meal))}

          </strong>

        </div>

        ${meal.completed?`
          <span style="color:#b7f536">
            ${icon("check",17)}
          </span>`:""}

        ${icon("right",16)}

      </button>`;
  }).join("");

  return sectionToggle(
    "meals",
    "식단 일정",

    keys.length+
      "끼"+(
        hasFreeMeal(currentPlan)
          ?" · 자유 식사 포함":""
      ),

    content||
      emptyState("생성된 식단이 없습니다."),

    "food"
  );
}

/* FREE MEAL AND SHOPPING SETTINGS */

function renderSpecialSchedule(){
  const free=hasFreeMeal(
    currentPlan
  );

  const shopping=hasShopping(
    currentPlan
  );

  const editable=canChange();

  const freeMeals=Object.entries(
    currentPlan?.meals||{}
  ).filter(
    ([key,item])=>item.freeMeal
  ).map(
    ([key])=>MEAL_TYPES[key]||key
  );

  return `
  <section class="card"
    style="margin-bottom:15px">

    ${sectionTitle(
      "특별 일정",
      "SPECIAL SCHEDULE"
    )}

    <div style="background:#151815;
      border-radius:11px;padding:13px;
      margin-bottom:10px">

      <div style="display:flex;
        align-items:center;gap:10px">

        <span style="color:#fbbf24">

          ${icon("food",24)}

        </span>

        <div style="flex:1">

          <strong style="font-size:14px">
            자유 식사
          </strong>

          <div style="color:#9ca69c;
            font-size:11px;margin-top:5px">

            ${free
              ?esc(
                freeMeals.join(" · ")||
                "등록됨"
              )
              :"등록되지 않음"}

          </div>

        </div>

        <span style="color:#fbbf24;
          font-weight:700;font-size:12px">

          ${free?"ON":"OFF"}

        </span>

      </div>

      ${editable?`

        <div style="margin-top:12px">

          ${secondaryButton(
            "자유 식사 설정",
            "edit-free-meal",
            'style="width:100%"'
          )}

        </div>

      `:""}

    </div>

    <div style="background:#151815;
      border-radius:11px;padding:13px">

      <div style="display:flex;
        align-items:center;gap:10px">

        <span style="color:#fb923c">

          ${icon("cart",24)}

        </span>

        <div style="flex:1">

          <strong style="font-size:14px">
            장보기 일정
          </strong>

          <div style="color:#9ca69c;
            font-size:11px;margin-top:5px">

            ${shopping
              ?"장보기 예정":"등록되지 않음"}

          </div>

        </div>

        <span style="color:#fb923c;
          font-size:12px;font-weight:700">

          ${shopping?"ON":"OFF"}

        </span>

      </div>

      <div style="display:grid;
        grid-template-columns:1fr 1fr;
        gap:8px;margin-top:13px">

        ${secondaryButton(
          shopping?"일정 취소":"일정 등록",
          "toggle-shopping",
          editable?"":"disabled"
        )}

        ${secondaryButton(
          "장보기 목록",
          "open-shopping"
        )}

      </div>

    </div>

  </section>`;
}

/* SHARED MODAL */

function openModal(content,onClick,onSubmit){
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

  modal.onchange=null;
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

  if(overlay){
    overlay.hidden=true;
  }
}

function modalHeader(title){
  return `
    <div style="display:flex;
      align-items:center;
      justify-content:space-between;
      margin-bottom:17px">

      <strong style="font-size:18px">

        ${esc(title)}

      </strong>

      <button type="button"
        class="icon-button"
        data-schedule-modal="close"
        aria-label="닫기">

        ${icon("close")}

      </button>

    </div>`;
}

/* CHANGE WORKOUT ROUTINE */

function openRoutineEditor(){
  if(!canChange()||
     hasActualStrength(currentPlan)){
    notify("변경할 수 없는 운동 일정입니다.");
    return;
  }

  const current=getRoutine(
    currentPlan
  );

  openModal(`

    ${modalHeader("운동 루틴 변경")}

    <p style="color:#aab2aa;
      font-size:12px;line-height:1.7">

      ${esc(dateLabel(selectedDate))}

      <br>

      원하는 운동 루틴을 선택하세요.
      기존 실제 운동 기록은 유지됩니다.

    </p>

    ${Object.entries(ROUTINES)
      .map(([key,label])=>`

      <button type="button"
        data-schedule-modal="select-routine"
        data-routine="${key}"
        style="display:flex;
        align-items:center;gap:12px;
        width:100%;padding:15px;
        margin-bottom:10px;
        text-align:left;color:inherit;
        background:${key===current
          ?"#303b24":"#151815"};
        border:1px solid ${key===current
          ?COLORS[key]:"#353d35"};
        border-radius:11px">

        <span style="font-size:27px;
          font-weight:800;
          color:${COLORS[key]}">

          ${key}

        </span>

        <div style="flex:1">

          <strong style="color:${COLORS[key]}">

            ${label}

          </strong>

          <div style="font-size:12px;
            color:#aab2aa;margin-top:5px">

            ${ROUTINE_LABELS[key]}

          </div>

        </div>

        ${key===current
          ?icon("check",20):""}

      </button>

    `).join("")}

    <small style="display:block;
      color:#9ca69c;font-size:11px;
      line-height:1.7;margin-top:14px">

      운동 변경 시 연속 운동과 회복 시간을
      확인해야 합니다.
      필요한 경우 전체 플랜 최신화를
      실행해주세요.

    </small>

  `,async event=>{

    const element=event.target.closest(
      "[data-schedule-modal]"
    );

    if(!element||busy) return;

    const action=
      element.dataset.scheduleModal;

    if(action==="close"){
      return closeModal();
    }

    if(action==="select-routine"){

      const routine=element.dataset.routine;

      if(!ROUTINES[routine]) return;

      if(routine===current){
        return closeModal();
      }

      if(!canChange()||
         hasActualStrength(currentPlan)){
        return;
      }

      await saveScheduleAction(
        "setRoutine",
        {
          routine,
          manual:true,
          preserveRecords:true
        },
        true
      );
    }
  });
}

/* FREE MEAL EDITOR */

function openFreeMealEditor(){
  if(!canChange()) return;

  const meals=currentPlan?.meals||{};

  const current=Object.keys(meals)
    .filter(key=>meals[key]?.freeMeal);

  const allDay=current.length>=3;

  function locked(key){
    const meal=meals[key];

    return Boolean(meal&&(
      meal.completed||
      meal.actualNutrition!=null||
      meal.actualIngredients!=null||
      meal.skipped
    ));
  }

  openModal(`

    ${modalHeader("자유 식사 설정")}

    <p style="color:#aab2aa;
      font-size:12px;line-height:1.7">

      ${esc(dateLabel(selectedDate))}

      <br>

      자유 식사로 변경할 끼니를 선택하세요.

    </p>

    <form id="schedule-free-meal-form">

      ${Object.entries(MEAL_TYPES)
        .map(([key,label])=>`

        <label style="display:flex;
          align-items:center;gap:10px;
          padding:14px;
          border:1px solid #353d35;
          border-radius:10px;
          background:#151815;
          margin-bottom:9px">

          <input type="checkbox"
            name="freeMeals"
            value="${key}"
            ${current.includes(key)
              ?"checked":""}
            ${locked(key)?"disabled":""}
            style="accent-color:#fbbf24;
              width:18px;height:18px">

          <span style="flex:1;
            font-size:13px">

            ${label}

          </span>

          ${locked(key)?`
            <small style="color:#9ca69c">
              기록 보호
            </small>`:""}

        </label>

      `).join("")}

      <label style="display:flex;
        align-items:center;
        gap:10px;padding:13px;
        background:#322b19;
        border-radius:10px;
        margin:13px 0">

        <input type="checkbox"
          id="schedule-free-all-day"
          ${allDay?"checked":""}
          style="accent-color:#fbbf24;
            width:18px;height:18px">

        <span style="color:#fbbf24;
          font-size:13px">

          하루 전체 자유 식사

        </span>

      </label>

      <p style="color:#9ca69c;
        font-size:11px;line-height:1.8">

        자유 식사로 변경한 메뉴는
        추천 식단 및 장보기 계산에 반영됩니다.

        다음 날에는 평소 식단을 유지하고,
        보상 단식이나 과도한 운동은
        하지 않습니다.

      </p>

      <button type="submit"
        style="width:100%;
        background:#b7f536;color:#101210;
        border:0;border-radius:10px;
        padding:15px;font-weight:700">

        자유 식사 설정 저장

      </button>

    </form>

  `,event=>{

    if(event.target.closest(
      "[data-schedule-modal=close]"
    )){
      closeModal();
    }

  },async event=>{

    if(event.target.id!==
      "schedule-free-meal-form"){
      return;
    }

    event.preventDefault();

    if(busy||!canChange()) return;

    const form=new FormData(
      event.target
    );

    const selected=form.getAll(
      "freeMeals"
    );

    const protectedFree=current.filter(
      locked
    );

    const freeMeals=[
      ...new Set([
        ...selected,
        ...protectedFree
      ])
    ].filter(
      key=>Object.hasOwn(
        MEAL_TYPES,key
      )
    );

    await saveScheduleAction(
      "setFreeMeal",
      {
        enabled:freeMeals.length>0,
        freeMeals,
        mealTypes:freeMeals,
        manual:true,
        preserveRecords:true
      },
      true
    );
  });

  const checkbox=document.getElementById(
    "schedule-free-all-day"
  );

  checkbox.onchange=()=>{

    document.querySelectorAll(
      '#schedule-free-meal-form input[name="freeMeals"]'
    ).forEach(input=>{

      if(!input.disabled){

        input.checked=checkbox.checked;
      }
    });
  };
}

/* SHOPPING SCHEDULE */

async function toggleShopping(){
  if(!canChange()||busy) return;

  return saveScheduleAction(
    "setShoppingDay",
    {
      enabled:!hasShopping(currentPlan),
      manual:true
    }
  );
}

/* PERSONAL EVENT DISPLAY */

function getEventTitle(event){
  return event.title||
    EVENT_TYPES[event.type]||
    "개인 일정";
}

function getEventImpact(event){
  const impact=event.impact||{};

  const labels=[];

  if(impact.am===true||
     impact.skipMorningCardio===true){

    labels.push("아침 운동 조정");
  }

  if(impact.pm===true||
     impact.skipEveningWorkout===true){

    labels.push("저녁 운동 조정");
  }

  if(impact.food===true||
     impact.externalMeal===true){

    labels.push("식단 조정");
  }

  return labels;
}

function renderEventCard(event){
  const impacts=getEventImpact(event);

  const start=getEventStart(event);
  const end=getEventEnd(event);

  const editable=end>=today();

  return `
    <div style="background:#151815;
      border:1px solid #353d35;
      border-left:3px solid #f472b6;
      border-radius:10px;padding:13px;
      margin-bottom:10px">

      <div style="display:flex;
        align-items:flex-start;gap:9px">

        <span style="color:#f472b6">

          ${icon("calendar",22)}

        </span>

        <div style="flex:1">

          <strong style="font-size:15px">

            ${esc(getEventTitle(event))}

          </strong>

          <div style="color:#9ca69c;
            font-size:11px;margin-top:6px">

            ${esc(
              EVENT_TYPES[event.type]||"기타"
            )}

          </div>

          <div style="color:#aab2aa;
            font-size:12px;
            line-height:1.7;margin-top:7px">

            ${esc(start)}

            ${start!==end
              ?" ~ "+esc(end):""}

            <br>

            ${event.allDay
              ?"종일":
                esc(event.startTime||"시간 미정")+
                (
                  event.endTime
                    ?" ~ "+esc(event.endTime):""
                )}

          </div>

        </div>

      </div>

      ${impacts.length?`

        <div style="display:flex;
          gap:5px;flex-wrap:wrap;
          margin-top:12px">

          ${impacts.map(label=>`

            <span style="background:#32243a;
              color:#f9a8d4;
              padding:6px 8px;
              border-radius:7px;
              font-size:10px">

              ${esc(label)}

            </span>

          `).join("")}

        </div>

      `:""}

      ${event.memo?`

        <p style="font-size:12px;
          color:#aab2aa;line-height:1.7">

          ${esc(event.memo)}

        </p>

      `:""}

      ${editable&&event.id?`

        <div style="display:grid;
          grid-template-columns:1fr 1fr;
          gap:8px;margin-top:13px">

          ${secondaryButton(
            "일정 수정",
            "edit-event",
            `data-id="${esc(event.id)}"`
          )}

          <button type="button"
            data-schedule-action="delete-event"
            data-id="${esc(event.id)}"
            style="background:#202420;
            border:1px solid #353d35;
            border-radius:10px;padding:12px;
            color:#aab2aa;font-size:12px">

            삭제

          </button>

        </div>

      `:""}

    </div>`;
}

/* PERSONAL EVENT SECTION */

function renderPersonalEvents(){
  const events=getEventsForDate(
    selectedDate
  );

  return `
  <section class="card"
    style="margin-bottom:15px">

    <div style="display:flex;
      align-items:center;
      justify-content:space-between;
      gap:8px;margin-bottom:14px">

      <div>

        <strong>개인 일정</strong>

        <div style="font-size:10px;
          color:#9ca69c;margin-top:4px">

          PERSONAL EVENTS

        </div>

      </div>

      <span style="color:#f472b6;
        font-size:12px;font-weight:700">

        ${events.length}건

      </span>

    </div>

    ${events.length
      ?events.map(renderEventCard).join("")
      :emptyState("등록된 개인 일정이 없습니다.")}

    ${canChange()?`

      <div style="margin-top:12px">

        ${primaryButton(
          "＋ 개인 일정 등록",
          "add-event"
        )}

      </div>

    `:""}

    <small style="display:block;
      color:#9ca69c;font-size:11px;
      line-height:1.7;margin-top:13px">

      회식, 데이트, 야근, 여행 등의
      개인 일정을 등록하면 운동 및 식단
      계획 조정에 반영할 수 있습니다.

    </small>

  </section>`;
}

/* FORM COMPONENTS */

function formField(label,content){
  return `
    <label style="display:block;
      font-size:12px;margin-bottom:14px">

      ${esc(label)}

      <div style="margin-top:6px">

        ${content}

      </div>

    </label>`;
}

function validTime(value){
  return /^([01]\d|2[0-3]):[0-5]\d$/
    .test(value);
}

/* PERSONAL EVENT EDITOR */

function openEventEditor(id=null){
  const existing=getEvents().find(
    item=>item.id===id
  );

  if(id&&!existing){

    notify("일정 정보를 확인해주세요.");
    return;
  }

  const event=existing||{};

  const start=getEventStart(event)||
    (
      selectedDate>=today()
        ?selectedDate:today()
    );

  const end=getEventEnd(event)||start;

  const impact=event.impact||{};

  openModal(`

    ${modalHeader(
      existing?"개인 일정 수정":
        "개인 일정 등록"
    )}

    <form id="schedule-event-form">

      ${formField(
        "일정 종류",
        `<select name="type"
          style="width:100%">

          ${Object.entries(EVENT_TYPES)
            .map(([key,label])=>`

              <option value="${key}"
                ${(event.type||"appointment")===key
                  ?"selected":""}>

                ${label}

              </option>

            `).join("")}

        </select>`
      )}

      ${formField(
        "일정 이름 (선택)",
        `<input name="title"
          maxlength="100"
          value="${esc(event.title||"")}"
          placeholder="예: 친구와 저녁 약속"
          style="width:100%">`
      )}

      ${formField(
        "시작 날짜",
        `<input type="date"
          name="startDate"
          required
          min="${existing&&start<today()
            ?start:today()}"
          max="${END_DATE}"
          value="${esc(start)}"
          style="width:100%">`
      )}

      ${formField(
        "종료 날짜",
        `<input type="date"
          name="endDate"
          required
          max="${END_DATE}"
          value="${esc(end)}"
          style="width:100%">`
      )}

      <label style="display:flex;
        align-items:center;gap:9px;
        font-size:13px;margin-bottom:14px">

        <input type="checkbox"
          name="allDay"
          id="schedule-event-all-day"
          ${event.allDay?"checked":""}>

        종일 일정

      </label>

      <div id="schedule-event-time-fields"
        style="display:${event.allDay
          ?"none":"grid"};
        grid-template-columns:1fr 1fr;
        gap:9px">

        ${formField(
          "시작 시간",
          `<input type="time"
            name="startTime"
            value="${esc(
              event.startTime||"19:00"
            )}"
            style="width:100%">`
        )}

        ${formField(
          "종료 시간",
          `<input type="time"
            name="endTime"
            value="${esc(
              event.endTime||"21:00"
            )}"
            style="width:100%">`
        )}

      </div>

      <div style="background:#151815;
        border-radius:11px;
        padding:14px;margin-bottom:15px">

        <strong style="font-size:14px">

          운동 및 식단에 미치는 영향

        </strong>

        <p style="font-size:11px;
          color:#9ca69c;line-height:1.7">

          조정이 필요한 항목만 선택하세요.

        </p>

        ${[
          [
            "impactAM",
            "아침 운동 조정",
            impact.am||
              impact.skipMorningCardio
          ],
          [
            "impactPM",
            "저녁 운동 조정",
            impact.pm||
              impact.skipEveningWorkout
          ],
          [
            "impactFood",
            "외식 및 식단 조정",
            impact.food||
              impact.externalMeal
          ]
        ].map(([key,label,checked])=>`

          <label style="display:flex;
            align-items:center;gap:9px;
            font-size:13px;
            margin-top:13px">

            <input type="checkbox"
              name="${key}"
              ${checked?"checked":""}>

            ${label}

          </label>

        `).join("")}

        ${formField(
          "조정할 식사",
          `<select name="mealType"
            style="width:100%">

            ${Object.entries(MEAL_TYPES)
              .map(([key,label])=>`

                <option value="${key}"
                  ${(impact.mealType||"dinner")===key
                    ?"selected":""}>

                  ${label}

                </option>

              `).join("")}

          </select>`
        )}

      </div>

      ${formField(
        "메모 (선택)",
        `<textarea name="memo"
          rows="3" maxlength="500"
          style="width:100%"
          placeholder="추가 일정 정보">${esc(
            event.memo||""
          )}</textarea>`
      )}

      <label style="display:flex;
        align-items:center;gap:9px;
        font-size:12px;
        margin-bottom:15px">

        <input type="checkbox"
          name="refreshPlan" checked>

        저장 후 전체 플랜 최신화 요청

      </label>

      <button type="submit"
        style="width:100%;
        background:#b7f536;
        color:#101210;border:0;
        border-radius:10px;
        padding:15px;font-weight:700">

        개인 일정 저장

      </button>

    </form>

  `,event=>{

    if(event.target.closest(
      "[data-schedule-modal=close]"
    )){
      closeModal();
    }

  },async submitEvent=>{

    if(submitEvent.target.id!==
      "schedule-event-form"){
      return;
    }

    submitEvent.preventDefault();

    if(busy) return;

    const form=new FormData(
      submitEvent.target
    );

    const startDate=form.get(
      "startDate"
    );

    const endDate=form.get(
      "endDate"
    );

    const allDay=form.has("allDay");

    const startTime=allDay
      ?null:form.get("startTime");

    const endTime=allDay
      ?null:form.get("endTime");

    if(!validDate(startDate)||
       !validDate(endDate)||
       startDate>endDate||
       endDate>END_DATE||
       startDate<START_DATE||
       (!existing&&startDate<today())||
       (existing&&startDate<today()&&
         startDate!==start)){

      notify("일정 날짜를 확인해주세요.");

      return;
    }

    if(!allDay&&(
      !validTime(startTime)||
      !validTime(endTime)||
      (
        startDate===endDate&&
        startTime>=endTime
      )
    )){

      notify("일정 시작 및 종료 시간을 확인해주세요.");

      return;
    }

    const type=form.get("type");

    if(!Object.hasOwn(EVENT_TYPES,type)){

      notify("일정 종류를 확인해주세요.");

      return;
    }

    const am=form.has("impactAM");

    const pm=form.has("impactPM");

    const food=form.has("impactFood");

    const item={

      ...clone(existing||{}),

      id:existing?.id||uid(),

      type,

      title:String(
        form.get("title")||""
      ).trim(),

      startDate,
      endDate,

      allDay,

      startTime,
      endTime,

      impact:{
        am,
        pm,
        food,

        skipMorningCardio:am,

        skipEveningWorkout:pm,

        externalMeal:food,

        mealType:form.get("mealType")||
          "dinner"
      },

      memo:String(
        form.get("memo")||""
      ).trim(),

      updatedAt:new Date().toISOString(),

      createdAt:existing?.createdAt||
        new Date().toISOString()
    };

    await saveScheduleAction(
      "saveEvent",
      {
        event:item,
        refreshPlan:form.has(
          "refreshPlan"
        ),
        preserveRecords:true
      },
      true
    );
  });

  const allDayInput=document.getElementById(
    "schedule-event-all-day"
  );

  allDayInput.onchange=()=>{

    document.getElementById(
      "schedule-event-time-fields"
    ).style.display=allDayInput.checked
      ?"none":"grid";
  };
}

/* DELETE PERSONAL EVENT */

async function deleteEvent(id){
  const item=getEvents().find(
    event=>event.id===id
  );

  if(!item||busy) return;

  if(getEventEnd(item)<today()){

    notify("지난 개인 일정은 보호됩니다.");

    return;
  }

  const approved=window.confirm(
    getEventTitle(item)+
    " 일정을 삭제할까요?"
  );

  if(!approved) return;

  return saveScheduleAction(
    "deleteEvent",
    {
      id,
      refreshPlan:true,
      preserveRecords:true
    }
  );
}

/* SELECTED DAY CONTENT */

function renderSelectedDay(){

  return `

    ${renderSelectedDate()}

    ${renderCardioSchedule()}

    ${renderStrengthSchedule()}

    ${renderMealSchedule()}

    ${renderSpecialSchedule()}

    ${renderPersonalEvents()}

    <div style="margin:15px 0">

      ${secondaryButton(
        "선택한 날짜의 홈 화면 열기",
        "open-home"
      )}

    </div>

  `;
}

/* END PART 2/3 */
/* SCHEDULE V1 - PART 3/3 */

/* SAVE AND REFRESH */

async function saveScheduleAction(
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
        "일정을 저장하지 못했습니다."
      );
    }

    currentState=await loadState();

    currentPlan=getDayPlan(
      selectedDate,currentState
    );

    if(close){
      closeModal();
    }

    paint();

    notify(
      result?.message||
      "일정이 저장되었습니다."
    );

    return true;

  }catch(error){

    notify(
      error.message||
      "일정 저장 중 오류가 발생했습니다."
    );

    return false;

  }finally{

    busy=false;
  }
}

/* MISSED WORKOUT DETECTION */

function getMissedWorkouts(
  state=currentState||{}
){
  const schedule=getSchedule(
    state
  );

  return Object.values(schedule)
    .filter(plan=>{

      if(!validDate(plan.date)){
        return false;
      }

      if(plan.date>=today()){
        return false;
      }

      if(!["A","B","C"].includes(
        plan.routine
      )){
        return false;
      }

      if(plan.rescheduledTo||
         plan.strength?.cancelled||
         plan.strength?.rescheduledTo){
        return false;
      }

      if(hasActualStrength(plan)){
        return false;
      }

      if(isStrengthCompleted(plan)){
        return false;
      }

      return true;

    }).sort((a,b)=>
      b.date.localeCompare(a.date)
    );
}

/* AVAILABLE RESCHEDULE DATES */

function getRescheduleCandidates(
  sourceDate,
  state=currentState||{}
){
  const schedule=getSchedule(state);

  const result=[];

  const profile=getProfile(state);

  const blockedWeekdays=
    profile.unavailableWeekdays||[];

  for(let offset=1;offset<=30;offset++){

    const date=addDays(
      today(),offset
    );

    if(date>END_DATE){
      break;
    }

    const plan=schedule[date];

    if(!plan){
      continue;
    }

    if(date===sourceDate){
      continue;
    }

    if(blockedWeekdays.includes(
      weekday(date)
    )){
      continue;
    }

    if(hasActualStrength(plan)){
      continue;
    }

    if(getRoutine(plan)!=="R"){
      continue;
    }

    const events=getEventsForDate(
      date,state
    );

    if(events.some(event=>
      event.allDay||
      event.impact?.pm||
      event.impact?.skipEveningWorkout
    )){
      continue;
    }

    const previous=schedule[
      addDays(date,-1)
    ];

    const next=schedule[
      addDays(date,1)
    ];

    const previousRoutine=
      getRoutine(previous);

    const nextRoutine=
      getRoutine(next);

    const sourceRoutine=
      getRoutine(schedule[sourceDate]);

    if(previousRoutine===sourceRoutine||
       nextRoutine===sourceRoutine){
      continue;
    }

    const nearby=[
      schedule[addDays(date,-2)],
      previous,
      next,
      schedule[addDays(date,2)]
    ];

    const surroundingTrainingDays=
      nearby.filter(item=>
        ["A","B","C"].includes(
          getRoutine(item)
        )
      ).length;

    if(surroundingTrainingDays>=3){
      continue;
    }

    result.push({
      date,
      routine:"R",
      sourceRoutine,
      previousRoutine,
      nextRoutine,
      requiresReview:true
    });
  }

  return result;
}

/* MISSED WORKOUT CARD */

function renderMissedWorkout(plan){
  const routine=getRoutine(plan);

  return `
    <div style="background:#151815;
      border:1px solid #353d35;
      border-radius:10px;
      padding:13px;margin-bottom:9px">

      <div style="display:flex;
        align-items:center;gap:10px">

        <div style="flex:1">

          <strong style="font-size:13px">

            ${esc(dateLabel(plan.date))}

          </strong>

          <div style="color:#9ca69c;
            font-size:11px;margin-top:5px">

            실제 근력운동 기록 없음

          </div>

        </div>

        ${routineBadge(routine)}

      </div>

      <div style="display:grid;
        grid-template-columns:1fr 1fr;
        gap:8px;margin-top:12px">

        ${secondaryButton(
          "운동 재배치",
          "reschedule-workout",
          `data-source="${plan.date}"`
        )}

        <button type="button"
          data-schedule-action="dismiss-missed"
          data-source="${plan.date}"
          style="background:#202420;
          border:1px solid #353d35;
          border-radius:10px;
          color:#aab2aa;padding:12px;
          font-size:12px">

          건너뛰기

        </button>

      </div>

    </div>`;
}

function renderMissedWorkouts(){
  const records=getMissedWorkouts();

  return `
  <section class="card"
    style="margin-bottom:15px">

    ${sectionTitle(
      "놓친 운동 일정",
      "MISSED WORKOUTS"
    )}

    ${records.length?`

      <div style="color:#fbbf24;
        font-size:12px;margin-bottom:14px">

        확인이 필요한 일정
        ${records.length}건

      </div>

      ${records.slice(0,10)
        .map(renderMissedWorkout)
        .join("")}

      ${records.length>10?`

        <small style="color:#9ca69c">

          최근 10건을 표시합니다.

        </small>

      `:""}

    `:emptyState(
      "재배치가 필요한 운동 일정이 없습니다."
    )}

    <p style="color:#9ca69c;
      font-size:11px;line-height:1.8">

      놓친 운동을 반드시 보충할 필요는
      없습니다. 회복 상태를 확인하고
      다음 운동으로 진행할 수도 있습니다.

      <br>

      이미 수행한 운동 기록은
      변경하거나 삭제하지 않습니다.

    </p>

  </section>`;
}

/* RESCHEDULE EDITOR */

function openRescheduleEditor(sourceDate){

  const source=getMissedWorkouts().find(
    item=>item.date===sourceDate
  );

  if(!source){
    notify("재배치할 운동이 없습니다.");
    return;
  }

  const candidates=getRescheduleCandidates(
    sourceDate
  );

  openModal(`

    ${modalHeader("놓친 운동 재배치")}

    <div style="background:#151815;
      border-radius:10px;
      padding:14px;margin-bottom:15px">

      <small style="color:#9ca69c">

        기존 운동 일정

      </small>

      <div style="display:flex;
        align-items:center;
        justify-content:space-between;
        margin-top:9px">

        <strong>

          ${esc(dateLabel(sourceDate))}

        </strong>

        ${routineBadge(source.routine)}

      </div>

    </div>

    <p style="color:#aab2aa;
      font-size:12px;line-height:1.8">

      기존 휴식일 중 재배치 가능한
      후보 날짜를 표시합니다.

      운동 빈도와 회복 상태를
      추가로 확인한 후 적용합니다.

    </p>

    <div style="max-height:48vh;
      overflow:auto">

      ${candidates.length?

        candidates.slice(0,15)
          .map(item=>`

          <button type="button"
            data-schedule-modal="confirm-reschedule"
            data-date="${item.date}"
            style="display:flex;
            align-items:center;gap:10px;
            width:100%;padding:14px;
            background:#151815;color:inherit;
            border:1px solid #353d35;
            border-radius:10px;
            margin-bottom:9px;
            text-align:left">

            <div style="flex:1">

              <strong style="font-size:13px">

                ${esc(dateLabel(item.date))}

              </strong>

              <div style="font-size:11px;
                color:#9ca69c;
                margin-top:6px">

                기존 휴식일 · 회복 상태 확인 필요

              </div>

            </div>

            ${routineBadge(item.sourceRoutine)}

            ${icon("right",17)}

          </button>

        `).join(""):

        emptyState(
          "현재 조건에서 적합한 재배치 후보가 없습니다."
        )

      }

    </div>

    <p style="color:#fbbf24;
      font-size:11px;line-height:1.7">

      피로하거나 통증이 있다면
      운동을 추가하지 말고 휴식을 유지하세요.

    </p>

  `,async event=>{

    const element=event.target.closest(
      "[data-schedule-modal]"
    );

    if(!element||busy) return;

    const action=
      element.dataset.scheduleModal;

    if(action==="close"){
      return closeModal();
    }

    if(action==="confirm-reschedule"){

      const targetDate=element.dataset.date;

      const valid=getRescheduleCandidates(
        sourceDate
      ).some(item=>
        item.date===targetDate
      );

      if(!valid){

        notify(
          "현재 선택할 수 없는 날짜입니다."
        );

        return;
      }

      const approved=window.confirm(
        dateLabel(sourceDate)+
        " 운동을 "+
        dateLabel(targetDate)+
        "로 재배치할까요?\n"+
        "기존 기록은 유지됩니다."
      );

      if(!approved) return;

      const saved=await saveScheduleAction(
        "rescheduleWorkout",
        {
          sourceDate,
          targetDate,
          routine:source.routine,
          preserveRecords:true,
          requireRecoveryCheck:true
        },
        true
      );

      if(saved){
        await setDate(targetDate);
      }
    }
  });
}

/* DISMISS MISSED WORKOUT */

async function dismissMissedWorkout(date){

  const plan=getMissedWorkouts()
    .find(item=>item.date===date);

  if(!plan||busy) return;

  const approved=window.confirm(
    dateLabel(date)+
    " 운동을 보충하지 않고 "+
    "건너뛸까요?\n"+
    "실제 수행 기록은 추가되지 않습니다."
  );

  if(!approved) return;

  return saveScheduleAction(
    "dismissMissedWorkout",
    {
      sourceDate:date,
      preserveRecords:true
    }
  );
}

/* PLAN UPDATE HISTORY */

function getPlanHistory(
  state=currentState||{}
){
  return values(
    state.planHistory??
    state.planVersions??
    state.updateHistory??
    {}
  ).filter(Boolean)
    .sort((a,b)=>
      String(
        b.createdAt||
        b.updatedAt||
        b.date||""
      ).localeCompare(
        String(
          a.createdAt||
          a.updatedAt||
          a.date||""
        )
      )
    );
}

function formatTimestamp(value){
  if(!value) return "시간 미기록";

  const date=new Date(value);

  if(Number.isNaN(date.getTime())){
    return String(value);
  }

  return date.toLocaleString(
    "ko-KR",
    {
      timeZone:"Asia/Tokyo",
      year:"numeric",
      month:"2-digit",
      day:"2-digit",
      hour:"2-digit",
      minute:"2-digit"
    }
  );
}

function getUpdateReason(item){

  const reason=
    item.reason||
    item.description||
    item.trigger||
    "플랜 변경";

  const labels={
    manual:"수동 플랜 최신화",
    automatic:"자동 플랜 최신화",
    event:"개인 일정 변경",
    recovery:"회복 상태 반영",
    weekly:"주간 운동 분석",
    plateau:"체중 변화 추세 반영",
    profile:"개인 설정 변경",
    reschedule:"놓친 운동 재배치"
  };

  return labels[reason]||
    String(reason);
}

/* PLAN HISTORY SCREEN */

function renderPlanHistory(){
  const history=getPlanHistory();

  const latest=history[0];

  return sectionToggle(
    "plan-history",
    "플랜 변경 이력",

    latest
      ?formatTimestamp(
        latest.createdAt||
        latest.updatedAt||
        latest.date
      )
      :"아직 변경 이력이 없습니다.",

    history.length?

      history.slice(0,10)
        .map(item=>`

          <div style="border-bottom:
            1px solid #353d35;
            padding:13px 0">

            <div style="display:flex;
              align-items:center;
              justify-content:space-between;
              gap:8px">

              <strong style="font-size:13px">

                ${esc(getUpdateReason(item))}

              </strong>

              <small style="color:#b7f536">

                ${esc(item.version
                  ?"V"+item.version:"")}

              </small>

            </div>

            <div style="font-size:11px;
              color:#9ca69c;
              margin-top:6px">

              ${esc(formatTimestamp(
                item.createdAt||
                item.updatedAt||
                item.date
              ))}

            </div>

            ${item.summary?`

              <p style="color:#aab2aa;
                font-size:12px;
                line-height:1.7">

                ${esc(item.summary)}

              </p>

            `:""}

            ${Array.isArray(item.changes)?`

              <div style="font-size:11px;
                color:#aab2aa;
                line-height:1.8">

                ${item.changes.slice(0,8)
                  .map(change=>`

                    <div>

                      · ${esc(
                        typeof change==="string"
                          ?change:
                            change.description||
                            change.reason||
                            change.date||
                            "일정 변경"
                      )}

                    </div>

                  `).join("")}

              </div>

            `:""}

            ${item.id&&(
              item.restorable===true||
              item.previousPlan||
              item.snapshot
            )?`

              <div style="margin-top:12px">

                ${secondaryButton(
                  "이전 플랜 복원",
                  "restore-plan",
                  `data-id="${esc(item.id)}"`
                )}

              </div>

            `:""}

          </div>

        `).join(""):

      emptyState(
        "저장된 플랜 변경 이력이 없습니다."
      ),

    "history"
  );
}

/* SMART AUTO PLAN CONTROL */

function getAutoPlanSettings(){
  const profile=getProfile();

  return profile.smartAutoPlan??
    profile.autoPlan??
    currentState?.settings?.smartAutoPlan??
    {};
}

function getAutoPlanEnabled(){
  const settings=getAutoPlanSettings();

  if(typeof settings==="boolean"){
    return settings;
  }

  return settings.enabled!==false;
}

function renderAutoPlanControl(){
  const enabled=getAutoPlanEnabled();

  const history=getPlanHistory();

  const latest=history[0];

  return `
  <section class="card"
    style="margin-bottom:15px;
    border:1px solid #526d29">

    <div style="display:flex;
      align-items:center;
      gap:10px;margin-bottom:16px">

      <span style="color:#b7f536">

        ${icon("refresh",25)}

      </span>

      <div style="flex:1">

        <strong style="color:#b7f536;
          font-size:13px;
          letter-spacing:1px">

          SMART AUTO PLAN

        </strong>

        <div style="font-size:11px;
          color:#9ca69c;margin-top:5px">

          개인 맞춤 일정 최적화

        </div>

      </div>

      <span style="font-size:12px;
        font-weight:700;
        color:${enabled
          ?"#b7f536":"#9ca69c"}">

        ${enabled?"AUTO ON":"AUTO OFF"}

      </span>

    </div>

    <div style="background:#151815;
      border-radius:10px;padding:14px;
      margin-bottom:14px">

      <small style="color:#9ca69c">

        마지막 플랜 변경

      </small>

      <div style="font-size:13px;
        font-weight:700;
        margin-top:8px">

        ${latest
          ?esc(formatTimestamp(
            latest.createdAt||
            latest.updatedAt||
            latest.date
          ))
          :"변경 이력 없음"}

      </div>

    </div>

    ${[
      "개인 일정 및 운동 가능 시간",
      "실제 운동 수행 기록",
      "중량 및 반복 횟수 변화",
      "체중 변화 추세",
      "수면 및 회복 상태",
      "냉장고 재고와 장보기 일정"
    ].map(label=>`

      <div style="display:flex;
        align-items:center;gap:8px;
        font-size:12px;
        color:#aab2aa;
        margin-bottom:10px">

        <span style="color:#b7f536">

          ${icon("check",15)}

        </span>

        ${esc(label)}

      </div>

    `).join("")}

    <div style="margin-top:17px">

      ${primaryButton(
        "전체 플랜 최신화",
        "refresh-plan"
      )}

    </div>

    <div style="margin-top:9px">

      ${secondaryButton(
        "자동 플랜 개인 설정",
        "auto-plan-settings"
      )}

    </div>

    <small style="display:block;
      color:#9ca69c;
      font-size:11px;line-height:1.8;
      margin-top:14px">

      완료된 기록과 과거 일정은
      변경하지 않습니다.

      자동 분석은 앱을 열거나
      기록을 변경할 때 실행되는
      규칙 기반 시스템입니다.

      앱을 종료한 상태에서의
      백그라운드 실행은 보장하지 않습니다.

    </small>

  </section>`;
}

/* REFRESH CONFIRMATION */

function openRefreshPlanEditor(){

  const profile=getProfile();

  const eventCount=getEvents().filter(
    event=>getEventEnd(event)>=today()
  ).length;

  openModal(`

    ${modalHeader("전체 플랜 최신화")}

    <div style="background:#303b24;
      border:1px solid #526d29;
      border-radius:11px;
      padding:15px;margin-bottom:16px">

      <strong style="color:#b7f536">

        SMART AUTO PLAN

      </strong>

      <p style="font-size:12px;
        line-height:1.8;
        color:#dce2dc;
        margin-bottom:0">

        최신 개인 설정과 실제 기록을
        기준으로 앞으로의 운동,
        식단 및 장보기 일정을
        다시 검토합니다.

      </p>

    </div>

    <div style="font-size:12px;
      color:#aab2aa;
      margin-bottom:14px">

      반영 가능한 개인 일정:
      ${eventCount}건

    </div>

    <form id="schedule-refresh-form">

      ${[
        [
          "workout",
          "운동 루틴 및 회복 일정"
        ],
        [
          "cardio",
          "아침·저녁 유산소 운동"
        ],
        [
          "diet",
          "개인 맞춤 식단"
        ],
        [
          "shopping",
          "냉장고 재고 및 장보기"
        ]
      ].map(([key,label])=>`

        <label style="display:flex;
          align-items:center;gap:10px;
          padding:13px;
          background:#151815;
          border-radius:9px;
          margin-bottom:8px;
          font-size:13px">

          <input type="checkbox"
            name="targets"
            value="${key}" checked>

          ${label}

        </label>

      `).join("")}

      ${formField(
        "변경 적용 시작일",
        `<input type="date"
          name="startDate"
          min="${today()}"
          max="${END_DATE}"
          value="${today()}"
          required
          style="width:100%">`
      )}

      <div style="background:#151815;
        border-radius:10px;
        padding:13px;
        font-size:12px;
        color:#aab2aa;
        line-height:1.8;
        margin-bottom:15px">

        적용 종료일

        <br>

        <strong style="color:#b7f536">

          ${esc(END_DATE)}

        </strong>

      </div>

      <label style="display:flex;
        align-items:center;gap:9px;
        font-size:12px;
        margin-bottom:14px">

        <input type="checkbox"
          name="moveFreeMeals">

        필요시 자유 식사 일정 이동 허용

      </label>

      <div style="font-size:11px;
        line-height:1.8;color:#9ca69c;
        margin-bottom:15px">

        · 과거 및 실제 완료 기록 보호<br>
        · 수동으로 지정한 일정 보호<br>
        · 이전 플랜 변경 이력 저장<br>
        · 과도한 운동량 증가 방지<br>
        · 자유 식사에 대한 보상 단식 금지<br>
        · 큰 강도 및 식단 변경은 추가 검토

      </div>

      <button type="submit"
        style="width:100%;
        border:0;border-radius:10px;
        background:#b7f536;
        color:#101210;padding:15px;
        font-weight:700">

        전체 플랜 최신화 실행

      </button>

    </form>

  `,event=>{

    if(event.target.closest(
      "[data-schedule-modal=close]"
    )){
      closeModal();
    }

  },async event=>{

    if(event.target.id!==
      "schedule-refresh-form"){
      return;
    }

    event.preventDefault();

    if(busy) return;

    const form=new FormData(
      event.target
    );

    const startDate=
      form.get("startDate");

    const targets=form.getAll(
      "targets"
    ).filter(value=>
      [
        "workout",
        "cardio",
        "diet",
        "shopping"
      ].includes(value)
    );

    if(!validDate(startDate)||
       startDate<today()||
       startDate>END_DATE){

      notify("적용 시작일을 확인해주세요.");
      return;
    }

    if(!targets.length){

      notify(
        "최신화할 항목을 선택해주세요."
      );

      return;
    }

    const approved=window.confirm(
      "선택한 항목의 앞으로의 "+
      "일정을 최신화할까요?"
    );

    if(!approved) return;

    await saveScheduleAction(
      "refreshPlan",
      {
        startDate,
        endDate:END_DATE,
        targets,

        reason:"manual",

        moveFreeMeals:
          form.has("moveFreeMeals"),

        preservePast:true,
        preserveRecords:true,
        preserveManual:true,

        saveHistory:true,

        requireApprovalForMajorChanges:true
      },
      true
    );
  });
}

/* RESTORE PREVIOUS PLAN */

async function restorePlan(id){

  const history=getPlanHistory();

  const item=history.find(
    entry=>entry.id===id
  );

  if(!item||busy) return;

  const approved=window.confirm(
    "선택한 이전 플랜을 복원할까요?\n"+
    "과거 및 실제 운동·식사 기록은 "+
    "유지됩니다."
  );

  if(!approved) return;

  return saveScheduleAction(
    "restorePlan",
    {
      historyId:id,
      startDate:today(),
      preservePast:true,
      preserveRecords:true,
      saveHistory:true
    }
  );
}

/* MONTH PLAN GENERATION */

async function ensureMonthPlans(){

  const bounds=getMonthBounds();

  const start=bounds.start<today()
    ?today():bounds.start;

  if(start>bounds.end){

    notify(
      "과거 일정은 새로 생성하지 않습니다."
    );

    return false;
  }

  return saveScheduleAction(
    "ensurePlans",
    {
      startDate:start,
      endDate:bounds.end,
      preserveExisting:true,
      preserveRecords:true
    }
  );
}

/* DATE NAVIGATION */

async function setDate(date){
  if(busy) return;

  selectedDate=clampDate(date);

  selectedMonth=selectedDate.slice(0,7);

  return render();
}

async function setMonth(month){
  if(busy) return;

  const valid=/^\d{4}-(0[1-9]|1[0-2])$/
    .test(month);

  if(!valid) return;

  if(month<START_DATE.slice(0,7)||
     month>END_DATE.slice(0,7)){
    return;
  }

  selectedMonth=month;

  if(selectedDate.slice(0,7)!==month){

    selectedDate=clampDate(
      month+"-01"
    );
  }

  return render();
}

/* MAIN SCREEN RENDER */

function paint(){
  const root=getRoot();

  if(!root||!currentState){
    return;
  }

  root.innerHTML=`

    <div class="schedule-page-content"
      style="width:100%;min-width:0">

      ${renderHeader()}

      ${renderCalendar()}

      ${renderMonthSummary()}

      <div style="margin:24px 0 14px">

        ${sectionTitle(
          "날짜별 상세 일정",
          "DAILY SCHEDULE"
        )}

      </div>

      ${renderSelectedDay()}

      <div style="margin:24px 0 14px">

        ${sectionTitle(
          "스마트 일정 관리",
          "SMART SCHEDULE MANAGEMENT"
        )}

      </div>

      ${renderTrainingPhase()}

      ${renderMissedWorkouts()}

      ${renderAutoPlanControl()}

      ${renderPlanHistory()}

      <div style="text-align:center;
        font-size:11px;
        color:#9ca69c;
        line-height:1.8;
        margin:20px 0 25px">

        개인 일정과 실제 운동 기록은
        동일한 데이터베이스에서 관리됩니다.

        <br>

        운동 및 식단 추천은
        개인 관리를 위한 참고 계획입니다.

      </div>

    </div>`;

  root.onclick=handleClick;
}

/* BUTTON ACTION ROUTER */

async function handleClick(event){

  const element=event.target.closest(
    "[data-schedule-action]"
  );

  if(!element||
     element.disabled||
     busy){

    return;
  }

  const action=
    element.dataset.scheduleAction;

  try{

    switch(action){

      case "today":

        return setDate(today());

      case "select-date":

        return setDate(
          element.dataset.date
        );

      case "previous-day":

        return setDate(
          addDays(selectedDate,-1)
        );

      case "next-day":

        return setDate(
          addDays(selectedDate,1)
        );

      case "previous-month":

        return setMonth(
          shiftMonth(selectedMonth,-1)
        );

      case "next-month":

        return setMonth(
          shiftMonth(selectedMonth,1)
        );

      case "ensure-month-plans":

        return ensureMonthPlans();

      case "expand-section":{

        const key=
          element.dataset.section;

        if(expandedSections.has(key)){

          expandedSections.delete(key);

        }else{

          expandedSections.add(key);
        }

        return paint();
      }

      case "change-routine":

        return openRoutineEditor();

      case "edit-free-meal":

        return openFreeMealEditor();

      case "toggle-shopping":

        return toggleShopping();

      case "add-event":

        return openEventEditor();

      case "edit-event":

        return openEventEditor(
          element.dataset.id
        );

      case "delete-event":

        return deleteEvent(
          element.dataset.id
        );

      case "exercise-detail":

        return navigate(
          "exercise-detail",
          {
            date:selectedDate,

            exerciseId:
              element.dataset.exercise
          }
        );

      case "meal-detail":

        return navigate(
          "diet",
          {
            date:selectedDate,

            tab:"daily",

            mealType:
              element.dataset.meal
          }
        );

      case "open-shopping":

        return navigate(
          "diet",
          {
            date:selectedDate,
            tab:"shopping"
          }
        );

      case "open-home":

        return navigate(
          "home",
          {
            date:selectedDate
          }
        );

      case "reschedule-workout":

        return openRescheduleEditor(
          element.dataset.source
        );

      case "dismiss-missed":

        return dismissMissedWorkout(
          element.dataset.source
        );

      case "refresh-plan":

        return openRefreshPlanEditor();

      case "restore-plan":

        return restorePlan(
          element.dataset.id
        );

      case "auto-plan-settings":

        return navigate(
          "profile",
          {
            tab:"smart"
          }
        );
    }

  }catch(error){

    notify(
      error.message||
      "일정 화면 처리 오류"
    );
  }
}

/* DAILY PLAN RESOLUTION */

async function resolvePlan(date,state){

  const schedule=getSchedule(state);

  if(schedule[date]){
    return clone(schedule[date]);
  }

  if(date<today()){
    return null;
  }

  if(adapter?.ensurePlan){

    return await adapter.ensurePlan(
      date
    );
  }

  return await SMART_PLAN.getDailyPlan(
    date
  );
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

  selectedMonth=
    selectedDate.slice(0,7);

  try{

    let state=await loadState();

    if(token!==renderToken){
      return;
    }

    currentState=state;

    let plan=getDayPlan(
      selectedDate,state
    );

    if(!plan&&selectedDate>=today()){

      plan=await resolvePlan(
        selectedDate,state
      );

      state=await loadState();

      if(token!==renderToken){
        return;
      }

      currentState=state;
    }

    currentPlan=getDayPlan(
      selectedDate,state
    )||plan;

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

          ${icon("warning",32)}

        </span>

        <h3 style="font-size:17px">

          일정 데이터 연결 확인

        </h3>

        <p style="font-size:13px;
          line-height:1.7;
          color:#aab2aa">

          ${esc(
            error.message||
            "일정 정보를 불러올 수 없습니다."
          )}

        </p>

        <button type="button"
          id="schedule-retry"
          class="btn btn-primary">

          다시 시도

        </button>

      </div>`;

    document.getElementById(
      "schedule-retry"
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

/* PUBLIC STATE ACCESS */

function getSelectedDate(){

  return selectedDate||
    clampDate(today());
}

function getSelectedMonth(){

  return selectedMonth||
    getSelectedDate().slice(0,7);
}

function getCurrentPlan(){

  return clone(currentPlan);
}

function getCurrentMonthSummary(){

  return getMonthSummary(
    getSelectedMonth(),
    currentState||{}
  );
}

/* EXTERNAL REFRESH */

async function refresh(options={}){

  return render(options);
}

/* PAGE CLEANUP */

function destroy(){

  renderToken++;

  closeModal();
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

  if(errors.length){

    return {
      version:VERSION,
      valid:false,
      errors
    };
  }

  if(shiftMonth(
    "2026-12",1
  )!=="2027-01"){

    errors.push(
      "월간 달력 이동 오류"
    );
  }

  if(clampDate(
    "2028-01-01"
  )!==END_DATE){

    errors.push(
      "일정 종료일 범위 오류"
    );
  }

  if(!validTime("09:30")||
     validTime("25:00")){

    errors.push(
      "개인 일정 시간 검증 오류"
    );
  }

  const sample={
    date:"2026-12-01",

    routine:"A",

    strength:{
      exercises:[
        {
          exerciseId:"test",

          sets:[
            {
              plannedWeight:30,
              plannedReps:12,

              actualWeight:null,
              actualReps:null,

              completed:false
            }
          ]
        }
      ]
    }
  };

  if(hasActualStrength(sample)){

    errors.push(
      "추천 중량과 실제 기록 구분 오류"
    );
  }

  sample.strength.exercises[0]
    .sets[0].completed=true;

  if(!hasActualStrength(sample)){

    errors.push(
      "완료 운동 기록 판정 오류"
    );
  }

  if(!hasFreeMeal({
    meals:{
      dinner:{
        freeMeal:true
      }
    }
  })){

    errors.push(
      "자유 식사 판정 오류"
    );
  }

  const bounds=getMonthBounds(
    "2027-02"
  );

  if(bounds.end!=="2027-02-28"){

    errors.push(
      "월간 달력 날짜 계산 오류"
    );
  }

  return {
    version:VERSION,
    valid:errors.length===0,
    errors
  };
}

/* PUBLIC API */

return Object.freeze({

  VERSION,

  COLORS,

  ROUTINES,

  ROUTINE_LABELS,

  EVENT_TYPES,

  MEAL_TYPES,

  configure,

  init,

  render,

  refresh,

  destroy,

  setDate,

  setMonth,

  getSelectedDate,

  getSelectedMonth,

  getCurrentPlan,

  getCurrentMonthSummary,

  getSchedule,

  getDayPlan,

  getEvents,

  getEventsForDate,

  getRoutine,

  getMonthBounds,

  getMonthDates,

  getMonthSummary,

  getTrainingPhase,

  hasFreeMeal,

  hasShopping,

  hasActualStrength,

  hasActualCardio,

  hasActualMeal,

  hasActualRecords,

  isStrengthCompleted,

  getMissedWorkouts,

  getRescheduleCandidates,

  getPlanHistory,

  getAutoPlanSettings,

  getAutoPlanEnabled,

  openEventEditor,

  openRoutineEditor,

  openFreeMealEditor,

  openRefreshPlanEditor,

  openRescheduleEditor,

  validate

});

})();

window.SchedulePage=window.SCHEDULE;

window.SCHEDULE_PAGE=window.SCHEDULE;

/* END PART 3/3 */
/* END OF SCHEDULE.JS */
