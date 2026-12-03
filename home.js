/* BODY PROJECT V1.0 - HOME V7 */
"use strict";

window.HOME = (() => {

const VERSION = 7;
const START_DATE = "2026-12-01";
const END_DATE = "2027-12-31";

const ROUTINE_COLORS = {
  A:"#b7f536",
  B:"#60a5fa",
  C:"#a78bfa",
  R:"#8b928b"
};

const ROUTINE_NAMES = {
  A:"PUSH",B:"PULL",C:"LEGS",R:"REST"
};

const WEEKDAYS = ["일","월","화","수","목","금","토"];

const MEAL_NAMES = {
  breakfast:"아침 식사",
  lunch:"점심 식사",
  dinner:"저녁 식사",
  snack:"간식"
};

let selectedDate = null;
let currentState = null;
let currentPlan = null;
let expandedStrength = true;
let calendarMonth = null;
let adapter = null;
let renderToken = 0;
let busy = false;

function clone(value){
  return value===undefined
    ?undefined:JSON.parse(JSON.stringify(value));
}

function esc(value){
  return String(value??"").replace(
    /[&<>"']/g,
    c=>({"&":"&amp;","<":"&lt;",">":"&gt;",
      '"':"&quot;","'":"&#39;"}[c])
  );
}

function num(value){
  if(value===null||value===undefined||
     value===""||typeof value==="boolean")
    return null;
  const n=Number(value);
  return Number.isFinite(n)?n:null;
}

function format(value,digits=1){
  const n=num(value);
  return n===null?"—":
    n.toLocaleString("ko-KR",{
      maximumFractionDigits:digits
    });
}

function today(){
  return SMART_COACH.today();
}

function addDays(date,days){
  return SMART_COACH.addDays(date,days);
}

function daysBetween(a,b){
  return SMART_COACH.daysBetween(a,b);
}

function validDate(date){
  return SMART_COACH.validDate(date);
}

function clampDate(date){
  if(!validDate(date)) return today();
  return date<START_DATE?START_DATE:
    date>END_DATE?END_DATE:date;
}

function weekday(date){
  return new Date(date+"T00:00:00Z").getUTCDay();
}

function dateLabel(date){
  const [y,m,d]=date.split("-");
  return `${y}.${m}.${d} (${WEEKDAYS[weekday(date)]})`;
}

function values(data){
  return Array.isArray(data)
    ?data:Object.values(data||{});
}

function dateMap(data){
  return SMART_PLAN.dateMap(data);
}

function getContainer(){
  return document.getElementById("page-home");
}

function getSchedule(state){
  return dateMap(state.schedule??state.plans??{});
}

function getWeightRecords(state){
  return SMART_COACH.normalizeWeightRecords(
    state.weights??state.weightRecords??{}
  );
}

function getWeight(date,state=currentState){
  if(!state) return null;
  return getWeightRecords(state)
    .find(item=>item.date===date)?.weight??null;
}

function getProfile(state=currentState){
  return state?.profile||{};
}

function getRoutine(plan){
  return ["A","B","C","R"].includes(plan?.routine)
    ?plan.routine:null;
}

function getName(item){
  if(typeof item?.name==="string") return item.name;
  return item?.name?.ko||item?.nameKo||
    item?.exerciseId||"";
}

function icon(name,size=22){
  const paths={
    left:'<path d="m15 18-6-6 6-6"/>',
    right:'<path d="m9 18 6-6-6-6"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    up:'<path d="m6 15 6-6 6 6"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    scale:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 10a5 5 0 0 1 10 0M12 8l2-2"/>',
    dumbbell:'<path d="m6 6 12 12M4 9l5-5M2 7l5-5M15 20l5-5M17 22l5-5"/>',
    activity:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
    food:'<path d="M4 3v6a4 4 0 0 0 8 0V3M8 3v18M20 3c-3 3-4 6-4 10h4M20 3v18"/>',
    chart:'<path d="M3 3v18h18M7 15l5-5 4 3 5-7"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
    moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',
    cart:'<path d="M2 3h3l3 12h11l3-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>'
  };
  return `<svg width="${size}" height="${size}"
    viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round"
    aria-hidden="true">${paths[name]||""}</svg>`;
}

function notify(message){
  if(adapter?.toast){
    adapter.toast(message);
    return;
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

/* APPLICATION ADAPTER */

function configure(options={}){
  adapter={...adapter,...options};
}

async function loadState(){
  if(adapter?.getState)
    return await adapter.getState();

  if(window.DB&&typeof DB.getState==="function")
    return await DB.getState();

  throw new Error("데이터베이스 연결 필요");
}

async function dispatch(action,payload={}){
  if(!adapter?.dispatch){
    throw new Error("앱 저장 기능 연결 필요");
  }

  return await adapter.dispatch(action,{
    date:selectedDate,...payload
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

/* HOME STATE */

async function resolvePlan(date,state){
  const schedule=getSchedule(state);
  if(schedule[date]) return clone(schedule[date]);

  if(date<today()) return null;

  if(adapter?.ensurePlan)
    return await adapter.ensurePlan(date);

  return await SMART_PLAN.getDailyPlan(date);
}

async function setDate(date){
  if(busy) return;
  selectedDate=clampDate(date);
  await render();
}

function getSelectedDate(){
  return selectedDate||clampDate(today());
}

function getPlan(){
  return clone(currentPlan);
}

/* DATE NAVIGATION */

function renderDateHeader(date){
  return `
  <section class="home-date-section"
    style="margin-bottom:14px">
    <div style="display:flex;align-items:center;
      justify-content:space-between;gap:8px">
      <button type="button" class="icon-button"
        data-home-action="prev-day"
        aria-label="이전 날짜"
        ${date<=START_DATE?"disabled":""}>
        ${icon("left")}
      </button>

      <button type="button"
        data-home-action="calendar"
        style="display:flex;align-items:center;
        justify-content:center;gap:8px;
        background:transparent;border:0;
        color:inherit;font-size:17px;font-weight:700">
        ${esc(dateLabel(date))}
        ${icon("calendar",18)}
      </button>

      <button type="button" class="icon-button"
        data-home-action="next-day"
        aria-label="다음 날짜"
        ${date>=END_DATE?"disabled":""}>
        ${icon("right")}
      </button>
    </div>

    ${date!==today()?`
      <button type="button"
        data-home-action="today"
        style="display:block;margin:8px auto 0;
        color:#b7f536;background:transparent;
        border:0;font-size:12px">
        오늘로 이동
      </button>`:""}
  </section>`;
}

/* WEIGHT CHART */

function buildWeightChart(records,month){
  const bounds=SMART_PLAN.monthBounds(month);

  const data=records.filter(
    item=>item.date>=bounds.start&&
      item.date<=bounds.end&&
      item.date<=today()
  );

  if(!data.length){
    return `
    <div style="height:165px;display:flex;
      flex-direction:column;align-items:center;
      justify-content:center;color:#969e96;gap:10px">
      ${icon("chart",34)}
      <span>이번 달 체중 기록이 없습니다.</span>
      <small>체중을 입력하면 그래프가 표시됩니다.</small>
    </div>`;
  }

  const width=340;
  const height=170;
  const left=36,right=12,top=14,bottom=26;
  const plotW=width-left-right;
  const plotH=height-top-bottom;

  const days=Number(bounds.end.slice(-2));

  const weights=data.map(i=>i.weight);

  let min=Math.floor(Math.min(...weights)-0.5);
  let max=Math.ceil(Math.max(...weights)+0.5);

  if(max-min<2){min-=1;max+=1;}

  const x=day=>left+(day-1)/(days-1)*plotW;
  const y=weight=>top+(max-weight)/(max-min)*plotH;

  const points=data.map(item=>({
    x:x(Number(item.date.slice(-2))),
    y:y(item.weight),
    date:item.date,
    weight:item.weight
  }));

  const line=points.map(
    (p,i)=>`${i?"L":"M"} ${p.x} ${p.y}`
  ).join(" ");

  const area=points.length>1
    ?`${line} L ${points.at(-1).x} ${top+plotH}
       L ${points[0].x} ${top+plotH} Z`
    :"";

  let grid="";

  for(let i=0;i<=4;i++){
    const value=max-(max-min)*i/4;
    const gy=top+plotH*i/4;
    grid+=`
      <line x1="${left}" y1="${gy}"
        x2="${width-right}" y2="${gy}"
        stroke="#353d35" stroke-dasharray="3 4"/>
      <text x="${left-6}" y="${gy+3}"
        text-anchor="end" fill="#9ca69c"
        font-size="10">${format(value)}</text>`;
  }

  let labels="";

  for(const day of [1,7,14,21,days]){
    labels+=`<text x="${x(day)}" y="${height-5}"
      text-anchor="middle" fill="#9ca69c"
      font-size="10">${day}일</text>`;
  }

  return `
  <svg viewBox="0 0 ${width} ${height}"
    width="100%" role="img"
    aria-label="${esc(month)} 실제 체중 변화 그래프">
    <defs>
      <linearGradient id="home-weight-fill"
        x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#b7f536"
          stop-opacity=".23"/>
        <stop offset="100%" stop-color="#b7f536"
          stop-opacity="0"/>
      </linearGradient>
    </defs>
    ${grid}
    ${area?`<path d="${area}"
      fill="url(#home-weight-fill)"/>`:""}
    ${points.length>1?`
      <path d="${line}" fill="none"
        stroke="#b7f536" stroke-width="2.5"
        stroke-linejoin="round"/>`:""}
    ${points.map(p=>`
      <circle cx="${p.x}" cy="${p.y}"
        r="${p.date===selectedDate?5:3}"
        fill="#b7f536">
        <title>${p.date}: ${p.weight}kg</title>
      </circle>`).join("")}
    ${labels}
  </svg>`;
}

/* WEIGHT CARD */

function renderWeightCard(date,state){
  const weight=getWeight(date,state);

  const all=getWeightRecords(state);

  const previous=all.filter(
    item=>item.date<date
  ).at(-1);

  const difference=weight!==null&&previous
    ?Math.round((weight-previous.weight)*100)/100
    :null;

  const change=difference===null
    ?"이전 기록 없음"
    :`${difference>0?"+":""}${format(difference,2)} kg`;

  const month=date.slice(0,7);

  return `
  <section class="card home-weight-card"
    style="margin-bottom:14px">
    <div class="section-header"
      style="display:flex;align-items:center;
      justify-content:space-between">
      <strong>${icon("scale",18)} 오늘의 체중</strong>
      <small style="color:#9ca69c">
        ${date===today()?"TODAY":esc(date)}
      </small>
    </div>

    <div style="display:flex;align-items:baseline;
      gap:8px;margin:14px 0 6px">
      <span style="font-size:42px;font-weight:800;
        letter-spacing:-2px">
        ${format(weight,2)}
      </span>
      <span style="color:#9ca69c;font-size:18px">kg</span>
    </div>

    <div style="font-size:12px;color:
      ${difference!==null&&difference<0
        ?"#b7f536":"#9ca69c"}">
      ${esc(change)}
      ${difference!==null?" · 이전 측정 대비":""}
    </div>

    <form id="home-weight-form"
      style="display:flex;gap:8px;margin:16px 0">
      <input id="home-weight-input"
        type="number" inputmode="decimal"
        min="25" max="350" step="0.01"
        placeholder="체중 입력 (kg)"
        value="${weight??""}"
        ${date>today()?"disabled":""}
        required
        style="min-width:0;flex:1">

      <button type="submit" class="btn btn-primary"
        ${date>today()?"disabled":""}
        style="background:#b7f536;color:#101210;
        border:0;font-weight:700;border-radius:10px;
        padding:12px 20px">
        저장
      </button>
    </form>

    <div style="display:flex;justify-content:space-between;
      align-items:center;margin-top:18px">
      <strong style="font-size:14px">
        월간 체중 변화
      </strong>
      <small style="color:#9ca69c">
        ${esc(month.replace("-","."))}
      </small>
    </div>

    ${buildWeightChart(all,month)}
    <small style="color:#9ca69c;font-size:11px">
      실제 입력 기록만 표시
    </small>
  </section>`;
}

/* WEEKLY ROUTINE */

function renderWeeklyRoutine(date,state){
  const schedule=getSchedule(state);

  const monday=addDays(
    date,-((weekday(date)+6)%7)
  );

  const days=Array.from(
    {length:7},(_,i)=>addDays(monday,i)
  );

  return `
  <section class="card home-week-card"
    style="margin-bottom:14px">
    <div style="display:flex;align-items:center;
      justify-content:space-between;margin-bottom:14px">
      <strong>이번 주 운동 일정</strong>
      <button type="button" data-home-action="schedule"
        style="border:0;background:transparent;
        color:#b7f536;font-size:12px">전체 일정 ›</button>
    </div>

    <div style="display:grid;
      grid-template-columns:repeat(7,minmax(0,1fr));
      gap:5px">
      ${days.map(day=>{
        const p=schedule[day]||
          (currentPlan?.date===day?currentPlan:null);

        const r=getRoutine(p);
        const active=day===date;
        const color=ROUTINE_COLORS[r]||"#424842";

        return `
        <button type="button"
          data-home-action="select-day"
          data-date="${day}"
          ${day<START_DATE||day>END_DATE
            ?"disabled":""}
          style="min-width:0;padding:8px 0;
          border:1px solid ${active?"#b7f536":"#353d35"};
          border-radius:10px;
          background:${active?"#303b24":"#202420"};
          color:#f5f7f5">
          <div style="font-size:11px;color:#aab2aa">
            ${WEEKDAYS[weekday(day)]}
          </div>
          <div style="font-size:13px;margin:4px 0">
            ${Number(day.slice(-2))}
          </div>
          <div style="font-size:17px;font-weight:800;
            color:${color}">${r||"—"}</div>
          <div style="font-size:9px;color:#aab2aa;
            margin-top:3px">
            ${r?ROUTINE_NAMES[r]:"미정"}
          </div>
          ${SMART_PLAN.hasCompletedStrength(p)?`
            <div style="color:#b7f536;font-size:10px">✓</div>
          `:""}
        </button>`;
      }).join("")}
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:12px;
      margin-top:12px;font-size:10px;color:#aab2aa">
      ${Object.entries(ROUTINE_NAMES).map(([key,name])=>`
        <span><b style="color:${ROUTINE_COLORS[key]}">
          ${key}</b> ${name}</span>`).join("")}
    </div>
  </section>`;
}

/* COMPLETION BUTTON */

function checkButton(action,completed,extra="",disabled=false){
  return `<button type="button"
    data-home-action="${action}" ${extra}
    ${disabled?"disabled":""}
    aria-pressed="${completed?"true":"false"}"
    aria-label="${completed?"완료 취소":"완료 기록"}"
    style="display:flex;align-items:center;
    justify-content:center;flex-shrink:0;
    width:30px;height:30px;border-radius:9px;
    border:1px solid ${completed?"#b7f536":"#596359"};
    background:${completed?"#b7f536":"transparent"};
    color:${completed?"#101210":"#9ca69c"}">
    ${completed?icon("check",20):""}
  </button>`;
}

/* TIMELINE WRAPPER */

function timelineCard(time,iconName,title,subtitle,body="",control=""){
  return `
  <div class="home-timeline-row"
    style="display:grid;grid-template-columns:48px minmax(0,1fr);
    gap:8px;margin-bottom:12px">

    <div style="padding-top:14px;color:#aab2aa;
      font-size:12px;font-weight:600">
      ${esc(time||"—")}
    </div>

    <div class="home-timeline-card"
      style="border:1px solid #343c34;
      border-radius:13px;background:#202420;
      padding:13px">

      <div style="display:flex;align-items:center;gap:10px">
        <div style="color:#b7f536;flex-shrink:0">
          ${icon(iconName,22)}
        </div>

        <div style="min-width:0;flex:1">
          <div style="font-size:14px;font-weight:700">
            ${esc(title)}
          </div>
          ${subtitle?`
            <div style="font-size:11px;color:#aab2aa;
              margin-top:4px">${esc(subtitle)}</div>`:""}
        </div>

        ${control}
      </div>
      ${body}
    </div>
  </div>`;
}

/* CARDIO */

function renderCardio(item){
  const period=item.period||"am";
  const completed=item.completed===true;

  const type=item.type==="bike"
    ?"실내 자전거":"트레드밀";

  const actualMinutes=num(item.actualMinutes);

  const actualSpeed=num(item.actualSpeed);

  const actualIncline=num(item.actualIncline);

  const body=`
  <div style="display:grid;
    grid-template-columns:repeat(3,minmax(0,1fr));
    gap:6px;margin-top:12px">
    ${[
      ["운동 시간",item.plannedMinutes,"분"],
      ["경사",item.plannedIncline,"%"],
      ["속도",item.plannedSpeed,"km/h"]
    ].map(([label,value,unit])=>`
      <div style="background:#151815;
        border-radius:8px;padding:10px 5px;
        text-align:center">
        <div style="font-size:10px;color:#9ca69c">
          ${label}
        </div>
        <div style="color:#b7f536;font-size:17px;
          font-weight:700;margin-top:4px">
          ${format(value)}
          <small style="font-size:9px">${value==null?"":unit}</small>
        </div>
      </div>
    `).join("")}
  </div>

  <div style="font-size:11px;color:#9ca69c;margin-top:9px">
    계획 수치
    ${item.optional?" · 컨디션에 따라 선택":""}
  </div>

  ${completed?`
    <div style="font-size:11px;color:#b7f536;
      margin-top:9px">
      완료 · 실제 시간 ${actualMinutes===null
        ?"미입력":format(actualMinutes)+"분"}
      ${actualSpeed!==null?" · "+format(actualSpeed)+"km/h":""}
      ${actualIncline!==null?" · 경사 "+format(actualIncline)+"%":""}
    </div>`:""}

  ${selectedDate<=today()?`
    <button type="button"
      data-home-action="cardio-detail"
      data-period="${period}"
      style="background:transparent;border:0;
      color:#aab2aa;font-size:12px;
      padding:10px 0 0">
      실제 운동 기록 ${completed?"수정":"입력"} ›
    </button>`:""}`;

  return timelineCard(
    item.time,
    period==="am"?"sun":"moon",
    period==="am"?"아침 유산소":"저녁 유산소",
    type,body,
    checkButton(
      "toggle-cardio",completed,
      `data-period="${period}"`,
      selectedDate>today()
    )
  );
}

/* STRENGTH */

function renderStrength(strength){
  const exercises=strength.exercises||[];

  const completed=SMART_PLAN.hasCompletedStrength({
    strength
  });

  const list=expandedStrength?`
    <div style="margin-top:13px;
      border-top:1px solid #353d35">

      ${exercises.map((item,index)=>{
        const sets=Array.isArray(item.sets)
          ?item.sets.length:item.recommendedSets;

        const done=Array.isArray(item.sets)&&
          item.sets.length>0&&
          item.sets.every(s=>s.completed===true);

        return `
        <button type="button"
          data-home-action="exercise-detail"
          data-exercise="${esc(item.exerciseId)}"
          style="display:flex;align-items:center;
          text-align:left;width:100%;gap:9px;
          background:transparent;color:inherit;
          border:0;border-bottom:1px solid #353d35;
          padding:13px 0">

          <span style="color:#9ca69c;
            font-size:11px;min-width:20px">
            ${String(index+1).padStart(2,"0")}
          </span>

          <div style="flex:1;min-width:0">
            <div style="font-size:13px;font-weight:600">
              ${esc(getName(item))}
            </div>

            <div style="font-size:10px;color:#aab2aa;
              margin-top:4px">
              ${format(sets)}세트 ·
              ${format(item.minReps)}~${format(item.maxReps)}회 ·
              휴식 ${format(item.restSeconds)}초
            </div>

            ${item.reviewRequired?`
              <div style="font-size:11px;color:#fbbf24">
                통증 기록 확인 필요
              </div>`:""}
          </div>

          ${done?`
            <span style="color:#b7f536;font-size:10px">
              완료
            </span>`:""}

          ${icon("right",16)}
        </button>`;
      }).join("")}
    </div>`:"";

  const body=`
    <button type="button"
      data-home-action="toggle-strength"
      aria-expanded="${expandedStrength}"
      style="display:flex;align-items:center;
      justify-content:space-between;width:100%;
      color:#aab2aa;background:transparent;
      border:0;padding:12px 0 0;font-size:12px">
      운동 목록 ${exercises.length}종
      ${icon(expandedStrength?"up":"down",16)}
    </button>
    ${list}
    ${strength.warning?`
      <div style="color:#fbbf24;font-size:11px;
        margin-top:10px">${esc(strength.warning)}</div>`:""}`;

  const control=`
    <span aria-label="${completed?"운동 완료":"운동 미완료"}"
      style="display:flex;align-items:center;
      justify-content:center;flex-shrink:0;
      width:30px;height:30px;border-radius:9px;
      border:1px solid ${completed?"#b7f536":"#596359"};
      background:${completed?"#b7f536":"transparent"};
      color:#101210">
      ${completed?icon("check",20):""}
    </span>`;

  return timelineCard(
    strength.time,"dumbbell",
    "근력운동 · "+(strength.name||""),
    ROUTINE_NAMES[strength.routine]?
      SMART_PLAN.ROUTINES[strength.routine].ko:
      "운동 상세 기록과 자동 연동",
    body,control
  );
}

/* MEAL */

function renderMeal(meal,key){
  const type=meal.mealType||key;

  const completed=meal.completed===true;

  const free=meal.freeMeal===true;

  const nutrition=meal.nutrition;

  const actual=meal.actualNutrition;

  const name=free?"자유 식사":
    meal.externalMeal?"개인 일정 식사":
    getName(meal)||"추천 식단 미생성";

  const body=`
  <div style="margin-top:11px;
    font-size:13px;font-weight:600;
    color:${free?"#fbbf24":"#f5f7f5"}">
    ${esc(name)}
  </div>

  ${nutrition?.kcal!=null&&!free?`
    <div style="display:flex;flex-wrap:wrap;
      gap:9px;margin-top:7px;font-size:10px;
      color:#aab2aa">
      <span style="color:#b7f536">
        약 ${format(nutrition.kcal,0)} kcal
      </span>
      <span>탄 ${format(nutrition.carbs)}g</span>
      <span>단 ${format(nutrition.protein)}g</span>
      <span>지 ${format(nutrition.fat)}g</span>
    </div>
    <div style="font-size:10px;color:#9ca69c;
      margin-top:4px">추천 식단 기준</div>
  `:""}

  ${completed?`
    <div style="font-size:11px;color:#b7f536;
      margin-top:8px">
      식사 완료 · 실제 섭취량
      ${actual?.kcal!=null
        ?format(actual.kcal,0)+" kcal":"미입력"}
    </div>`:""}

  ${free?`
    <div style="font-size:11px;color:#aab2aa;
      margin-top:8px">
      자유롭게 식사하고 다음 끼니부터 정상 식단 유지
    </div>`:""}

  <button type="button" data-home-action="meal-detail"
    data-meal="${esc(type)}"
    style="background:transparent;border:0;
    color:#aab2aa;padding:10px 0 0;
    font-size:12px">
    ${selectedDate>today()
      ?"추천 식단 보기":"식단 상세 및 실제 기록"} ›
  </button>`;

  return timelineCard(
    meal.time,"food",
    MEAL_NAMES[type]||type,
    free?"FREE MEAL":null,
    body,
    checkButton(
      "toggle-meal",completed,
      `data-meal="${esc(type)}"`,
      selectedDate>today()
    )
  );
}

/* PERSONAL EVENTS */

function renderEvent(item){
  const time=item.allDay?"종일":item.startTime;

  const subtitle=SMART_PLAN.EVENT_TYPES[item.type]||
    "개인 일정";

  return timelineCard(
    time,"calendar",item.title,subtitle,
    item.endTime?`
      <div style="color:#aab2aa;font-size:11px;
        margin-top:8px">
        종료 ${esc(item.endTime)}
      </div>`:""
  );
}

/* DAILY PERSONAL PLAN */

function renderDailyPlan(plan,date){
  if(!plan){
    return `
    <section class="card" style="margin-bottom:14px">
      <strong>오늘의 맞춤 플랜</strong>
      <div style="padding:30px 0;text-align:center;
        color:#aab2aa;font-size:13px">
        ${date<today()?"저장된 과거 일정이 없습니다.":
          "개인 설정 및 일정 확인이 필요합니다."}
      </div>
    </section>`;
  }

  const entries=[];

  for(const period of ["am","pm"]){
    const item=plan.cardio?.[period];

    if(item?.planned||item?.completed){
      entries.push({
        time:item.time,
        html:renderCardio({...item,period})
      });
    }
  }

  if(plan.strength?.planned||
     plan.strength?.completed){
    entries.push({
      time:plan.strength.time,
      html:renderStrength(plan.strength)
    });
  }

  for(const [key,meal] of Object.entries(plan.meals||{})){
    entries.push({
      time:meal.time,
      html:renderMeal(meal,key)
    });
  }

  for(const item of plan.events||[]){
    entries.push({
      time:item.allDay?"00:00":item.startTime,
      html:renderEvent(item)
    });
  }

  if(plan.shopping){
    entries.push({
      time:null,
      html:timelineCard(
        null,"cart","장보기","SHOPPING DAY",
        `<button type="button"
          data-home-action="shopping"
          style="background:transparent;border:0;
          color:#b7f536;font-size:12px;
          margin-top:10px;padding:0">
          장보기 목록 확인 ›
        </button>`
      )
    });
  }

  entries.sort((a,b)=>
    (a.time||"99:99").localeCompare(
      b.time||"99:99"
    )
  );

  const routine=getRoutine(plan);

  return `
  <section class="home-daily-plan"
    style="margin:22px 0">
    <div style="display:flex;align-items:center;
      justify-content:space-between;margin-bottom:15px">
      <div>
        <h2 style="font-size:19px;margin:0">
          오늘의 맞춤 플랜
        </h2>
        <small style="color:#9ca69c;font-size:11px">
          PERSONAL DAILY PLAN
        </small>
      </div>

      ${routine?`
        <span style="color:${ROUTINE_COLORS[routine]};
          border:1px solid ${ROUTINE_COLORS[routine]};
          padding:6px 9px;border-radius:8px;
          font-size:12px;font-weight:700">
          ${routine} ${ROUTINE_NAMES[routine]}
        </span>`:""}
    </div>

    ${plan.phaseName?`
      <div style="font-size:12px;color:#aab2aa;
        margin-bottom:14px">
        현재 훈련 단계 · ${esc(plan.phaseName)}
      </div>`:""}

    ${routine==="R"?`
      <div style="background:#202420;
        padding:13px;border-radius:12px;
        color:#aab2aa;font-size:12px;
        margin-bottom:14px">
        REST DAY · 휴식과 회복을 우선합니다.
      </div>`:""}

    ${entries.length?entries.map(
      i=>i.html
    ).join(""):`
      <div class="card" style="text-align:center;
        color:#aab2aa;padding:20px">
        등록된 계획이 없습니다.
      </div>`}
  </section>`;
}

/* QUICK LINKS */

function renderQuickLinks(){
  return `
  <section style="display:grid;
    grid-template-columns:1fr 1fr;gap:10px;
    margin:16px 0 24px">

    <button type="button"
      data-home-action="records"
      style="display:flex;align-items:center;gap:10px;
      border:1px solid #353d35;background:#202420;
      color:#f5f7f5;border-radius:12px;padding:15px">
      <span style="color:#b7f536">${icon("dumbbell")}</span>
      <div style="text-align:left;flex:1">
        <strong style="font-size:13px">운동 기록</strong>
        <div style="font-size:10px;color:#9ca69c">
          WORKOUT LOG
        </div>
      </div>
      ${icon("right",14)}
    </button>

    <button type="button"
      data-home-action="analysis"
      style="display:flex;align-items:center;gap:10px;
      border:1px solid #353d35;background:#202420;
      color:#f5f7f5;border-radius:12px;padding:15px">
      <span style="color:#b7f536">${icon("chart")}</span>
      <div style="text-align:left;flex:1">
        <strong style="font-size:13px">상세 분석</strong>
        <div style="font-size:10px;color:#9ca69c">
          ANALYTICS
        </div>
      </div>
      ${icon("right",14)}
    </button>
  </section>`;
}

/* MODAL MANAGEMENT */

function openModal(content){
  const overlay=document.getElementById("modal-overlay");
  const modal=document.getElementById("modal-content");

  if(!overlay||!modal)
    throw new Error("팝업 화면 연결 오류");

  modal.innerHTML=content;
  overlay.hidden=false;

  modal.onclick=handleModalClick;
  modal.onsubmit=handleModalSubmit;

  overlay.onclick=event=>{
    if(event.target===overlay) closeModal();
  };
}

function closeModal(){
  const overlay=document.getElementById("modal-overlay");
  if(overlay) overlay.hidden=true;
}

function modalHeader(title){
  return `
  <div style="display:flex;align-items:center;
    justify-content:space-between;margin-bottom:15px">
    <strong style="font-size:18px">${esc(title)}</strong>
    <button type="button" class="icon-button"
      data-modal-action="close" aria-label="닫기">
      ${icon("close")}
    </button>
  </div>`;
}

/* CALENDAR POPUP */

function shiftMonth(month,offset){
  const d=new Date(month+"-01T00:00:00Z");
  d.setUTCMonth(d.getUTCMonth()+offset);
  return d.toISOString().slice(0,7);
}

function openCalendar(month=selectedDate.slice(0,7)){
  calendarMonth=month;

  const bounds=SMART_PLAN.monthBounds(month);

  const count=Number(bounds.end.slice(-2));

  const offset=weekday(bounds.start);

  const schedule=getSchedule(currentState||{});

  const cells=[];

  for(let i=0;i<offset;i++){
    cells.push("<div></div>");
  }

  for(let day=1;day<=count;day++){
    const date=month+"-"+String(day).padStart(2,"0");

    const routine=getRoutine(schedule[date]);

    const selected=date===selectedDate;

    const isToday=date===today();

    const recorded=getWeight(date)!==null;

    cells.push(`
      <button type="button"
        data-modal-action="choose-date"
        data-date="${date}"
        ${date<START_DATE||date>END_DATE?"disabled":""}
        style="min-width:0;min-height:46px;
        border-radius:9px;padding:5px 0;
        color:${selected?"#101210":"#f5f7f5"};
        background:${selected?"#b7f536":"#202420"};
        border:1px solid ${isToday?"#b7f536":"#353d35"}">

        <span style="font-size:14px;font-weight:600">
          ${day}
        </span>

        <div style="font-size:10px;
          color:${selected?"#101210":
            ROUTINE_COLORS[routine]||"#9ca69c"}">
          ${routine||" "}
          ${recorded?" •":""}
        </div>
      </button>`);
  }

  openModal(`
    ${modalHeader("날짜 선택")}

    <div style="display:flex;align-items:center;
      justify-content:space-between;margin-bottom:15px">
      <button type="button" class="icon-button"
        data-modal-action="prev-month"
        ${month<=START_DATE.slice(0,7)?"disabled":""}>
        ${icon("left")}
      </button>

      <strong>${month.replace("-","년 ")}월</strong>

      <button type="button" class="icon-button"
        data-modal-action="next-month"
        ${month>=END_DATE.slice(0,7)?"disabled":""}>
        ${icon("right")}
      </button>
    </div>

    <div style="display:grid;
      grid-template-columns:repeat(7,minmax(0,1fr));
      gap:5px;text-align:center">

      ${WEEKDAYS.map(day=>`
        <small style="color:#9ca69c;padding:8px 0">
          ${day}
        </small>`).join("")}

      ${cells.join("")}
    </div>

    <small style="display:block;color:#9ca69c;
      margin:14px 0">
      • 체중 기록이 저장된 날짜
    </small>

    <button type="button" class="btn btn-primary"
      data-modal-action="choose-today"
      style="width:100%;background:#b7f536;
      color:#101210;border:0;padding:13px;
      border-radius:10px;font-weight:700">
      오늘 날짜 선택
    </button>`);
}

/* CARDIO ACTUAL RECORD POPUP */

function openCardioDetail(period){
  if(selectedDate>today()) return;

  const item=currentPlan?.cardio?.[period];

  if(!item) return;

  openModal(`
    ${modalHeader(
      period==="am"?"아침 유산소 기록":"저녁 유산소 기록"
    )}

    <div style="color:#9ca69c;font-size:12px;
      margin-bottom:15px">
      계획: ${format(item.plannedMinutes)}분
      ${item.plannedSpeed!=null
        ?" / "+format(item.plannedSpeed)+"km/h":""}
      ${item.plannedIncline!=null
        ?" / 경사 "+format(item.plannedIncline)+"%":""}
    </div>

    <form id="home-cardio-form"
      data-period="${period}">

      <label style="display:block;margin-bottom:12px">
        실제 운동 시간 (분)
        <input name="minutes" type="number"
          inputmode="decimal" min="1" max="300"
          step="0.1" value="${num(item.actualMinutes)??""}"
          placeholder="실제 시간 입력"
          style="width:100%;margin-top:6px">
      </label>

      ${item.type!=="bike"?`
        <label style="display:block;margin-bottom:12px">
          실제 경사 (%)
          <input name="incline" type="number"
            inputmode="decimal" min="0" max="40"
            step="0.1"
            value="${num(item.actualIncline)??""}"
            placeholder="선택 입력"
            style="width:100%;margin-top:6px">
        </label>

        <label style="display:block;margin-bottom:12px">
          실제 속도 (km/h)
          <input name="speed" type="number"
            inputmode="decimal" min="0" max="30"
            step="0.1"
            value="${num(item.actualSpeed)??""}"
            placeholder="선택 입력"
            style="width:100%;margin-top:6px">
        </label>`:""}

      <label style="display:flex;align-items:center;
        gap:8px;margin:15px 0">
        <input type="checkbox" name="completed"
          ${item.completed?"checked":""}>
        운동 완료
      </label>

      <button type="submit" class="btn btn-primary"
        style="width:100%;background:#b7f536;
        color:#101210;border:0;padding:14px;
        border-radius:10px;font-weight:700">
        기록 저장
      </button>
    </form>`);
}

/* ACTION HANDLERS */

async function runAction(action,element){
  if(busy) return;

  switch(action){

    case "prev-day":
      return setDate(addDays(selectedDate,-1));

    case "next-day":
      return setDate(addDays(selectedDate,1));

    case "today":
      return setDate(today());

    case "select-day":
      return setDate(element.dataset.date);

    case "calendar":
      return openCalendar();

    case "toggle-strength":
      expandedStrength=!expandedStrength;
      return paint();

    case "exercise-detail":
      return navigate("exercise-detail",{
        date:selectedDate,
        exerciseId:element.dataset.exercise
      });

    case "meal-detail":
      return navigate("diet",{
        date:selectedDate,
        mealType:element.dataset.meal
      });

    case "cardio-detail":
      return openCardioDetail(element.dataset.period);

    case "shopping":
      return navigate("diet",{
        date:selectedDate,tab:"shopping"
      });

    case "schedule":
      return navigate("schedule",{date:selectedDate});

    case "records":
      return navigate("records",{date:selectedDate});

    case "analysis":
      return navigate("analysis",{date:selectedDate});

    case "toggle-cardio":{
      if(selectedDate>today()) return;

      const period=element.dataset.period;

      const item=currentPlan?.cardio?.[period];

      if(!item) return;

      return saveAction("setCardioCompleted",{
        period,
        completed:!item.completed
      });
    }

    case "toggle-meal":{
      if(selectedDate>today()) return;

      const mealType=element.dataset.meal;

      const item=currentPlan?.meals?.[mealType];

      if(!item) return;

      return saveAction("setMealCompleted",{
        mealType,
        completed:!item.completed
      });
    }
  }
}

async function saveAction(action,payload){
  if(busy) return false;

  busy=true;

  try{
    await dispatch(action,payload);
    await render();
    notify("저장되었습니다.");
    return true;

  }catch(error){
    notify(error.message||"저장에 실패했습니다.");
    return false;

  }finally{
    busy=false;
  }
}

async function handleClick(event){
  const element=event.target.closest("[data-home-action]");
  if(!element||element.disabled) return;

  try{
    await runAction(element.dataset.homeAction,element);
  }catch(error){
    notify(error.message||"화면 처리 오류");
  }
}

async function handleSubmit(event){
  if(event.target.id!=="home-weight-form") return;

  event.preventDefault();

  if(selectedDate>today()) return;

  const input=document.getElementById("home-weight-input");

  const weight=num(input?.value);

  if(weight===null||weight<25||weight>350){
    notify("체중 입력값을 확인해주세요.");
    return;
  }

  await saveAction("saveWeight",{weight});
}

async function handleModalClick(event){
  const element=event.target.closest("[data-modal-action]");
  if(!element||element.disabled||busy) return;

  switch(element.dataset.modalAction){

    case "close":
      closeModal();
      break;

    case "prev-month":
      openCalendar(shiftMonth(calendarMonth,-1));
      break;

    case "next-month":
      openCalendar(shiftMonth(calendarMonth,1));
      break;

    case "choose-date":
      closeModal();
      await setDate(element.dataset.date);
      break;

    case "choose-today":
      closeModal();
      await setDate(today());
      break;
  }
}

async function handleModalSubmit(event){
  const form=event.target;

  if(form.id!=="home-cardio-form") return;

  event.preventDefault();

  if(selectedDate>today()||busy) return;

  const data=new FormData(form);

  const minutes=num(data.get("minutes"));
  const incline=num(data.get("incline"));
  const speed=num(data.get("speed"));

  if(minutes!==null&&(minutes<=0||minutes>300)){
    notify("운동 시간을 확인해주세요.");
    return;
  }

  if(incline!==null&&(incline<0||incline>40)){
    notify("경사를 확인해주세요.");
    return;
  }

  if(speed!==null&&(speed<0||speed>30)){
    notify("속도를 확인해주세요.");
    return;
  }

  const saved=await saveAction("saveCardio",{
    period:form.dataset.period,
    actualMinutes:minutes,
    actualIncline:incline,
    actualSpeed:speed,
    completed:data.has("completed")
  });

  if(saved) closeModal();
}

/* MAIN RENDER */

function paint(){
  const root=getContainer();

  if(!root||!currentState) return;

  root.innerHTML=`
    <div class="home-page-content"
      style="width:100%;min-width:0">

      ${renderDateHeader(selectedDate)}
      ${renderWeightCard(selectedDate,currentState)}
      ${renderWeeklyRoutine(selectedDate,currentState)}
      ${renderDailyPlan(currentPlan,selectedDate)}
      ${renderQuickLinks()}

    </div>`;

  root.onclick=handleClick;
  root.onsubmit=handleSubmit;
}

async function render(options={}){
  const root=getContainer();

  if(!root) return;

  const token=++renderToken;

  if(typeof options==="string")
    options={date:options};

  if(options.date){
    selectedDate=clampDate(options.date);
  }

  if(!selectedDate)
    selectedDate=clampDate(today());

  const date=selectedDate;

  try{
    const state=await loadState();

    const plan=await resolvePlan(date,state);

    if(token!==renderToken) return;

    currentState=state;
    currentPlan=plan;

    paint();

  }catch(error){
    if(token!==renderToken) return;

    root.innerHTML=`
      <div class="card" style="padding:24px;
        text-align:center">
        <strong>홈 화면 연결 확인</strong>
        <p style="color:#aab2aa;font-size:13px">
          ${esc(error.message||"데이터를 불러올 수 없습니다.")}
        </p>
        <button type="button"
          id="home-retry-button"
          class="btn btn-primary">
          다시 시도
        </button>
      </div>`;

    document.getElementById("home-retry-button")
      ?.addEventListener("click",()=>render());
  }
}

async function init(options={}){
  if(options.adapter)
    configure(options.adapter);

  return render(options);
}

/* PUBLIC API */

return Object.freeze({
  VERSION,
  configure,
  init,
  render,
  refresh:render,
  setDate,
  getSelectedDate,
  getPlan,
  getWeight,
  openCalendar,
  openCardioDetail,
  closeModal,
  buildWeightChart
});

})();

window.HomePage=window.HOME;

/* END OF HOME.JS */
