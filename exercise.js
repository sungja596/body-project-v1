/* BODY PROJECT V1.0 - EXERCISE DETAIL V3 */
/* PART 1/3 */
"use strict";

window.EXERCISE = (() => {

const VERSION = 3;
const ACCENT = "#b7f536";
const START_DATE = "2026-12-01";
const END_DATE = "2027-12-31";

const DIFFICULTIES = {
  easy:"쉬움",
  normal:"적당함",
  hard:"힘듦"
};

const MUSCLE_NAMES = {
  chest:"가슴",
  upper_chest:"윗가슴",
  lower_chest:"아랫가슴",
  back:"등",
  lats:"광배근",
  traps:"승모근",
  shoulders:"어깨",
  delts:"삼각근",
  front_delts:"전면 삼각근",
  side_delts:"측면 삼각근",
  rear_delts:"후면 삼각근",
  biceps:"이두근",
  triceps:"삼두근",
  forearms:"전완근",
  quadriceps:"대퇴사두근",
  hamstrings:"햄스트링",
  glutes:"둔근",
  calves:"종아리",
  abs:"복근",
  core:"코어",
  lower_back:"허리",
  adductors:"내전근",
  abductors:"외전근"
};

const EQUIPMENT_NAMES = {
  machine:"머신",
  dumbbell:"덤벨",
  barbell:"바벨",
  cable:"케이블",
  smith:"스미스 머신",
  bodyweight:"맨몸 운동",
  bench:"벤치",
  band:"저항 밴드",
  kettlebell:"케틀벨",
  none:"기구 없음"
};

let adapter=null;
let selectedDate=null;
let exerciseId=null;
let currentState=null;
let currentPlan=null;
let currentExercise=null;
let exerciseInfo=null;
let historyRecords=[];
let recoverySummary={};
let busy=false;
let renderToken=0;
let saveQueue=Promise.resolve();
let pendingSave=false;
let saveError=null;
let timerHandle=null;
let timerEnd=null;
let timerRemaining=90;
let timerDuration=90;
let timerRunning=false;
let timerPaused=false;
let timerContext=null;
let expandedGuide=true;
let expandedPrecautions=false;
let expandedHistory=true;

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
  if(value===null||value===undefined||
     value===""||typeof value==="boolean"){
    return null;
  }

  const n=Number(value);
  return Number.isFinite(n)?n:null;
}

function fmt(value,digits=2){
  const n=num(value);
  return n===null?"—":
    n.toLocaleString("ko-KR",{
      maximumFractionDigits:digits
    });
}

function today(){
  return SMART_COACH.today();
}

function validDate(date){
  return SMART_COACH.validDate(date);
}

function uid(){
  if(window.DB&&typeof DB.uid==="function"){
    return DB.uid();
  }

  return globalThis.crypto?.randomUUID?.()||
    Date.now()+"_"+Math.random()
      .toString(36).slice(2);
}

function values(data){
  return Array.isArray(data)
    ?data:Object.values(data||{});
}

function toArray(data){
  if(Array.isArray(data)) return data;
  if(typeof data==="string"&&data.trim()){
    return [data];
  }
  return [];
}

function muscleName(value){
  if(typeof value==="object"){
    value=value?.id||value?.name||"";
  }

  return MUSCLE_NAMES[value]||String(value||"");
}

function equipmentName(value){
  return EQUIPMENT_NAMES[value]||
    String(value||"");
}

function getRoot(){
  return document.getElementById(
    "page-exercise-detail"
  );
}

function canEdit(){
  return Boolean(
    selectedDate&&selectedDate<=today()
  );
}

function safeURL(value){
  if(typeof value!=="string"||!value.trim()){
    return null;
  }

  try{
    const url=new URL(value,location.href);

    if(url.protocol!=="https:"&&
       url.origin!==location.origin){
      return null;
    }

    if(!["http:","https:"].includes(url.protocol)){
      return null;
    }

    return url.href;
  }catch(error){
    return null;
  }
}

/* SVG ICONS */

function icon(name,size=22){

  const paths={
    left:'<path d="m15 18-6-6 6-6"/>',
    right:'<path d="m9 18 6-6-6-6"/>',
    up:'<path d="m6 15 6-6 6 6"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    minus:'<path d="M5 12h14"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    play:'<path d="m8 5 12 7-12 7Z"/>',
    pause:'<path d="M9 5v14M15 5v14"/>',
    reset:'<path d="M3 12a9 9 0 1 0 3-7M3 4v8h8"/>',
    chart:'<path d="M3 3v18h18M7 15l5-5 4 3 5-7"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7h.01"/>',
    warning:'<path d="M12 3 2 21h20L12 3Z M12 9v5M12 17h.01"/>',
    dumbbell:'<path d="m6 6 12 12M4 9l5-5M2 7l5-5M15 20l5-5M17 22l5-5"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    history:'<path d="M3 12a9 9 0 1 0 3-7M3 4v8h8M12 7v5l3 2"/>',
    trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>',
    video:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3Z"/>'
  };

  return `<svg width="${size}" height="${size}"
    viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round"
    aria-hidden="true">${paths[name]||""}</svg>`;
}

/* APPLICATION ADAPTER */

function configure(options={}){
  adapter={...adapter,...options};
}

async function loadState(){
  if(adapter?.getState){
    return await adapter.getState();
  }

  if(window.DB&&typeof DB.getState==="function"){
    return await DB.getState();
  }

  throw new Error("데이터베이스 연결 필요");
}

async function dispatch(action,payload={}){
  if(!adapter?.dispatch){
    throw new Error("운동 저장 어댑터 연결 필요");
  }

  return await adapter.dispatch(action,{
    date:selectedDate,
    exerciseId,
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

/* EXERCISE DATABASE CONNECTION */

function getCatalog(){
  return SMART_PLAN.getExerciseCatalog();
}

function getExerciseInfo(id){
  return getCatalog().find(item=>
    SMART_PLAN.getExerciseId(item)===id
  )||null;
}

function getName(item){
  if(!item) return {ko:"운동",ja:"",en:""};

  return SMART_PLAN.getExerciseName(item);
}

function getMuscles(item){
  const primary=SMART_PLAN.getPrimaryMuscles(
    item||{}
  );

  const secondary=
    item?.secondaryMuscles??
    item?.muscles?.secondary??[];

  return {
    primary:toArray(primary).map(muscleName),
    secondary:toArray(secondary).map(muscleName)
  };
}

function getEquipment(item){
  return toArray(item?.equipment)
    .map(equipmentName).join(" · ");
}

function getInstructions(item){
  const source=
    item?.instructions??
    item?.steps??
    item?.guide?.steps??
    item?.howTo??[];

  return toArray(source).map(step=>{
    if(typeof step==="string") return step;
    return step?.ko||step?.text||step?.description||"";
  }).filter(Boolean);
}

function getPrecautions(item){
  const source=
    item?.precautions??
    item?.warnings??
    item?.safety??
    item?.guide?.precautions??[];

  const result=toArray(source).map(step=>{
    if(typeof step==="string") return step;
    return step?.ko||step?.text||"";
  }).filter(Boolean);

  return result.length?result:[
    "무리한 중량보다 정확한 자세를 우선하세요.",
    "동작을 천천히 제어하면서 운동하세요.",
    "통증이 발생하면 해당 운동을 중단하세요."
  ];
}

/* ACTUAL TRAINING RECORDS */

function getRecordCollection(state={}){
  const stored=SMART_COACH.normalizeExerciseRecords(
    state.exerciseRecords??state.workouts??{}
  );

  const result=new Map();

  for(const record of stored){
    result.set(
      record.date+"_"+record.exerciseId,
      record
    );
  }

  const schedule=SMART_PLAN.dateMap(
    state.schedule??state.plans??{}
  );

  for(const day of Object.values(schedule)){
    for(const item of day.strength?.exercises||[]){
      const record={...clone(item),date:day.date};

      if((record.sets||[]).some(set=>
        set.completed===true||
        set.actualWeight!=null||
        set.actualReps!=null||
        set.weight!=null||
        set.reps!=null
      )){
        result.set(
          record.date+"_"+record.exerciseId,
          record
        );
      }
    }
  }

  return [...result.values()].sort(
    (a,b)=>a.date.localeCompare(b.date)
  );
}

function normalizeSet(set={},index=0){
  return {
    ...clone(set),
    id:set.id||uid(),
    number:index+1,
    plannedWeight:num(set.plannedWeight),
    plannedReps:num(set.plannedReps),
    actualWeight:num(set.actualWeight??set.weight),
    actualReps:num(set.actualReps??set.reps),
    weight:num(set.actualWeight??set.weight),
    reps:num(set.actualReps??set.reps),
    completed:set.completed===true,
    difficulty:set.difficulty||null,
    pain:set.pain===true
  };
}

function normalizeExercise(item={}){
  const result={
    ...clone(item),
    exerciseId:item.exerciseId||exerciseId,
    date:selectedDate,
    name:getName(item),
    minReps:num(item.minReps)??8,
    maxReps:num(item.maxReps)??15,
    restSeconds:Math.max(
      15,Math.min(600,num(item.restSeconds)??90)
    ),
    recommendedWeight:num(item.recommendedWeight),
    recommendedSets:num(item.recommendedSets)??2,
    difficulty:item.difficulty||null,
    pain:item.pain===true,
    sets:toArray(item.sets).map(normalizeSet)
  };

  result.completed=
    result.sets.length>0&&
    result.sets.every(set=>set.completed);

  return result;
}

function getExerciseFromPlan(plan,id){
  return plan?.strength?.exercises?.find(
    item=>item.exerciseId===id
  )||null;
}

async function resolvePlan(date,state){
  const schedule=SMART_PLAN.dateMap(
    state.schedule??state.plans??{}
  );

  if(schedule[date]){
    return clone(schedule[date]);
  }

  if(date<today()) return null;

  if(adapter?.ensurePlan){
    return await adapter.ensurePlan(date);
  }

  return await SMART_PLAN.getDailyPlan(date);
}

/* VISUAL COMPONENTS */

function sectionTitle(title,subtitle=""){
  return `
    <div style="margin-bottom:12px">
      <strong style="font-size:16px">
        ${esc(title)}
      </strong>
      ${subtitle?`
        <div style="color:#9ca69c;font-size:10px;
          margin-top:3px">
          ${esc(subtitle)}
        </div>`:""}
    </div>`;
}

function stat(label,value,unit=""){
  return `
    <div style="background:#151815;
      border:1px solid #353d35;
      border-radius:10px;padding:12px 5px;
      text-align:center">
      <div style="color:#9ca69c;font-size:11px">
        ${esc(label)}
      </div>
      <div style="font-size:21px;font-weight:800;
        color:#b7f536;margin-top:6px">
        ${esc(value)}
        <small style="font-size:10px">
          ${esc(unit)}
        </small>
      </div>
    </div>`;
}

/* DETAIL HEADER */

function renderHeader(){
  const name=getName(
    exerciseInfo||currentExercise
  );

  const routine=currentPlan?.routine;

  const routineName=
    SMART_PLAN.ROUTINES[routine]?.name||"";

  return `
  <section style="margin-bottom:18px">

    <div style="display:flex;align-items:center;
      justify-content:space-between;gap:10px;
      margin-bottom:16px">

      <button type="button"
        data-exercise-action="back"
        class="icon-button"
        aria-label="홈으로 돌아가기">
        ${icon("left")}
      </button>

      <span style="color:#aab2aa;font-size:12px">
        ${esc(selectedDate)}
      </span>

      <span style="color:#b7f536;
        font-size:12px;font-weight:700">
        ${esc(routineName)}
      </span>

    </div>

    <small style="color:#b7f536;
      letter-spacing:1.5px;font-size:10px">
      EXERCISE DETAIL
    </small>

    <h1 style="font-size:27px;
      margin:6px 0;letter-spacing:-1px">
      ${esc(name.ko)}
    </h1>

    <div style="font-size:13px;color:#aab2aa">
      ${esc(name.ja)}
    </div>

    <div style="font-size:11px;color:#7e897e;
      margin-top:4px">
      ${esc(name.en)}
    </div>

    ${!canEdit()?`
      <div style="color:#fbbf24;font-size:12px;
        margin-top:10px">
        미래 일정은 운동 계획만 확인할 수 있습니다.
      </div>`:""}

  </section>`;
}

/* EXERCISE MEDIA */

function getExerciseMedia(item={}){
  const media=item.media||{};

  const source=
    media.animationUrl??
    media.gifUrl??
    item.animationUrl??
    item.gifUrl??null;

  const animation=safeURL(source);

  const license=
    media.license??item.mediaLicense??null;

  const approved=
    media.licenseVerified===true||
    item.mediaLicenseVerified===true;

  const video=safeURL(
    media.videoUrl??
    item.videoUrl??
    item.youtubeUrl??null
  );

  return {
    animation:approved?animation:null,
    license:approved?license:null,
    video,
    attribution:
      media.attribution??
      item.mediaAttribution??null
  };
}

function renderExerciseMedia(){
  const item=exerciseInfo||{};
  const name=getName(item);
  const media=getExerciseMedia(item);

  const searchURL=
    "https://www.youtube.com/results?search_query="+
    encodeURIComponent(
      (name.en||name.ja||name.ko)+
      " proper exercise form"
    );

  return `
  <section class="card"
    style="margin-bottom:14px">

    ${sectionTitle("운동 자세","EXERCISE GUIDE")}

    <div style="background:#151815;
      border-radius:12px;overflow:hidden;
      min-height:180px;display:flex;
      align-items:center;justify-content:center">

      ${media.animation?`
        <img src="${esc(media.animation)}"
          alt="${esc(name.ko)} 운동 자세"
          loading="lazy"
          style="width:100%;max-height:290px;
          object-fit:contain">
      `:`
        <div style="text-align:center;padding:30px 16px;
          color:#aab2aa">
          <div style="color:#b7f536;margin-bottom:12px">
            ${icon("dumbbell",52)}
          </div>
          <strong style="font-size:15px">
            ${esc(name.ko)}
          </strong>
          <p style="font-size:11px">
            검증된 운동 애니메이션 미등록
          </p>
          <small>아래 자세 안내를 참고하세요.</small>
        </div>
      `}
    </div>

    ${media.attribution&&media.animation?`
      <small style="display:block;color:#9ca69c;
        margin-top:8px">
        ${esc(media.attribution)}
        ${media.license?" · "+esc(media.license):""}
      </small>`:""}

    <a href="${esc(media.video||searchURL)}"
      target="_blank" rel="noopener noreferrer"
      style="display:flex;align-items:center;
      justify-content:center;gap:8px;
      color:#b7f536;text-decoration:none;
      border:1px solid #353d35;border-radius:10px;
      padding:12px;margin-top:12px;font-size:13px">

      ${icon("video",18)}
      ${media.video?"운동 영상 보기":"운동 자세 영상 검색"}

    </a>

  </section>`;
}

/* TARGET MUSCLES */

function renderMuscleCard(){
  const info=exerciseInfo||currentExercise||{};

  const muscles=getMuscles(info);

  const equipment=getEquipment(info);

  function tags(items,primary){
    return items.map(item=>`
      <span style="display:inline-block;
        background:${primary?"#303b24":"#151815"};
        color:${primary?"#b7f536":"#aab2aa"};
        border:1px solid ${primary?"#526d29":"#353d35"};
        border-radius:7px;padding:7px 10px;
        font-size:12px">
        ${esc(item)}
      </span>`).join("");
  }

  return `
  <section class="card"
    style="margin-bottom:14px">

    ${sectionTitle("자극 부위","TARGET MUSCLES")}

    <div style="color:#9ca69c;
      font-size:11px;margin-bottom:8px">
      주요 자극 부위
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:6px">
      ${tags(muscles.primary,true)||
        '<span style="color:#9ca69c;font-size:12px">등록된 정보 없음</span>'}
    </div>

    ${muscles.secondary.length?`
      <div style="color:#9ca69c;
        font-size:11px;margin:15px 0 8px">
        보조 자극 부위
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:6px">
        ${tags(muscles.secondary,false)}
      </div>`:""}

    ${equipment?`
      <div style="border-top:1px solid #353d35;
        margin-top:15px;padding-top:12px;
        display:flex;justify-content:space-between">
        <span style="font-size:12px;color:#9ca69c">
          사용 기구
        </span>
        <span style="font-size:12px">
          ${esc(equipment)}
        </span>
      </div>`:""}

  </section>`;
}

/* EXERCISE INSTRUCTIONS */

function renderGuide(){
  const instructions=getInstructions(exerciseInfo);

  return `
  <section class="card"
    style="margin-bottom:14px">

    <button type="button"
      data-exercise-action="toggle-guide"
      aria-expanded="${expandedGuide}"
      style="background:transparent;border:0;
      color:inherit;width:100%;
      display:flex;align-items:center;
      justify-content:space-between;padding:0">

      <strong>운동 방법</strong>
      ${icon(expandedGuide?"up":"down",18)}

    </button>

    ${expandedGuide?`
      <div style="margin-top:14px">

        ${instructions.length?
          instructions.map((step,index)=>`
          <div style="display:flex;align-items:flex-start;
            gap:10px;margin-bottom:12px">

            <span style="display:flex;align-items:center;
              justify-content:center;width:24px;height:24px;
              flex-shrink:0;border-radius:7px;
              background:#303b24;color:#b7f536;
              font-size:12px;font-weight:700">
              ${index+1}
            </span>

            <div style="font-size:13px;
              line-height:1.7;color:#dce2dc">
              ${esc(step)}
            </div>

          </div>`).join(""):
          `<p style="font-size:12px;color:#9ca69c">
            상세 조리법이 아닌 운동 자세 정보가
            아직 등록되지 않았습니다.
            트레이너에게 올바른 자세를 확인하세요.
          </p>`}

      </div>`:""}

  </section>`;
}

/* PRECAUTIONS */

function renderPrecautions(){
  const precautions=getPrecautions(exerciseInfo);

  return `
  <section class="card"
    style="margin-bottom:14px">

    <button type="button"
      data-exercise-action="toggle-precautions"
      aria-expanded="${expandedPrecautions}"
      style="background:transparent;border:0;
      color:#fbbf24;width:100%;padding:0;
      display:flex;align-items:center;
      justify-content:space-between">

      <span style="display:flex;align-items:center;
        gap:8px;font-weight:700">
        ${icon("warning",18)}
        운동 시 주의사항
      </span>

      ${icon(expandedPrecautions?"up":"down",18)}

    </button>

    ${expandedPrecautions?`
      <div style="margin-top:14px">
        ${precautions.map(item=>`
          <div style="display:flex;gap:8px;
            font-size:12px;line-height:1.7;
            color:#dce2dc;margin-bottom:9px">
            <span style="color:#fbbf24">•</span>
            <span>${esc(item)}</span>
          </div>`).join("")}
      </div>`:""}

  </section>`;
}

/* RECOMMENDED TRAINING */

function renderRecommendation(){
  const item=currentExercise;

  const weight=item.recommendedWeight;

  return `
  <section class="card"
    style="margin-bottom:14px">

    ${sectionTitle("오늘의 추천 운동","RECOMMENDED PLAN")}

    <div style="display:grid;
      grid-template-columns:repeat(2,minmax(0,1fr));
      gap:8px">

      ${stat(
        "추천 중량",
        weight===null?"직접 확인":fmt(weight),
        weight===null?"":"kg"
      )}

      ${stat("추천 세트",fmt(item.recommendedSets),"세트")}

      ${stat(
        "반복 횟수",
        fmt(item.minReps)+"~"+fmt(item.maxReps),
        "회"
      )}

      ${stat("세트 간 휴식",fmt(item.restSeconds),"초")}

    </div>

    ${item.recommendation?.reason?`
      <div style="background:#151815;
        border-radius:10px;margin-top:12px;
        padding:12px;font-size:12px;
        color:#aab2aa;line-height:1.7">

        <strong style="color:#b7f536">
          SMART COACH
        </strong>

        <div style="margin-top:6px">
          ${esc(item.recommendation.reason)}
        </div>

      </div>`:""}

    ${item.reviewRequired?`
      <div style="border:1px solid #b88629;
        color:#fbbf24;padding:12px;
        border-radius:10px;margin-top:12px;
        font-size:12px">
        이전 통증 기록을 확인하세요.
        통증이 지속되면 운동을 중단하세요.
      </div>`:""}

  </section>`;
}

/* END PART 1/3 */
/* EXERCISE DETAIL V3 - PART 2/3 */

/* AUTOMATIC RECORD SAVING */

function updateCompletion(){
  if(!currentExercise) return;

  const sets=currentExercise.sets;

  sets.forEach((set,index)=>{
    set.number=index+1;
    set.weight=set.actualWeight;
    set.reps=set.actualReps;
  });

  currentExercise.completed=
    sets.length>0&&
    sets.every(set=>set.completed===true);
}

function updateSaveIndicator(){
  const element=document.getElementById(
    "exercise-save-status"
  );

  if(!element) return;

  if(saveError){
    element.textContent="저장 실패 · 다시 시도";
    element.style.color="#fbbf24";
  }else if(pendingSave){
    element.textContent="저장 중...";
    element.style.color="#aab2aa";
  }else{
    element.textContent="자동 저장";
    element.style.color="#b7f536";
  }
}

async function saveRecord(){
  if(!canEdit()||!currentExercise){
    return false;
  }

  updateCompletion();

  const snapshot=clone(currentExercise);
  const date=selectedDate;
  const id=exerciseId;

  pendingSave=true;
  saveError=null;

  updateSaveIndicator();

  const task=saveQueue.catch(()=>{}).then(
    async()=>{
      if(!adapter?.dispatch){
        throw new Error("앱 저장 기능 연결 필요");
      }

      await adapter.dispatch("saveExercise",{
        date,
        exerciseId:id,
        exercise:snapshot,
        sets:snapshot.sets,
        difficulty:snapshot.difficulty,
        pain:snapshot.pain,
        completed:snapshot.completed
      });
    }
  );

  saveQueue=task;

  try{
    await task;

    if(saveQueue===task){
      pendingSave=false;
      saveError=null;
      updateSaveIndicator();
    }

    return true;

  }catch(error){

    if(saveQueue===task){
      pendingSave=false;
      saveError=error.message||
        "운동 기록 저장 실패";

      updateSaveIndicator();
    }

    notify(saveError||
      "운동 기록 저장 실패");

    return false;
  }
}

async function mutateRecord(callback,options={}){
  if(busy||!canEdit()||!currentExercise){
    return false;
  }

  busy=true;

  const previous=clone(currentExercise);

  try{
    callback();

    updateCompletion();

    const saved=await saveRecord();

    if(!saved){
      currentExercise=previous;
      paint();
      return false;
    }

    if(options.repaint!==false){
      paint();
    }

    if(options.startTimer===true){
      startRestTimer(true);
    }

    if(options.message){
      notify(options.message);
    }

    return true;

  }catch(error){
    currentExercise=previous;
    paint();

    notify(error.message||
      "운동 기록 처리 실패");

    return false;

  }finally{
    busy=false;
  }
}

function getSet(id){
  return currentExercise?.sets.find(
    set=>set.id===id
  )||null;
}

/* SET RECORD DISPLAY */

function renderSetRecords(){
  const item=currentExercise;
  const sets=item.sets;

  const completed=sets.filter(
    set=>set.completed
  ).length;

  const editable=canEdit();

  const blocked=
    item.pain===true||
    item.reviewRequired===true;

  return `
  <section class="card"
    style="margin-bottom:14px">

    <div style="display:flex;
      align-items:center;
      justify-content:space-between;
      gap:8px">

      <div>
        <strong>세트별 운동 기록</strong>

        <div style="color:#9ca69c;
          font-size:10px;margin-top:4px">
          WORKOUT SETS
        </div>
      </div>

      <div style="text-align:right">

        <strong style="color:#b7f536;
          font-size:14px">
          ${completed} / ${sets.length} SET
        </strong>

        <div id="exercise-save-status"
          style="color:#b7f536;
          font-size:10px;margin-top:4px">
          ${saveError?"저장 실패":
            pendingSave?"저장 중...":"자동 저장"}
        </div>

      </div>

    </div>

    <div style="display:grid;
      grid-template-columns:30px minmax(0,1fr)
        minmax(0,1fr) 32px 26px;
      gap:6px;text-align:center;
      color:#9ca69c;font-size:10px;
      margin-top:18px">

      <span>SET</span>
      <span>중량 (kg)</span>
      <span>반복 (회)</span>
      <span>완료</span>
      <span>삭제</span>

    </div>

    ${sets.map((set,index)=>`

      <div style="display:grid;
        grid-template-columns:30px minmax(0,1fr)
          minmax(0,1fr) 32px 26px;
        align-items:center;gap:6px;
        padding:12px 0;
        border-bottom:1px solid #353d35">

        <span style="text-align:center;
          color:${set.completed
            ?"#b7f536":"#aab2aa"};
          font-weight:700;font-size:12px">

          ${String(index+1).padStart(2,"0")}

        </span>

        <input
          type="number"
          inputmode="decimal"
          min="0" max="1000" step="0.1"
          data-set-id="${esc(set.id)}"
          data-set-field="actualWeight"
          value="${set.actualWeight??""}"
          placeholder="${set.plannedWeight??"—"}"
          aria-label="${index+1}세트 실제 중량"
          ${editable?"":"disabled"}
          style="width:100%;min-width:0;
          padding:11px 4px;text-align:center;
          background:#151815;color:#f5f7f5;
          border:1px solid #353d35;
          border-radius:8px;font-size:16px">

        <input
          type="number"
          inputmode="numeric"
          min="1" max="300" step="1"
          data-set-id="${esc(set.id)}"
          data-set-field="actualReps"
          value="${set.actualReps??""}"
          placeholder="${set.plannedReps??"—"}"
          aria-label="${index+1}세트 실제 반복 횟수"
          ${editable?"":"disabled"}
          style="width:100%;min-width:0;
          padding:11px 4px;text-align:center;
          background:#151815;color:#f5f7f5;
          border:1px solid #353d35;
          border-radius:8px;font-size:16px">

        <button type="button"
          data-exercise-action="toggle-set"
          data-set-id="${esc(set.id)}"
          aria-pressed="${set.completed}"
          aria-label="${index+1}세트 완료"
          ${editable&&(!blocked||set.completed)
            ?"":"disabled"}
          style="width:32px;height:34px;
          display:flex;align-items:center;
          justify-content:center;
          border-radius:8px;
          border:1px solid ${set.completed
            ?"#b7f536":"#596359"};
          background:${set.completed
            ?"#b7f536":"transparent"};
          color:#101210">

          ${set.completed?icon("check",20):""}

        </button>

        <button type="button"
          data-exercise-action="delete-set"
          data-set-id="${esc(set.id)}"
          aria-label="${index+1}세트 삭제"
          ${editable&&sets.length>1
            ?"":"disabled"}
          style="background:transparent;
          border:0;color:#9ca69c;
          padding:3px">

          ${icon("trash",16)}

        </button>

      </div>

    `).join("")}

    <button type="button"
      data-exercise-action="add-set"
      ${editable&&sets.length<10&&!blocked
        ?"":"disabled"}
      style="display:flex;align-items:center;
      justify-content:center;gap:8px;
      width:100%;padding:13px;
      margin-top:15px;background:transparent;
      border:1px dashed #596359;
      border-radius:10px;color:#b7f536;
      font-weight:600;font-size:13px">

      ${icon("plus",18)}
      세트 추가

    </button>

    <div style="font-size:11px;color:#9ca69c;
      line-height:1.7;margin-top:12px">

      · 실제 수행한 중량과 반복 횟수를 입력하세요.<br>
      · 빈칸에 표시된 숫자는 추천 수치입니다.<br>
      · 완료 체크만 하면 실제 중량은 미입력으로 유지됩니다.

    </div>

    ${saveError?`
      <button type="button"
        data-exercise-action="retry-save"
        class="btn"
        style="width:100%;margin-top:10px">
        저장 다시 시도
      </button>`:""}

    ${item.completed?`

      <div style="display:flex;
        align-items:center;justify-content:center;
        gap:8px;background:#303b24;
        color:#b7f536;border-radius:10px;
        padding:14px;margin-top:14px;
        font-weight:700;font-size:13px">

        ${icon("check",20)}
        모든 세트 완료

      </div>`:""}

  </section>`;
}

/* SET INPUT PROCESSING */

function validateSetValue(field,value){
  if(value===""){
    return {valid:true,value:null};
  }

  const n=num(value);

  if(n===null){
    return {valid:false};
  }

  if(field==="actualWeight"){
    return {
      valid:n>=0&&n<=1000,
      value:n
    };
  }

  if(field==="actualReps"){
    return {
      valid:Number.isInteger(n)&&
        n>=1&&n<=300,
      value:n
    };
  }

  return {valid:false};
}

async function changeSetValue(element){
  if(!canEdit()||busy){
    return;
  }

  const field=element.dataset.setField;

  const set=getSet(element.dataset.setId);

  if(!set) return;

  const result=validateSetValue(
    field,element.value
  );

  if(!result.valid){
    element.value=set[field]??"";

    notify("입력 범위를 확인해주세요.");

    return;
  }

  const saved=await mutateRecord(()=>{
    set[field]=result.value;

    if(field==="actualWeight"){
      set.weight=result.value;
    }

    if(field==="actualReps"){
      set.reps=result.value;
    }

  },{repaint:false});

  if(saved){
    const next=document.getElementById(
      "exercise-next-recommendation"
    );

    if(next){
      next.innerHTML=renderNextRecommendation();
    }
  }
}

/* SET COMPLETION */

async function toggleSet(id){
  const set=getSet(id);

  if(!set||!canEdit()) return;

  const completing=!set.completed;

  if(completing&&(
    currentExercise.pain||
    currentExercise.reviewRequired
  )){
    notify("통증 기록을 먼저 확인해주세요.");
    return;
  }

  return mutateRecord(()=>{

    set.completed=completing;

    set.completedAt=completing
      ?new Date().toISOString()
      :null;

  },{
    startTimer:completing,
    message:completing
      ?"세트 완료"
      :"완료 기록 취소"
  });
}

/* ADD SET */

async function addSet(){
  if(!canEdit()||
     currentExercise.sets.length>=10||
     currentExercise.pain||
     currentExercise.reviewRequired){
    return;
  }

  const index=currentExercise.sets.length;

  return mutateRecord(()=>{

    currentExercise.sets.push(
      normalizeSet({
        id:uid(),
        plannedWeight:
          currentExercise.recommendedWeight,
        plannedReps:currentExercise.maxReps,
        actualWeight:null,
        actualReps:null,
        completed:false,
        difficulty:null
      },index)
    );

  },{
    message:"세트를 추가했습니다."
  });
}

/* DELETE SET */

async function deleteSet(id){
  if(!canEdit()||
     currentExercise.sets.length<=1){
    return;
  }

  const set=getSet(id);

  if(!set) return;

  if(set.completed||
     set.actualWeight!==null||
     set.actualReps!==null){

    const approved=window.confirm(
      "이 세트의 실제 운동 기록을 삭제할까요?"
    );

    if(!approved) return;
  }

  return mutateRecord(()=>{

    currentExercise.sets=
      currentExercise.sets.filter(
        item=>item.id!==id
      );

  },{
    message:"세트를 삭제했습니다."
  });
}

/* WORKOUT DIFFICULTY */

function renderDifficulty(){
  const selected=currentExercise.difficulty;

  const editable=canEdit();

  return `
  <section class="card"
    style="margin-bottom:14px">

    ${sectionTitle(
      "운동 난이도",
      "WORKOUT DIFFICULTY"
    )}

    <div style="color:#9ca69c;
      font-size:12px;line-height:1.6">

      실제 운동 후 느낀 난이도를 선택하세요.
      다음 운동 중량 추천에 반영됩니다.

    </div>

    <div style="display:grid;
      grid-template-columns:repeat(3,1fr);
      gap:8px;margin-top:14px">

      ${Object.entries(DIFFICULTIES)
        .map(([key,label])=>{

          const active=selected===key;

          return `
          <button type="button"
            data-exercise-action="difficulty"
            data-value="${key}"
            aria-pressed="${active}"
            ${editable?"":"disabled"}
            style="border:1px solid
              ${active?"#b7f536":"#353d35"};
            background:${active
              ?"#303b24":"#151815"};
            color:${active?"#b7f536":"#aab2aa"};
            padding:14px 5px;
            border-radius:10px;
            font-size:13px;font-weight:700">

            ${label}

          </button>`;
        }).join("")}

    </div>

    <div style="display:grid;
      grid-template-columns:repeat(3,1fr);
      gap:8px;text-align:center;
      margin-top:8px;
      color:#9ca69c;font-size:10px">

      <span>여유 있음</span>
      <span>적절한 강도</span>
      <span>수행하기 어려움</span>

    </div>

    <div style="border-top:1px solid #353d35;
      margin-top:18px;padding-top:15px">

      <label style="display:flex;
        align-items:center;gap:9px;
        font-size:13px">

        <input type="checkbox"
          id="exercise-pain-input"
          ${currentExercise.pain?"checked":""}
          ${editable?"":"disabled"}
          style="accent-color:#b7f536;
          width:18px;height:18px">

        운동 중 통증이 있었습니다.

      </label>

      ${currentExercise.pain?`

        <div style="background:#322b19;
          color:#fbbf24;border-radius:9px;
          padding:12px;margin-top:12px;
          font-size:12px;line-height:1.7">

          해당 운동을 중단하고 통증의 원인을
          확인하세요. 통증이 지속되면
          의료 전문가와 상담하세요.

        </div>`:""}

    </div>

  </section>`;
}

async function setDifficulty(value){
  if(!DIFFICULTIES[value]||!canEdit()){
    return;
  }

  return mutateRecord(()=>{

    currentExercise.difficulty=
      currentExercise.difficulty===value
        ?null:value;

  },{
    message:"운동 난이도를 저장했습니다."
  });
}

async function setPain(value){
  if(!canEdit()) return;

  if(value===true){
    pauseRestTimer();
  }

  return mutateRecord(()=>{

    currentExercise.pain=value===true;

  },{
    message:"통증 기록을 저장했습니다."
  });
}

/* REST TIMER UTILITIES */

function formatTimer(seconds){
  const s=Math.max(
    0,Math.floor(seconds)
  );

  return String(
    Math.floor(s/60)
  ).padStart(2,"0")+
    ":"+
    String(s%60).padStart(2,"0");
}

function getTimerSeconds(){
  if(timerRunning&&timerEnd!==null){

    return Math.max(
      0,Math.ceil(
        (timerEnd-Date.now())/1000
      )
    );

  }

  return Math.max(0,timerRemaining);
}

function clearTimerInterval(){
  if(timerHandle!==null){
    clearInterval(timerHandle);
    timerHandle=null;
  }
}

function stopRestTimer(){
  clearTimerInterval();

  timerEnd=null;
  timerRunning=false;
  timerPaused=false;
  timerContext=null;
}

function initializeTimer(){
  stopRestTimer();

  timerDuration=Math.max(
    15,Math.min(
      600,
      num(currentExercise?.restSeconds)??90
    )
  );

  timerRemaining=timerDuration;

  updateTimerUI();
}

/* TIMER SCREEN UPDATE */

function updateTimerUI(){
  const seconds=getTimerSeconds();

  const display=document.getElementById(
    "exercise-timer-display"
  );

  const circle=document.getElementById(
    "exercise-timer-circle"
  );

  const button=document.getElementById(
    "exercise-timer-button"
  );

  const status=document.getElementById(
    "exercise-timer-status"
  );

  if(display){
    display.textContent=formatTimer(seconds);
  }

  if(circle){
    const circumference=2*Math.PI*66;

    const ratio=Math.min(
      1,seconds/Math.max(1,timerDuration)
    );

    circle.setAttribute(
      "stroke-dashoffset",
      String(circumference*(1-ratio))
    );
  }

  if(button){
    button.innerHTML=timerRunning
      ?icon("pause",17)+" 일시정지"
      :icon("play",17)+
        (timerPaused?" 계속":" 시작");
  }

  if(status){
    status.textContent=timerRunning
      ?"RESTING"
      :seconds===0?"REST COMPLETE":
        timerPaused?"PAUSED":"READY";
  }
}

/* TIMER COMPLETION */

function tickRestTimer(){
  if(!timerRunning) return;

  timerRemaining=getTimerSeconds();

  if(timerRemaining<=0){

    stopRestTimer();

    timerRemaining=0;

    updateTimerUI();

    notify("휴식 시간이 끝났습니다.");

    try{
      if(typeof navigator.vibrate==="function"){
        navigator.vibrate([150,100,150]);
      }
    }catch(error){
      /* vibration is optional */
    }

    return;
  }

  updateTimerUI();
}

/* START TIMER */

function startRestTimer(reset=false){
  if(!canEdit()||
     currentExercise?.pain||
     currentExercise?.reviewRequired){
    return;
  }

  if(reset){
    stopRestTimer();
    timerRemaining=timerDuration;
  }

  if(timerRunning) return;

  if(timerRemaining<=0){
    timerRemaining=timerDuration;
  }

  clearTimerInterval();

  timerContext={
    date:selectedDate,
    exerciseId
  };

  timerEnd=Date.now()+
    timerRemaining*1000;

  timerRunning=true;
  timerPaused=false;

  timerHandle=setInterval(
    tickRestTimer,250
  );

  updateTimerUI();
}

/* PAUSE TIMER */

function pauseRestTimer(){
  if(!timerRunning) return;

  timerRemaining=getTimerSeconds();

  clearTimerInterval();

  timerEnd=null;
  timerRunning=false;
  timerPaused=true;

  updateTimerUI();
}

/* RESET TIMER */

function resetRestTimer(){
  stopRestTimer();

  timerRemaining=timerDuration;

  updateTimerUI();
}

/* ADJUST TIMER */

function adjustRestTimer(seconds){
  if(!canEdit()) return;

  const wasRunning=timerRunning;

  const remaining=getTimerSeconds();

  timerDuration=Math.max(
    15,Math.min(
      600,timerDuration+seconds
    )
  );

  timerRemaining=Math.max(
    0,Math.min(
      timerDuration,remaining+seconds
    )
  );

  clearTimerInterval();

  timerEnd=null;
  timerRunning=false;
  timerPaused=false;

  if(wasRunning&&timerRemaining>0){
    startRestTimer(false);
  }else{
    updateTimerUI();
  }

  const duration=document.getElementById(
    "exercise-timer-duration"
  );

  if(duration){
    duration.textContent=timerDuration+"초";
  }
}

/* REST TIMER CARD */

function renderRestTimer(){
  const circumference=2*Math.PI*66;

  const ratio=Math.min(
    1,getTimerSeconds()/
      Math.max(1,timerDuration)
  );

  const editable=canEdit()&&
    !currentExercise.pain&&
    !currentExercise.reviewRequired;

  return `
  <section class="card"
    style="margin-bottom:14px">

    <div style="display:flex;
      align-items:center;gap:8px">

      <span style="color:#b7f536">
        ${icon("clock",20)}
      </span>

      <div style="flex:1">
        <strong>휴식 타이머</strong>

        <div style="color:#9ca69c;
          font-size:10px;margin-top:4px">
          REST TIMER
        </div>
      </div>

      <span id="exercise-timer-duration"
        style="color:#aab2aa;font-size:12px">
        ${timerDuration}초
      </span>

    </div>

    <div style="display:flex;
      align-items:center;justify-content:center;
      margin:20px 0">

      <div style="position:relative;
        width:180px;height:180px">

        <svg viewBox="0 0 160 160"
          width="180" height="180">

          <circle cx="80" cy="80" r="66"
            fill="none" stroke="#353d35"
            stroke-width="8"/>

          <circle id="exercise-timer-circle"
            cx="80" cy="80" r="66"
            fill="none" stroke="#b7f536"
            stroke-width="8"
            stroke-linecap="round"
            stroke-dasharray="${circumference}"
            stroke-dashoffset="${circumference*(1-ratio)}"
            transform="rotate(-90 80 80)"/>

        </svg>

        <div style="position:absolute;inset:0;
          display:flex;flex-direction:column;
          align-items:center;
          justify-content:center">

          <strong id="exercise-timer-display"
            style="font-size:38px;
            letter-spacing:-1px;
            font-variant-numeric:tabular-nums;
            color:#b7f536">

            ${formatTimer(getTimerSeconds())}

          </strong>

          <small id="exercise-timer-status"
            style="color:#9ca69c;font-size:11px;
            letter-spacing:1px">

            ${timerRunning?"RESTING":
              timerPaused?"PAUSED":
                timerRemaining===0
                  ?"REST COMPLETE":"READY"}

          </small>

        </div>

      </div>

    </div>

    <div style="display:grid;
      grid-template-columns:1fr 1.3fr 1fr;
      gap:8px">

      <button type="button"
        data-exercise-action="timer-minus"
        ${editable?"":"disabled"}
        style="background:#151815;
        color:#aab2aa;border:1px solid #353d35;
        border-radius:10px;padding:13px;
        font-weight:600">

        −15초

      </button>

      <button type="button"
        id="exercise-timer-button"
        data-exercise-action="timer-toggle"
        ${editable?"":"disabled"}
        style="display:flex;align-items:center;
        justify-content:center;gap:5px;
        background:#b7f536;color:#101210;
        border:0;border-radius:10px;
        padding:13px 6px;
        font-size:13px;font-weight:700">

        ${timerRunning
          ?icon("pause",17)+" 일시정지"
          :icon("play",17)+" 시작"}

      </button>

      <button type="button"
        data-exercise-action="timer-plus"
        ${editable?"":"disabled"}
        style="background:#151815;
        color:#aab2aa;border:1px solid #353d35;
        border-radius:10px;padding:13px;
        font-weight:600">

        +15초

      </button>

    </div>

    <button type="button"
      data-exercise-action="timer-reset"
      style="display:flex;align-items:center;
      justify-content:center;gap:7px;
      background:transparent;border:0;
      color:#aab2aa;margin:14px auto 0;
      font-size:12px">

      ${icon("reset",17)}
      타이머 초기화

    </button>

    <small style="display:block;
      text-align:center;color:#9ca69c;
      line-height:1.6;font-size:11px;
      margin-top:12px">

      세트 완료 시 휴식 타이머 자동 시작<br>
      화면 잠금 상태에서는 알림이 제한될 수 있습니다.

    </small>

  </section>`;
}

/* TIMER RESUME */

document.addEventListener(
  "visibilitychange",()=>{

    if(!document.hidden&&timerRunning){

      if(timerContext?.date!==selectedDate||
         timerContext?.exerciseId!==exerciseId){

        stopRestTimer();

        return;
      }

      tickRestTimer();
    }
  }
);

/* END PART 2/3 */
/* EXERCISE DETAIL V3 - PART 3/3 */

/* PREVIOUS TRAINING HISTORY */

function getHistory(){
  if(!selectedDate||!exerciseId) return [];

  return SMART_COACH.getExerciseHistory(
    exerciseId,
    historyRecords,
    SMART_COACH.addDays(selectedDate,-1)
  );
}

function getPreviousRecord(){
  return getHistory().at(-1)||null;
}

function renderPreviousRecord(){
  const previous=getPreviousRecord();

  return `
  <section class="card" style="margin-bottom:14px">

    <button type="button"
      data-exercise-action="toggle-history"
      aria-expanded="${expandedHistory}"
      style="display:flex;width:100%;
      justify-content:space-between;
      align-items:center;background:transparent;
      color:inherit;border:0;padding:0">

      <div style="text-align:left">
        <strong>이전 운동 기록</strong>
        <div style="color:#9ca69c;
          font-size:10px;margin-top:4px">
          PREVIOUS WORKOUT
        </div>
      </div>

      ${icon(expandedHistory?"up":"down",18)}

    </button>

    ${expandedHistory?`

      ${previous?`

        <div style="display:flex;
          justify-content:space-between;
          align-items:center;margin-top:15px">

          <span style="font-size:12px;color:#aab2aa">
            최근 운동일
          </span>

          <strong style="font-size:13px">
            ${esc(previous.date)}
          </strong>

        </div>

        <div style="display:grid;
          grid-template-columns:1fr 1fr 1fr;
          text-align:center;color:#9ca69c;
          font-size:11px;padding:14px 0 10px">

          <span>SET</span>
          <span>중량 (kg)</span>
          <span>반복 (회)</span>

        </div>

        ${previous.sets.map((set,index)=>`

          <div style="display:grid;
            grid-template-columns:1fr 1fr 1fr;
            text-align:center;
            padding:12px 0;
            border-top:1px solid #353d35;
            font-size:13px">

            <span style="color:#aab2aa">
              ${String(index+1).padStart(2,"0")}
            </span>

            <strong>
              ${set.weight===null
                ?"미입력":fmt(set.weight)}
            </strong>

            <strong>
              ${set.reps===null
                ?"미입력":fmt(set.reps)}
            </strong>

          </div>

        `).join("")}

        ${previous.difficulty!=null?`
          <div style="display:flex;
            justify-content:space-between;
            margin-top:12px;font-size:12px">

            <span style="color:#9ca69c">
              이전 운동 난이도
            </span>

            <span style="color:#b7f536">
              ${esc({
                1:"쉬움",
                2:"적당함",
                3:"힘듦",
                4:"매우 힘듦"
              }[previous.difficulty]||
                DIFFICULTIES[previous.difficulty]||
                previous.difficulty)}
            </span>

          </div>`:""}

        ${previous.pain?`
          <p style="color:#fbbf24;font-size:12px">
            이전 운동에 통증 기록이 있습니다.
          </p>`:""}

      `:`

        <div style="padding:30px 10px;
          text-align:center;color:#9ca69c;
          font-size:12px;line-height:1.7">

          이전 운동 기록이 없습니다.<br>
          첫 운동 기록부터 자동으로 저장됩니다.

        </div>

      `}

    `:""}

  </section>`;
}

/* COMPARABLE WEIGHT HISTORY */

function getComparableHistory(){

  const history=getHistory();

  const records=history.flatMap(session=>
    session.sets.filter(set=>
      set.weight!==null&&
      set.reps!==null&&
      set.reps>0
    ).map(set=>({
      date:session.date,
      weight:set.weight,
      reps:set.reps
    }))
  );

  if(!records.length){
    return {reps:null,records:[]};
  }

  const latest=records.at(-1);
  const reps=latest.reps;

  const grouped=new Map();

  for(const record of records){

    if(record.reps!==reps) continue;

    const previous=grouped.get(record.date);

    if(!previous||record.weight>previous.weight){
      grouped.set(record.date,record);
    }
  }

  return {
    reps,
    records:Array.from(grouped.values())
      .sort((a,b)=>a.date.localeCompare(b.date))
      .slice(-12)
  };
}

/* WEIGHT PROGRESS CHART */

function renderWeightChart(){

  const history=getComparableHistory();

  const data=history.records;

  if(!data.length){
    return `
      <div style="min-height:150px;
        display:flex;flex-direction:column;
        align-items:center;justify-content:center;
        gap:10px;text-align:center;
        color:#9ca69c;font-size:12px">

        ${icon("chart",36)}

        실제 중량 및 반복 횟수 기록이 없습니다.

      </div>`;
  }

  const width=320;
  const height=170;
  const left=38;
  const right=18;
  const top=18;
  const bottom=30;

  const weights=data.map(item=>item.weight);

  let min=Math.max(
    0,Math.floor(Math.min(...weights)-2)
  );

  let max=Math.ceil(Math.max(...weights)+2);

  if(max-min<4) max=min+4;

  const start=data[0].date;
  const end=data.at(-1).date;

  const span=Math.max(
    1,SMART_COACH.daysBetween(start,end)
  );

  const x=date=>data.length===1
    ?(left+width-right)/2
    :left+SMART_COACH.daysBetween(start,date)/
      span*(width-left-right);

  const y=weight=>top+
    (max-weight)/(max-min)*
    (height-top-bottom);

  const points=data.map(item=>({
    ...item,
    x:x(item.date),
    y:y(item.weight)
  }));

  const line=points.map(
    (point,index)=>
      `${index?"L":"M"} ${point.x} ${point.y}`
  ).join(" ");

  const ticks=Array.from(
    {length:5},
    (_,index)=>max-(max-min)*index/4
  );

  const first=data[0].weight;
  const latest=data.at(-1).weight;

  const difference=data.length>1
    ?latest-first:null;

  return `

    <div style="display:flex;
      align-items:center;
      justify-content:space-between;
      margin:14px 0">

      <small style="color:#9ca69c">
        동일 반복 횟수 · ${history.reps}회 기준
      </small>

      <strong style="color:#b7f536;
        font-size:13px">

        ${difference===null?"비교 기록 부족":
          (difference>0?"+":"")+
            fmt(difference)+" kg"}

      </strong>

    </div>

    <svg viewBox="0 0 ${width} ${height}"
      width="100%" role="img"
      aria-label="실제 운동 중량 변화 그래프">

      ${ticks.map(weight=>`

        <line x1="${left}" y1="${y(weight)}"
          x2="${width-right}" y2="${y(weight)}"
          stroke="#353d35"
          stroke-dasharray="3 4"/>

        <text x="${left-6}" y="${y(weight)+3}"
          text-anchor="end"
          fill="#9ca69c" font-size="10">
          ${fmt(weight,1)}
        </text>

      `).join("")}

      ${points.length>1?`

        <path d="${line}"
          stroke="#b7f536"
          stroke-width="2.5"
          stroke-linejoin="round"
          fill="none"/>

      `:""}

      ${points.map(point=>`

        <circle cx="${point.x}"
          cy="${point.y}" r="4"
          fill="#b7f536">

          <title>
            ${point.date}:
            ${point.weight}kg × ${point.reps}회
          </title>

        </circle>

      `).join("")}

      ${points.filter((point,index)=>
        index===0||
        index===points.length-1||
        points.length<=4
      ).map(point=>`

        <text x="${point.x}"
          y="${height-8}"
          text-anchor="middle"
          fill="#9ca69c"
          font-size="10">

          ${point.date.slice(5).replace("-","/")}

        </text>

      `).join("")}

    </svg>

    <div style="display:grid;
      grid-template-columns:1fr 1fr;
      gap:8px;margin-top:10px">

      ${stat("비교 시작 중량",fmt(first),"kg")}
      ${stat("최근 기록 중량",fmt(latest),"kg")}

    </div>

    <small style="display:block;
      color:#9ca69c;font-size:11px;
      line-height:1.6;margin-top:12px">

      실제 완료 세트만 사용하며,
      반복 횟수가 동일한 기록의 중량을 비교합니다.

    </small>`;
}

function renderProgressCard(){

  return `
  <section class="card"
    style="margin-bottom:14px">

    ${sectionTitle(
      "중량 변화 그래프",
      "WEIGHT PROGRESS"
    )}

    ${renderWeightChart()}

  </section>`;
}

/* NEXT WORKOUT RECOMMENDATION */

function getRecommendation(){

  if(!currentExercise) return null;

  const records=historyRecords.filter(item=>
    !(item.date===selectedDate&&
      item.exerciseId===exerciseId)
  );

  if(selectedDate<=today()){

    records.push({
      ...clone(currentExercise),
      date:selectedDate
    });
  }

  const info=exerciseInfo||{};

  const recommendation=
    SMART_COACH.buildLoadRecommendations(
      [exerciseId],
      records,
      recoverySummary,
      {
        date:selectedDate,

        exerciseSettings:{
          [exerciseId]:{

            minReps:currentExercise.minReps,

            maxReps:currentExercise.maxReps,

            targetSets:
              currentExercise.recommendedSets,

            increment:
              info.weightIncrement??
              info.increment??null,

            bodyweight:
              info.equipment==="bodyweight"||
              toArray(info.equipment)
                .includes("bodyweight")
          }
        }
      }
    )[exerciseId];

  if(!recommendation) return null;

  if(currentExercise.pain||
     currentExercise.reviewRequired){

    return {
      ...recommendation,
      action:"stop_review",
      recommendedWeight:null,
      reason:
        "통증 기록을 확인할 때까지 중량 추천을 보류합니다."
    };
  }

  return recommendation;
}

function renderNextRecommendation(){

  const recommendation=getRecommendation();

  if(!recommendation){
    return `
      <p style="font-size:12px;color:#9ca69c">
        추천에 필요한 운동 기록이 없습니다.
      </p>`;
  }

  const weight=recommendation.currentWeight;

  const next=recommendation.recommendedWeight;

  const blocked=
    recommendation.action==="stop_review";

  const labels={
    initial:"첫 운동",
    maintain:"현재 중량 유지",
    increase:"중량 증가 추천",
    decrease:"중량 감소 추천",
    recovery:"회복 우선",
    insufficient:"기록 부족",
    stop_review:"운동 검토 필요",
    reps_progress:"반복 횟수 개선"
  };

  const difference=
    weight!==null&&next!==null
      ?next-weight:null;

  return `

    <div style="display:flex;
      justify-content:space-between;
      align-items:center;
      gap:8px;margin-bottom:14px">

      <strong style="font-size:15px">
        다음 운동 추천
      </strong>

      <span style="font-size:11px;
        color:${blocked?"#fbbf24":"#b7f536"}">

        ${esc(labels[recommendation.action]||
          "기록 분석")}

      </span>

    </div>

    <div style="display:grid;
      grid-template-columns:1fr 1fr;
      gap:8px">

      <div style="background:#151815;
        border-radius:10px;padding:14px">

        <small style="color:#9ca69c">
          최근 기록 중량
        </small>

        <div style="font-size:26px;
          font-weight:800;margin-top:7px">

          ${weight===null?"—":fmt(weight)}

          ${weight===null?"":`
            <small style="font-size:12px">kg</small>
          `}

        </div>

      </div>

      <div style="background:#303b24;
        border:1px solid #526d29;
        border-radius:10px;padding:14px">

        <small style="color:#aab2aa">
          다음 추천 중량
        </small>

        <div style="font-size:26px;
          font-weight:800;color:#b7f536;
          margin-top:7px">

          ${blocked?"보류":
            next===null?"미정":fmt(next)}

          ${!blocked&&next!==null?`
            <small style="font-size:12px">kg</small>
          `:""}

        </div>

        ${difference!==null&&difference!==0?`

          <small style="color:#b7f536">

            ${difference>0?"+":""}
            ${fmt(difference)}kg

          </small>`:""}

      </div>

    </div>

    <div style="padding:13px;
      background:#151815;
      border-radius:10px;margin-top:13px;
      font-size:13px;line-height:1.7;
      color:#dce2dc">

      ${esc(recommendation.reason||
        "실제 운동 기록을 더 확인합니다.")}

    </div>

    <small style="display:block;
      margin-top:12px;color:#9ca69c;
      font-size:11px;line-height:1.6">

      실제 중량, 반복 횟수, 난이도 및
      회복 상태를 기준으로 계산한 추천입니다.
      정확한 자세와 안전을 우선하세요.

    </small>`;
}

function renderCoachCard(){

  return `
  <section class="card"
    style="margin-bottom:14px;
    border:1px solid #526d29">

    <div style="display:flex;
      align-items:center;gap:8px;
      color:#b7f536;margin-bottom:16px">

      ${icon("target",20)}

      <strong style="font-size:12px;
        letter-spacing:1px">
        SMART COACH
      </strong>

    </div>

    <div id="exercise-next-recommendation">

      ${renderNextRecommendation()}

    </div>

  </section>`;
}

/* WORKOUT SESSION SUMMARY */

function getSessionSummary(){

  const sets=currentExercise?.sets||[];

  const completed=sets.filter(
    set=>set.completed===true
  );

  const recorded=completed.filter(set=>
    set.actualWeight!==null&&
    set.actualReps!==null
  );

  const volume=recorded.reduce(
    (total,set)=>
      total+set.actualWeight*set.actualReps,
    0
  );

  return {
    completedSets:completed.length,
    totalSets:sets.length,
    recordedSets:recorded.length,
    volume:recorded.length>0?volume:null,
    volumeComplete:
      completed.length>0&&
      completed.length===recorded.length
  };
}

function renderSessionSummary(){

  const summary=getSessionSummary();

  return `
  <section class="card"
    style="margin-bottom:14px">

    ${sectionTitle(
      "현재 운동 기록",
      "SESSION SUMMARY"
    )}

    <div style="display:grid;
      grid-template-columns:1fr 1fr;
      gap:8px">

      ${stat(
        "완료 세트",
        summary.completedSets+
          " / "+summary.totalSets,
        ""
      )}

      ${stat(
        summary.volumeComplete
          ?"총 운동량":"기록된 운동량",
        summary.volume===null
          ?"—":fmt(summary.volume),
        summary.volume===null?"":"kg·회"
      )}

    </div>

    ${!summary.volumeComplete&&
       summary.completedSets>0?`

      <small style="display:block;
        color:#9ca69c;font-size:11px;
        margin-top:10px">

        실제 중량 또는 반복 횟수가
        미입력된 세트는 운동량 계산에서 제외됩니다.

      </small>`:""}

  </section>`;
}

/* MAIN PAGE RENDERING */

function paint(){

  const root=getRoot();

  if(!root||!currentExercise) return;

  root.innerHTML=`

    <div class="exercise-detail-content"
      style="width:100%;min-width:0">

      ${renderHeader()}

      ${renderExerciseMedia()}

      ${renderMuscleCard()}

      ${renderGuide()}

      ${renderPrecautions()}

      ${renderRecommendation()}

      ${renderSetRecords()}

      ${renderDifficulty()}

      ${renderRestTimer()}

      ${renderSessionSummary()}

      ${renderPreviousRecord()}

      ${renderProgressCard()}

      ${renderCoachCard()}

      <button type="button"
        data-exercise-action="back"
        style="width:100%;padding:15px;
        background:#b7f536;color:#101210;
        border:0;border-radius:12px;
        font-size:14px;font-weight:700;
        margin-bottom:20px">

        홈 화면으로 돌아가기

      </button>

    </div>`;

  root.onclick=handleClick;

  root.onchange=handleChange;

  updateTimerUI();

  updateSaveIndicator();
}

/* INPUT EVENT HANDLER */

async function handleChange(event){

  const element=event.target;

  if(!canEdit()||!currentExercise) return;

  if(element.id==="exercise-pain-input"){

    return setPain(element.checked);
  }

  if(element.dataset.setField){

    return changeSetValue(element);
  }
}

/* BUTTON EVENT HANDLER */

async function handleClick(event){

  const element=event.target.closest(
    "[data-exercise-action]"
  );

  if(!element||element.disabled) return;

  if(busy){
    notify("현재 기록을 저장하고 있습니다.");
    return;
  }

  const action=element.dataset.exerciseAction;

  try{

    switch(action){

      case "back":

        await saveQueue.catch(()=>{});

        stopRestTimer();

        return navigate("home",{
          date:selectedDate
        });

      case "toggle-guide":

        expandedGuide=!expandedGuide;

        return paint();

      case "toggle-precautions":

        expandedPrecautions=
          !expandedPrecautions;

        return paint();

      case "toggle-history":

        expandedHistory=!expandedHistory;

        return paint();

      case "timer-toggle":

        if(timerRunning){
          return pauseRestTimer();
        }

        return startRestTimer();

      case "timer-minus":

        return adjustRestTimer(-15);

      case "timer-plus":

        return adjustRestTimer(15);

      case "timer-reset":

        return resetRestTimer();

      case "toggle-set":

        return toggleSet(
          element.dataset.setId
        );

      case "add-set":

        return addSet();

      case "delete-set":

        return deleteSet(
          element.dataset.setId
        );

      case "difficulty":

        return setDifficulty(
          element.dataset.value
        );

      case "retry-save":

        return saveRecord();
    }

  }catch(error){

    notify(
      error.message||
      "운동 기록 처리 중 오류가 발생했습니다."
    );
  }
}

/* LOAD EXERCISE DETAIL */

async function render(options={}){

  const root=getRoot();

  if(!root||busy) return;

  if(typeof options==="string"){
    options={exerciseId:options};
  }

  const token=++renderToken;

  const nextDate=
    options.date||selectedDate||today();

  const nextId=
    options.exerciseId||
    options.id||
    exerciseId;

  const changed=
    nextDate!==selectedDate||
    nextId!==exerciseId;

  if(changed){
    stopRestTimer();
  }

  selectedDate=nextDate;
  exerciseId=nextId;

  root.innerHTML=`

    <div class="card"
      style="padding:30px;text-align:center">

      <div style="color:#b7f536">
        ${icon("dumbbell",36)}
      </div>

      <p style="color:#aab2aa;font-size:13px">
        운동 정보를 불러오는 중
      </p>

    </div>`;

  try{

    await saveQueue.catch(()=>{});

    if(!validDate(selectedDate)||
       selectedDate<START_DATE||
       selectedDate>END_DATE){

      throw new Error(
        "선택한 날짜를 확인해주세요."
      );
    }

    if(!exerciseId){

      throw new Error(
        "선택된 운동이 없습니다."
      );
    }

    let state=await loadState();

    const plan=await resolvePlan(
      selectedDate,state
    );

    if(token!==renderToken) return;

    if(!plan){

      throw new Error(
        "선택한 날짜의 운동 계획이 없습니다."
      );
    }

    const item=getExerciseFromPlan(
      plan,exerciseId
    );

    if(!item){

      throw new Error(
        "해당 날짜에 선택한 운동이 없습니다."
      );
    }

    state=await loadState();

    if(token!==renderToken) return;

    currentState=state;

    currentPlan=plan;

    exerciseInfo=getExerciseInfo(
      exerciseId
    );

    currentExercise=normalizeExercise(
      item
    );

    historyRecords=getRecordCollection(
      state
    );

    recoverySummary=
      SMART_COACH.analyzeRecovery(
        state.recoveryRecords??
        state.recovery??{},
        selectedDate
      );

    if(changed){

      saveError=null;
      pendingSave=false;

      expandedGuide=true;
      expandedPrecautions=false;
      expandedHistory=true;

      initializeTimer();
    }

    paint();

  }catch(error){

    if(token!==renderToken) return;

    currentExercise=null;

    root.innerHTML=`

      <div class="card"
        style="text-align:center;padding:25px">

        <div style="color:#fbbf24">
          ${icon("warning",30)}
        </div>

        <h3 style="font-size:16px">
          운동 상세 화면 확인
        </h3>

        <p style="font-size:13px;
          color:#aab2aa;line-height:1.7">

          ${esc(error.message||
            "운동 정보를 불러올 수 없습니다.")}

        </p>

        <button type="button"
          data-exercise-action="back"
          class="btn btn-primary">

          홈 화면으로 돌아가기

        </button>

      </div>`;

    root.onclick=handleClick;
  }
}

/* INITIALIZATION */

async function init(options={}){

  if(options.adapter){

    configure(options.adapter);
  }

  return render(options);
}

function open(date,id){

  if(typeof date==="object"){

    return render(date);
  }

  return render({
    date,
    exerciseId:id
  });
}

function getSelectedExercise(){

  return clone(currentExercise);
}

function getSelectedDate(){

  return selectedDate;
}

function getSelectedExerciseId(){

  return exerciseId;
}

async function flush(){

  try{

    await saveQueue;

    return !saveError;

  }catch(error){

    return false;
  }
}

function destroy(){

  renderToken++;

  stopRestTimer();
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

  if(formatTimer(90)!=="01:30"){

    errors.push(
      "휴식 타이머 계산 오류"
    );
  }

  const sample=normalizeSet({
    plannedWeight:30,
    plannedReps:12,
    actualWeight:null,
    actualReps:null,
    completed:true
  },0);

  if(sample.actualWeight!==null||
     sample.actualReps!==null){

    errors.push(
      "추천 수치와 실제 기록 구분 오류"
    );
  }

  if(validateSetValue(
    "actualReps","12"
  ).valid!==true){

    errors.push(
      "반복 횟수 입력 검증 오류"
    );
  }

  if(validateSetValue(
    "actualWeight","-1"
  ).valid!==false){

    errors.push(
      "중량 입력 검증 오류"
    );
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

  DIFFICULTIES,

  MUSCLE_NAMES,

  MUSCLES:MUSCLE_NAMES,

  EQUIPMENT_NAMES,

  configure,

  init,

  render,

  refresh:render,

  open,

  destroy,

  flush,

  getSelectedExercise,

  getSelectedDate,

  getSelectedExerciseId,

  getHistory,

  getPreviousRecord,

  getRecommendation,

  getComparableHistory,

  getSessionSummary,

  getRecordCollection,

  collectHistory:getRecordCollection,

  normalizeSet,

  startRestTimer,

  pauseRestTimer,

  resetRestTimer,

  stopRestTimer,

  startTimer:startRestTimer,

  pauseTimer:pauseRestTimer,

  resetTimer:resetRestTimer,

  stopTimer:stopRestTimer,

  validate

});

})();

window.ExercisePage=window.EXERCISE;
window.EXERCISE_DETAIL=window.EXERCISE;

/* END PART 3/3 */
/* END OF EXERCISE.JS */
