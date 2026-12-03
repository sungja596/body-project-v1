/* ==================================================
   BODY PROJECT V1.0
   DATABASE SYSTEM
   IndexedDB / Local Storage Management
================================================== */

"use strict";

window.DB = (() => {

  const DB_NAME = "BODY_PROJECT_V1";
  const DB_VERSION = 1;
  const SCHEMA_VERSION = 1;

  const STORE_NAME = "app_data";
  const STATE_KEY = "main";

  const BACKUP_FORMAT = "BODY_PROJECT_BACKUP";

  let connection = null;
  let opening = null;

  const listeners = new Set();

  /* ================================================
     DATE UTILITIES
  ================================================ */

  function today() {
    return formatDate(new Date());
  }

  function formatDate(date) {
    const year = date.getFullYear();
    const month = String(
      date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function parseDate(value) {

    if (
      typeof value !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
      throw new Error("잘못된 날짜 형식입니다.");
    }

    const [year, month, day] =
      value.split("-").map(Number);

    const date = new Date(
      year, month - 1, day, 12, 0, 0
    );

    if (formatDate(date) !== value) {
      throw new Error("존재하지 않는 날짜입니다.");
    }

    return date;
  }

  function addDays(value, amount) {

    const date = parseDate(value);

    date.setDate(
      date.getDate() + Number(amount)
    );

    return formatDate(date);
  }

  function daysBetween(start, end) {

    const a = parseDate(start);
    const b = parseDate(end);

    return Math.round(
      (Date.UTC(
        b.getFullYear(),
        b.getMonth(),
        b.getDate()
      ) -
      Date.UTC(
        a.getFullYear(),
        a.getMonth(),
        a.getDate()
      )) / 86400000
    );
  }

  function dateRange(start, end) {

    const total = daysBetween(start, end);

    if (total < 0 || total > 3660) {
      throw new Error("날짜 범위를 확인해주세요.");
    }

    return Array.from(
      { length: total + 1 },
      (_, i) => addDays(start, i)
    );
  }

  function uid() {

    if (
      window.crypto &&
      typeof window.crypto.randomUUID === "function"
    ) {
      return window.crypto.randomUUID();
    }

    return Date.now().toString(36) +
      "-" +
      Math.random().toString(36).slice(2, 12);
  }

  function clone(value) {

    if (value === undefined) {
      return undefined;
    }

    return JSON.parse(JSON.stringify(value));
  }

  /* ================================================
     DEFAULT PROFILE
  ================================================ */

  function defaultProfile() {

    return {

      configured: false,

      name: "",

      gender: "",
      age: null,
      height: null,

      startWeight: null,
      goalWeight: null,

      startDate: today(),
      goalDate: "",

      experience: "beginner",

      goalType: "fat_loss",

      trainingType: "auto",
      trainingStage: "adaptation",

      workoutLocation: "gym",

      availableDays: [
        true, true, true, true,
        true, true, true
      ],

      equipment: [],

      exerciseRestrictions: [],
      excludedExercises: [],

      lifestyle: {

        weekday: {

          wakeTime: "07:00",
          workStart: "09:30",

          lunchStart: "12:00",
          lunchEnd: "13:00",

          workEnd: "18:30",
          sleepTime: "23:30",

          morningWorkout: true,
          eveningWorkout: true,

          morningStart: "07:15",
          eveningStart: "19:30",

          morningAvailableMinutes: 45,
          eveningAvailableMinutes: 75

        },

        weekend: {

          wakeTime: "08:00",
          sleepTime: "23:30",

          morningWorkout: true,
          eveningWorkout: true,

          morningStart: "09:00",
          eveningStart: "18:00",

          morningAvailableMinutes: 45,
          eveningAvailableMinutes: 75

        }

      },

      nutrition: {

        mode: "auto",

        calories: null,
        protein: null,
        carbs: null,
        fat: null,

        cuisine: "korean_japanese",

        preferredFoods: [],
        excludedFoods: [],
        allergies: [],

        mealsPerDay: 3,

        snackEnabled: true

      },

      shopping: {

        defaultDays: 3,

        prioritizeInventory: true,
        recommendAdditionalFoods: true,

        country: "JP",
        language: "ko_ja"

      },

      freeMeal: {

        enabled: true,

        type: "meal",
        frequency: 7,

        weekday: 6,
        meal: "dinner"

      },

      recovery: {

        recordSleep: true,
        recordFatigue: true

      },

      automation: {

        analysis: true,
        strength: true,
        cardio: true,
        nutrition: true,
        schedule: true,

        requireMajorChangeApproval: true

      }

    };
  }

  /* ================================================
     INITIAL DATABASE STATE
  ================================================ */

  function initialState() {

    const now = new Date().toISOString();

    return {

      schemaVersion: SCHEMA_VERSION,

      revision: 0,

      createdAt: now,
      updatedAt: now,

      profile: defaultProfile(),

      weights: {},

      measurements: {},

      conditions: {},

      workouts: {},

      cardio: {},

      meals: {},

      dailyChecks: {},

      inventory: {},

      inventoryTransactions: {},

      leftovers: {},

      shoppingLists: {},

      schedules: {},

      scheduleOverrides: {},

      personalEvents: {},

      exerciseOverrides: {},

      customFoods: {},

      customRecipes: {},

      customExercises: {},

      plans: {

        currentVersion: 0,

        current: null,

        history: []

      },

      analysis: {

        lastRun: null,

        lastPlanChange: null,

        daily: {},

        weekly: {},

        monthly: {},

        recommendations: [],

        pendingChanges: []

      },

      settings: {

        selectedDate: today(),

        selectedPage: "home",

        lastBackup: null,

        onboardingCompleted: false

      }

    };
  }

  /* ================================================
     DATA VALIDATION
  ================================================ */

  function isObject(value) {

    return value !== null &&
      typeof value === "object" &&
      !Array.isArray(value);
  }

  function validateTree(value, depth = 0) {

    if (depth > 60) {
      throw new Error("데이터 구조가 너무 복잡합니다.");
    }

    if (value === null) {
      return;
    }

    const type = typeof value;

    if (type === "number") {

      if (!Number.isFinite(value)) {
        throw new Error("잘못된 숫자입니다.");
      }

      return;
    }

    if (
      type === "string" ||
      type === "boolean"
    ) {
      return;
    }

    if (type !== "object") {
      throw new Error("저장할 수 없는 데이터입니다.");
    }

    if (
      !Array.isArray(value) &&
      Object.getPrototypeOf(value) !== Object.prototype &&
      Object.getPrototypeOf(value) !== null
    ) {
      throw new Error("지원하지 않는 객체입니다.");
    }

    for (const key of Object.keys(value)) {

      if (
        key === "__proto__" ||
        key === "prototype" ||
        key === "constructor"
      ) {
        throw new Error("허용되지 않는 데이터 키입니다.");
      }

      validateTree(value[key], depth + 1);
    }
  }

  function mergeDefaults(defaults, supplied) {

    if (!isObject(supplied)) {
      throw new Error("잘못된 설정 데이터입니다.");
    }

    const result = clone(defaults);

    for (const key of Object.keys(supplied)) {

      if (
        isObject(result[key]) &&
        isObject(supplied[key])
      ) {

        result[key] = mergeDefaults(
          result[key],
          supplied[key]
        );

      } else {

        result[key] = clone(supplied[key]);

      }
    }

    return result;
  }

  const MAP_FIELDS = [

    "weights",
    "measurements",
    "conditions",
    "workouts",
    "cardio",
    "meals",
    "dailyChecks",
    "inventory",
    "inventoryTransactions",
    "leftovers",
    "shoppingLists",
    "schedules",
    "scheduleOverrides",
    "personalEvents",
    "exerciseOverrides",
    "customFoods",
    "customRecipes",
    "customExercises"

  ];

  function normalizeState(data) {

    if (!isObject(data)) {
      throw new Error("데이터 형식이 올바르지 않습니다.");
    }

    validateTree(data);

    if (data.schemaVersion !== SCHEMA_VERSION) {
      throw new Error(
        "지원하지 않는 데이터 버전입니다."
      );
    }

    const state = mergeDefaults(
      initialState(),
      data
    );

    for (const field of MAP_FIELDS) {

      if (!isObject(state[field])) {
        throw new Error(
          field + " 데이터 형식이 올바르지 않습니다."
        );
      }
    }

    if (
      !isObject(state.profile) ||
      !isObject(state.plans) ||
      !isObject(state.analysis) ||
      !isObject(state.settings) ||
      !Array.isArray(state.plans.history) ||
      !Array.isArray(state.analysis.recommendations) ||
      !Array.isArray(state.analysis.pendingChanges)
    ) {
      throw new Error("필수 데이터 구조가 잘못되었습니다.");
    }

    if (
      !Number.isInteger(state.revision) ||
      state.revision < 0
    ) {
      throw new Error("잘못된 데이터 리비전입니다.");
    }

    for (const [date, record] of
      Object.entries(state.weights)) {

      parseDate(date);

      if (
        !isObject(record) ||
        typeof record.weight !== "number" ||
        !Number.isFinite(record.weight) ||
        record.weight <= 0
      ) {
        throw new Error(
          date + " 체중 기록이 잘못되었습니다."
        );
      }
    }

    for (const [date, record] of
      Object.entries(state.measurements)) {

      parseDate(date);

      if (!isObject(record)) {
        throw new Error("신체 기록 형식 오류");
      }

      for (const field of [
        "bodyFat",
        "muscleMass",
        "waist"
      ]) {

        const value = record[field];

        if (
          value !== null &&
          value !== undefined &&
          (
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value <= 0 ||
            (field === "bodyFat" && value > 100)
          )
        ) {
          throw new Error(
            date + " 신체 측정값 오류"
          );
        }
      }
    }

    return state;
  }

  /* ================================================
     DATABASE CONNECTION
  ================================================ */

  function open() {

    if (connection) {
      return Promise.resolve(connection);
    }

    if (opening) {
      return opening;
    }

    opening = new Promise((resolve, reject) => {

      if (!window.indexedDB) {

        reject(new Error(
          "이 브라우저는 IndexedDB를 지원하지 않습니다."
        ));

        return;
      }

      const request = indexedDB.open(
        DB_NAME,
        DB_VERSION
      );

      request.onupgradeneeded = () => {

        const database = request.result;

        if (
          !database.objectStoreNames.contains(STORE_NAME)
        ) {

          const store = database.createObjectStore(
            STORE_NAME
          );

          store.put(
            initialState(),
            STATE_KEY
          );
        }
      };

      request.onsuccess = () => {

        connection = request.result;

        connection.onversionchange = () => {

          connection.close();
          connection = null;
          opening = null;

        };

        connection.onclose = () => {

          connection = null;
          opening = null;

        };

        resolve(connection);
      };

      request.onerror = () => {

        reject(
          request.error ||
          new Error("데이터베이스 연결 실패")
        );

      };

      request.onblocked = () => {

        reject(new Error(
          "다른 BODY PROJECT 화면을 닫고 다시 실행해주세요."
        ));

      };

    });

    opening.catch(() => {
      opening = null;
    });

    return opening;
  }

  /* ================================================
     INITIALIZATION
  ================================================ */

  async function init() {

    await open();

    return getState();
  }

  /* ================================================
     READ DATABASE
  ================================================ */

  async function getState() {

    const database = await open();

    return new Promise((resolve, reject) => {

      const transaction = database.transaction(
        STORE_NAME,
        "readonly"
      );

      const store = transaction.objectStore(
        STORE_NAME
      );

      const request = store.get(STATE_KEY);

      request.onsuccess = () => {

        try {

          if (!request.result) {
            throw new Error(
              "저장 데이터가 존재하지 않습니다."
            );
          }

          resolve(
            normalizeState(request.result)
          );

        } catch (error) {

          reject(error);

        }
      };

      request.onerror = () => {

        reject(
          request.error ||
          new Error("데이터 조회 실패")
        );

      };

      transaction.onabort = () => {

        reject(
          transaction.error ||
          new Error("데이터 조회 중단")
        );

      };

    });
  }

  /* ================================================
     DATABASE CHANGE LISTENERS
  ================================================ */

  function subscribe(callback) {

    if (typeof callback !== "function") {
      throw new Error("잘못된 콜백입니다.");
    }

    listeners.add(callback);

    return () => listeners.delete(callback);
  }

  function notify(state, reason) {

    for (const callback of listeners) {

      try {

        callback(
          clone(state),
          reason
        );

      } catch (error) {

        console.error(
          "BODY PROJECT listener error",
          error
        );

      }
    }

    window.dispatchEvent(
      new CustomEvent(
        "bodyproject:datachange",
        {
          detail: {
            revision: state.revision,
            reason
          }
        }
      )
    );
  }

  /* ================================================
     ATOMIC DATABASE UPDATE
  ================================================ */

  async function update(mutator, reason = "update") {

    if (typeof mutator !== "function") {
      throw new Error("잘못된 수정 요청입니다.");
    }

    const database = await open();

    return new Promise((resolve, reject) => {

      const transaction = database.transaction(
        STORE_NAME,
        "readwrite"
      );

      const store = transaction.objectStore(
        STORE_NAME
      );

      let nextState = null;
      let failure = null;

      transaction.oncomplete = () => {

        if (nextState === null) {

          reject(
            new Error("저장된 데이터가 없습니다.")
          );

          return;
        }

        notify(nextState, reason);

        resolve(clone(nextState));

      };

      transaction.onabort = () => {

        reject(
          failure ||
          transaction.error ||
          new Error("데이터 저장 실패")
        );

      };

      transaction.onerror = () => {

        failure =
          failure ||
          transaction.error;

      };

      const request = store.get(STATE_KEY);

      request.onsuccess = () => {

        try {

          if (!request.result) {
            throw new Error("기존 데이터가 없습니다.");
          }

          const state = normalizeState(
            request.result
          );

          const draft = clone(state);

          const result = mutator(draft);

          if (
            result &&
            typeof result.then === "function"
          ) {
            throw new Error(
              "데이터 수정 함수는 동기 방식이어야 합니다."
            );
          }

          nextState = normalizeState(
            result === undefined ? draft : result
          );

          nextState.revision =
            state.revision + 1;

          nextState.updatedAt =
            new Date().toISOString();

          store.put(
            nextState,
            STATE_KEY
          );

        } catch (error) {

          failure = error;

          transaction.abort();

        }
      };

      request.onerror = () => {

        failure = request.error;

      };

    });
  }

  /* ================================================
     GENERIC COLLECTION MANAGEMENT
  ================================================ */

  function checkCollection(collection) {

    if (!MAP_FIELDS.includes(collection)) {

      throw new Error(
        "허용되지 않는 데이터 영역입니다."
      );

    }
  }

  function checkKey(key) {

    if (
      typeof key !== "string" ||
      key.length === 0 ||
      [
        "__proto__",
        "prototype",
        "constructor"
      ].includes(key)
    ) {
      throw new Error("잘못된 데이터 키입니다.");
    }
  }

  async function get(collection, key) {

    checkCollection(collection);

    const state = await getState();

    if (key === undefined) {
      return clone(state[collection]);
    }

    checkKey(key);

    if (
      !Object.prototype.hasOwnProperty.call(
        state[collection],
        key
      )
    ) {
      return null;
    }

    return clone(state[collection][key]);
  }

  async function put(collection, key, value) {

    checkCollection(collection);
    checkKey(key);
    validateTree(value);

    return update(state => {

      state[collection][key] = clone(value);

    }, collection + ":put");
  }

  async function remove(collection, key) {

    checkCollection(collection);
    checkKey(key);

    return update(state => {

      delete state[collection][key];

    }, collection + ":remove");
  }

  async function getRange(
    collection,
    start,
    end
  ) {

    checkCollection(collection);

    parseDate(start);
    parseDate(end);

    const records = await get(collection);

    return Object.entries(records)

      .filter(([date]) =>
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        date >= start &&
        date <= end
      )

      .sort((a, b) =>
        a[0].localeCompare(b[0])
      )

      .map(([date, data]) => ({
        date,
        data: clone(data)
      }));

  }

  /* ================================================
     PROFILE MANAGEMENT
  ================================================ */

  async function getProfile() {

    const state = await getState();

    return clone(state.profile);
  }

  async function saveProfile(patch) {

    validateTree(patch);

    return update(state => {

      state.profile = mergeDefaults(
        state.profile,
        patch
      );

    }, "profile:save");
  }

  /* ================================================
     WEIGHT RECORDS
  ================================================ */

  async function saveWeight(date, value) {

    parseDate(date);

    const weight = Number(value);

    if (
      value === "" ||
      value === null ||
      !Number.isFinite(weight) ||
      weight <= 0 ||
      weight > 500
    ) {

      throw new Error(
        "올바른 체중을 입력해주세요."
      );

    }

    return update(state => {

      const old = state.weights[date];

      state.weights[date] = {

        date,

        weight: Math.round(weight * 100) / 100,

        createdAt:
          old?.createdAt ||
          new Date().toISOString(),

        updatedAt:
          new Date().toISOString()

      };

    }, "weight:save");
  }

  async function getWeight(date) {

    parseDate(date);

    const record = await get(
      "weights",
      date
    );

    return record?.weight ?? null;
  }

  async function deleteWeight(date) {

    parseDate(date);

    return remove("weights", date);
  }

  async function getWeightHistory(start, end) {

    const records = await getRange(
      "weights",
      start,
      end
    );

    return records.map(record => ({
      date: record.date,
      weight: record.data.weight
    }));
  }

  /* ================================================
     BODY MEASUREMENTS
  ================================================ */

  async function saveMeasurement(date, patch) {

    parseDate(date);

    if (!isObject(patch)) {
      throw new Error("잘못된 신체 측정값입니다.");
    }

    return update(state => {

      const old = state.measurements[date] || {};

      const record = {

        date,

        bodyFat: old.bodyFat ?? null,

        muscleMass: old.muscleMass ?? null,

        waist: old.waist ?? null,

        createdAt:
          old.createdAt ||
          new Date().toISOString()

      };

      for (const field of [
        "bodyFat",
        "muscleMass",
        "waist"
      ]) {

        if (!(field in patch)) {
          continue;
        }

        if (patch[field] === "") {
          continue;
        }

        if (patch[field] === null) {

          record[field] = null;

          continue;
        }

        const value = Number(patch[field]);

        if (
          !Number.isFinite(value) ||
          value <= 0 ||
          (field === "bodyFat" && value > 100)
        ) {

          throw new Error(
            "측정값을 확인해주세요."
          );

        }

        record[field] = value;
      }

      if (
        record.bodyFat === null &&
        record.muscleMass === null &&
        record.waist === null
      ) {

        delete state.measurements[date];

      } else {

        record.updatedAt =
          new Date().toISOString();

        state.measurements[date] = record;

      }

    }, "measurement:save");
  }

  async function getMeasurements(start, end) {

    const records = await getRange(
      "measurements",
      start,
      end
    );

    return records.map(record => record.data);
  }

  /* ================================================
     DAILY CONDITION
  ================================================ */

  async function saveCondition(date, patch) {

    parseDate(date);

    if (!isObject(patch)) {
      throw new Error("잘못된 컨디션 기록입니다.");
    }

    return update(state => {

      const record = {

        sleepHours: null,

        fatigue: null,

        pain: null,

        ...state.conditions[date],

        ...patch,

        date,

        updatedAt: new Date().toISOString()

      };

      if (
        record.sleepHours !== null &&
        (
          typeof record.sleepHours !== "number" ||
          record.sleepHours < 0 ||
          record.sleepHours > 24
        )
      ) {
        throw new Error("수면시간을 확인해주세요.");
      }

      if (
        record.fatigue !== null &&
        !["low", "normal", "high"].includes(
          record.fatigue
        )
      ) {
        throw new Error("피로도를 확인해주세요.");
      }

      state.conditions[date] = record;

    }, "condition:save");
  }

  /* ================================================
     DAILY RECORD MANAGEMENT
  ================================================ */

  async function getDailyRecord(date) {

    parseDate(date);

    const state = await getState();

    return {

      date,

      weight:
        state.weights[date]?.weight ?? null,

      measurement:
        clone(state.measurements[date] || null),

      condition:
        clone(state.conditions[date] || null),

      workout:
        clone(state.workouts[date] || null),

      cardio:
        clone(state.cardio[date] || null),

      meals:
        clone(state.meals[date] || null),

      checks:
        clone(state.dailyChecks[date] || {}),

      schedule:
        clone(state.schedules[date] || null)

    };
  }

  async function saveDailyCheck(
    date,
    key,
    completed
  ) {

    parseDate(date);
    checkKey(key);

    return update(state => {

      state.dailyChecks[date] = {

        ...(state.dailyChecks[date] || {}),

        [key]: Boolean(completed)

      };

    }, "dailyCheck:save");
  }

  /* ================================================
     PERSONAL EVENTS
  ================================================ */

  async function saveEvent(event) {

    if (!isObject(event)) {
      throw new Error("잘못된 일정입니다.");
    }

    parseDate(event.startDate);
    parseDate(event.endDate);

    if (event.endDate < event.startDate) {

      throw new Error(
        "종료일은 시작일보다 빠를 수 없습니다."
      );

    }

    const validTime = value =>
      typeof value === "string" &&
      /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

    if (!event.allDay) {

      if (
        !validTime(event.startTime) ||
        !validTime(event.endTime)
      ) {
        throw new Error("일정 시간을 확인해주세요.");
      }

      if (
        event.startDate === event.endDate &&
        event.endTime <= event.startTime
      ) {
        throw new Error("종료 시간을 확인해주세요.");
      }
    }

    const id = event.id || uid();

    checkKey(id);

    return update(state => {

      const old = state.personalEvents[id];

      state.personalEvents[id] = {

        id,

        type: "other",

        title: "",

        allDay: false,

        impacts: {

          morningWorkout: false,
          eveningWorkout: false,
          meals: false

        },

        ...clone(event),

        id,

        createdAt:
          old?.createdAt ||
          new Date().toISOString(),

        updatedAt:
          new Date().toISOString()

      };

    }, "event:save");
  }

  async function deleteEvent(id) {

    return remove(
      "personalEvents",
      id
    );
  }

  async function getEvents(start, end) {

    parseDate(start);
    parseDate(end);

    const events = await get("personalEvents");

    return Object.values(events)

      .filter(event =>
        event.startDate <= end &&
        event.endDate >= start
      )

      .sort((a, b) => {

        const first =
          a.startDate + (a.startTime || "");

        const second =
          b.startDate + (b.startTime || "");

        return first.localeCompare(second);

      });

  }

  /* ================================================
     PLAN HISTORY
  ================================================ */

  async function getCurrentPlan() {

    const state = await getState();

    return clone(state.plans.current);
  }

  async function getPlanHistory() {

    const state = await getState();

    return clone(state.plans.history);
  }

  /* ================================================
     APP SETTINGS
  ================================================ */

  async function getSettings() {

    const state = await getState();

    return clone(state.settings);
  }

  async function saveSettings(patch) {

    validateTree(patch);

    return update(state => {

      state.settings = mergeDefaults(
        state.settings,
        patch
      );

    }, "settings:save");
  }

  /* ================================================
     BACKUP EXPORT
  ================================================ */

  async function createBackup() {

    const exportedAt =
      new Date().toISOString();

    const state = await update(state => {

      state.settings.lastBackup = exportedAt;

    }, "backup:export");

    return {

      format: BACKUP_FORMAT,

      schemaVersion: SCHEMA_VERSION,

      exportedAt,

      data: state

    };
  }

  async function exportBackup() {

    const backup = await createBackup();

    const text = JSON.stringify(
      backup,
      null,
      2
    );

    return {

      filename:
        `BODY_PROJECT_BACKUP_${today()}.json`,

      text,

      blob: new Blob(
        [text],
        {
          type: "application/json"
        }
      )

    };
  }

  async function downloadBackup() {

    const backup = await exportBackup();

    const url = URL.createObjectURL(
      backup.blob
    );

    const link = document.createElement("a");

    link.href = url;

    link.download = backup.filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {

      URL.revokeObjectURL(url);

    }, 60000);

    return backup.filename;
  }

  /* ================================================
     BACKUP VALIDATION & RESTORE
  ================================================ */

  async function readBackup(input) {

    let content = input;

    if (input instanceof Blob) {

      if (input.size > 20 * 1024 * 1024) {
        throw new Error("백업 파일이 너무 큽니다.");
      }

      content = await input.text();

    }

    if (typeof content === "string") {

      if (content.length > 20 * 1024 * 1024) {
        throw new Error("백업 데이터가 너무 큽니다.");
      }

      try {

        content = JSON.parse(content);

      } catch (error) {

        throw new Error(
          "올바른 JSON 백업 파일이 아닙니다."
        );

      }
    }

    validateTree(content);

    if (
      !isObject(content) ||
      content.format !== BACKUP_FORMAT
    ) {

      throw new Error(
        "BODY PROJECT 백업 파일이 아닙니다."
      );

    }

    if (
      content.schemaVersion !== SCHEMA_VERSION
    ) {

      throw new Error(
        "지원하지 않는 백업 버전입니다."
      );

    }

    const data = content.data;

    if (!isObject(data)) {
      throw new Error("백업 데이터가 없습니다.");
    }

    for (const field of MAP_FIELDS) {

      if (!isObject(data[field])) {
        throw new Error(
          "백업 필수 데이터 누락: " + field
        );
      }

    }

    for (const field of [
      "profile",
      "plans",
      "analysis",
      "settings"
    ]) {

      if (!isObject(data[field])) {
        throw new Error(
          "백업 필수 설정 누락: " + field
        );
      }

    }

    return normalizeState(data);
  }

  async function previewBackup(input) {

    const state = await readBackup(input);

    return {

      weights:
        Object.keys(state.weights).length,

      measurements:
        Object.keys(state.measurements).length,

      workouts:
        Object.keys(state.workouts).length,

      meals:
        Object.keys(state.meals).length,

      inventory:
        Object.keys(state.inventory).length,

      personalEvents:
        Object.keys(state.personalEvents).length,

      planVersions:
        state.plans.history.length

    };
  }

  async function restoreBackup(
    input,
    confirmed = false
  ) {

    if (confirmed !== true) {

      throw new Error(
        "데이터 복원 확인이 필요합니다."
      );

    }

    const restored = await readBackup(input);

    return update(() => {

      return clone(restored);

    }, "backup:restore");
  }

  /* ================================================
     STORAGE STATUS
  ================================================ */

  async function storageInfo() {

    if (
      !navigator.storage ||
      !navigator.storage.estimate
    ) {

      return {

        supported: false,
        usage: null,
        quota: null,
        persistent: null

      };
    }

    const estimate =
      await navigator.storage.estimate();

    const persistent =
      navigator.storage.persisted
        ? await navigator.storage.persisted()
        : null;

    return {

      supported: true,

      usage: estimate.usage ?? null,

      quota: estimate.quota ?? null,

      persistent

    };
  }

  async function requestPersistence() {

    if (
      navigator.storage &&
      navigator.storage.persist
    ) {

      try {

        return await navigator.storage.persist();

      } catch (error) {

        return false;

      }
    }

    return false;
  }

  /* ================================================
     RESET DATABASE
  ================================================ */

  async function reset(confirmed = false) {

    if (confirmed !== true) {

      throw new Error(
        "전체 데이터 초기화 확인이 필요합니다."
      );

    }

    return update(() => {

      return initialState();

    }, "database:reset");
  }

  /* ================================================
     PUBLIC DATABASE API
  ================================================ */

  return Object.freeze({

    init,

    today,
    formatDate,
    parseDate,
    addDays,
    daysBetween,
    dateRange,
    uid,
    clone,

    getState,
    update,
    subscribe,

    get,
    put,
    remove,
    getRange,

    getProfile,
    saveProfile,

    saveWeight,
    getWeight,
    deleteWeight,
    getWeightHistory,

    saveMeasurement,
    getMeasurements,

    saveCondition,

    getDailyRecord,
    saveDailyCheck,

    saveEvent,
    deleteEvent,
    getEvents,

    getCurrentPlan,
    getPlanHistory,

    getSettings,
    saveSettings,

    createBackup,
    exportBackup,
    downloadBackup,
    previewBackup,
    restoreBackup,

    storageInfo,
    requestPersistence,

    reset

  });

})();

/* END OF DATABASE.JS */
