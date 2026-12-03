/* ==================================================
   BODY PROJECT V1.0
   EXERCISE DATABASE
================================================== */

"use strict";

window.EXERCISE_DATA = (() => {

  const VERSION = 1;

  /* ================================================
     ROUTINE TYPES
  ================================================ */

  const ROUTINES = {

    A: {
      id: "A",
      name: "PUSH",
      ko: "가슴 · 어깨 · 삼두",
      ja: "胸・肩・上腕三頭筋",
      color: "#b7f536"
    },

    B: {
      id: "B",
      name: "PULL",
      ko: "등 · 이두",
      ja: "背中・上腕二頭筋",
      color: "#60a5fa"
    },

    C: {
      id: "C",
      name: "LEGS",
      ko: "하체 · 복근",
      ja: "下半身・腹筋",
      color: "#c084fc"
    },

    R: {
      id: "R",
      name: "REST",
      ko: "휴식 및 회복",
      ja: "休養・リカバリー",
      color: "#939b90"
    }

  };

  /* ================================================
     MUSCLE GROUPS
  ================================================ */

  const MUSCLES = {

    chest: {
      ko: "가슴",
      ja: "胸筋",
      en: "Chest"
    },

    upper_chest: {
      ko: "윗가슴",
      ja: "大胸筋上部",
      en: "Upper Chest"
    },

    shoulders: {
      ko: "어깨",
      ja: "三角筋",
      en: "Deltoids"
    },

    front_delts: {
      ko: "전면 삼각근",
      ja: "三角筋前部",
      en: "Anterior Deltoids"
    },

    side_delts: {
      ko: "측면 삼각근",
      ja: "三角筋中部",
      en: "Lateral Deltoids"
    },

    rear_delts: {
      ko: "후면 삼각근",
      ja: "三角筋後部",
      en: "Posterior Deltoids"
    },

    triceps: {
      ko: "삼두",
      ja: "上腕三頭筋",
      en: "Triceps"
    },

    lats: {
      ko: "광배근",
      ja: "広背筋",
      en: "Latissimus Dorsi"
    },

    upper_back: {
      ko: "등 상부",
      ja: "背中上部",
      en: "Upper Back"
    },

    middle_back: {
      ko: "등 중앙",
      ja: "背中中央部",
      en: "Middle Back"
    },

    lower_back: {
      ko: "허리 주변 근육",
      ja: "脊柱起立筋",
      en: "Spinal Erectors"
    },

    traps: {
      ko: "승모근",
      ja: "僧帽筋",
      en: "Trapezius"
    },

    biceps: {
      ko: "이두",
      ja: "上腕二頭筋",
      en: "Biceps"
    },

    forearms: {
      ko: "전완근",
      ja: "前腕筋",
      en: "Forearms"
    },

    quadriceps: {
      ko: "허벅지 앞",
      ja: "大腿四頭筋",
      en: "Quadriceps"
    },

    hamstrings: {
      ko: "허벅지 뒤",
      ja: "ハムストリングス",
      en: "Hamstrings"
    },

    glutes: {
      ko: "엉덩이",
      ja: "臀筋",
      en: "Glutes"
    },

    calves: {
      ko: "종아리",
      ja: "ふくらはぎ",
      en: "Calves"
    },

    adductors: {
      ko: "허벅지 안쪽",
      ja: "内転筋",
      en: "Adductors"
    },

    abductors: {
      ko: "엉덩이 측면",
      ja: "股関節外転筋",
      en: "Hip Abductors"
    },

    abs: {
      ko: "복근",
      ja: "腹筋",
      en: "Abdominals"
    },

    obliques: {
      ko: "옆구리",
      ja: "腹斜筋",
      en: "Obliques"
    },

    core: {
      ko: "코어",
      ja: "体幹",
      en: "Core"
    }

  };

  /* ================================================
     EQUIPMENT DATABASE
  ================================================ */

  const EQUIPMENT = {

    machine: {
      ko: "웨이트 머신",
      ja: "マシン"
    },

    cable: {
      ko: "케이블 머신",
      ja: "ケーブルマシン"
    },

    dumbbell: {
      ko: "덤벨",
      ja: "ダンベル"
    },

    barbell: {
      ko: "바벨",
      ja: "バーベル"
    },

    smith: {
      ko: "스미스 머신",
      ja: "スミスマシン"
    },

    bodyweight: {
      ko: "맨몸",
      ja: "自重"
    },

    bench: {
      ko: "벤치",
      ja: "ベンチ"
    },

    pullup_bar: {
      ko: "철봉",
      ja: "懸垂バー"
    },

    treadmill: {
      ko: "트레드밀",
      ja: "ランニングマシン"
    },

    bike: {
      ko: "실내 자전거",
      ja: "エアロバイク"
    },

    elliptical: {
      ko: "일립티컬",
      ja: "クロストレーナー"
    },

    stairmaster: {
      ko: "계단 오르기 머신",
      ja: "ステアクライマー"
    },

    rowing_machine: {
      ko: "로잉 머신",
      ja: "ローイングマシン"
    }

  };

  /* ================================================
     TRAINING PRESCRIPTIONS

     These are initial recommendations.
     Actual values are adjusted by SMART COACH.
  ================================================ */

  const PRESCRIPTIONS = {

    compound: {

      adaptation: {
        sets: 2,
        repsMin: 10,
        repsMax: 15,
        rest: 90,
        rir: 3
      },

      beginner: {
        sets: 3,
        repsMin: 8,
        repsMax: 12,
        rest: 120,
        rir: 2
      },

      intermediate: {
        sets: 3,
        repsMin: 8,
        repsMax: 12,
        rest: 120,
        rir: 2
      }

    },

    isolation: {

      adaptation: {
        sets: 2,
        repsMin: 12,
        repsMax: 15,
        rest: 60,
        rir: 3
      },

      beginner: {
        sets: 2,
        repsMin: 10,
        repsMax: 15,
        rest: 75,
        rir: 2
      },

      intermediate: {
        sets: 3,
        repsMin: 10,
        repsMax: 15,
        rest: 75,
        rir: 2
      }

    },

    core: {

      adaptation: {
        sets: 2,
        repsMin: 10,
        repsMax: 15,
        rest: 45,
        rir: 3
      },

      beginner: {
        sets: 2,
        repsMin: 12,
        repsMax: 15,
        rest: 60,
        rir: 2
      },

      intermediate: {
        sets: 3,
        repsMin: 12,
        repsMax: 20,
        rest: 60,
        rir: 2
      }

    },

    timed: {

      adaptation: {
        sets: 2,
        seconds: 20,
        rest: 45
      },

      beginner: {
        sets: 2,
        seconds: 30,
        rest: 60
      },

      intermediate: {
        sets: 3,
        seconds: 30,
        rest: 60
      }

    }

  };

  /* ================================================
     EXERCISE DATA BUILDER
  ================================================ */

  function exercise(
    id,
    routine,
    ko,
    ja,
    en,
    equipment,
    primary,
    secondary,
    type,
    difficulty,
    guide,
    caution,
    alternatives = [],
    options = {}
  ) {

    return {

      id,
      routine,

      name: {
        ko,
        ja,
        en
      },

      equipment,

      primaryMuscles: primary,
      secondaryMuscles: secondary,

      type,
      difficulty,

      instructions: guide,

      precautions: caution,

      alternatives,

      tracking: options.tracking || (
        type === "timed"
          ? "time"
          : equipment.includes("bodyweight")
            ? "reps"
            : "weight_reps"
      ),

      unilateral:
        options.unilateral || false,

      weightMode:
        options.weightMode ||
        (
          equipment.includes("dumbbell")
            ? "per_hand"
            : "total"
        ),

      suggestedIncrement:
        options.increment ?? null,

      startingWeight: null,

      media: {

        animation: null,
        image: null,
        youtubeId: null,

        searchQuery:
          en + " proper form exercise tutorial",

        source: null,
        license: null

      }

    };

  }

  /* ================================================
     A : PUSH
  ================================================ */

  const PUSH = [

    exercise(
      "chest_press",
      "A",
      "체스트 프레스",
      "チェストプレス",
      "Machine Chest Press",
      ["machine"],
      ["chest"],
      ["front_delts", "triceps"],
      "compound",
      "beginner",
      [
        "손잡이가 가슴 중앙 높이에 오도록 의자를 조절한다.",
        "등과 엉덩이를 등받이에 밀착한다.",
        "손잡이를 앞으로 천천히 밀어낸다.",
        "가슴의 긴장을 유지하며 천천히 돌아온다."
      ],
      [
        "어깨를 과도하게 들어 올리지 않는다.",
        "팔꿈치를 강하게 잠그지 않는다.",
        "어깨 통증이 발생하면 중단한다."
      ],
      [
        "dumbbell_bench_press",
        "smith_bench_press",
        "push_up"
      ],
      { increment: 2.5 }
    ),

    exercise(
      "incline_chest_press",
      "A",
      "인클라인 체스트 프레스",
      "インクラインチェストプレス",
      "Incline Machine Chest Press",
      ["machine"],
      ["upper_chest"],
      ["front_delts", "triceps"],
      "compound",
      "beginner",
      [
        "손잡이가 가슴 위쪽 높이에 오도록 조절한다.",
        "등받이에 몸을 안정적으로 고정한다.",
        "손잡이를 위쪽 전방으로 밀어낸다.",
        "천천히 시작 위치로 돌아온다."
      ],
      [
        "허리를 과도하게 꺾지 않는다.",
        "어깨가 불편한 깊이까지 내리지 않는다."
      ],
      ["incline_dumbbell_press"],
      { increment: 2.5 }
    ),

    exercise(
      "pec_deck",
      "A",
      "펙덱 플라이",
      "ペックフライ",
      "Pec Deck Fly",
      ["machine"],
      ["chest"],
      ["front_delts"],
      "isolation",
      "beginner",
      [
        "손잡이와 어깨 높이를 맞춘다.",
        "팔꿈치를 가볍게 굽힌다.",
        "가슴을 모으는 느낌으로 팔을 움직인다.",
        "천천히 팔을 벌려 시작 위치로 돌아온다."
      ],
      [
        "어깨를 과도하게 뒤로 보내지 않는다.",
        "반동을 사용하지 않는다."
      ],
      ["cable_fly", "dumbbell_fly"],
      { increment: 2.5 }
    ),

    exercise(
      "shoulder_press",
      "A",
      "숄더 프레스",
      "ショルダープレス",
      "Machine Shoulder Press",
      ["machine"],
      ["front_delts", "side_delts"],
      ["triceps"],
      "compound",
      "beginner",
      [
        "손잡이가 어깨 부근에 오도록 의자를 조절한다.",
        "등을 등받이에 밀착한다.",
        "손잡이를 머리 위로 천천히 밀어 올린다.",
        "편안한 범위까지 천천히 내린다."
      ],
      [
        "허리를 과도하게 젖히지 않는다.",
        "어깨 통증이 발생하면 중단한다."
      ],
      ["dumbbell_shoulder_press"],
      { increment: 2.5 }
    ),

    exercise(
      "dumbbell_lateral_raise",
      "A",
      "덤벨 사이드 레터럴 레이즈",
      "ダンベルサイドレイズ",
      "Dumbbell Lateral Raise",
      ["dumbbell"],
      ["side_delts"],
      ["traps"],
      "isolation",
      "beginner",
      [
        "가벼운 덤벨을 양손에 든다.",
        "팔꿈치를 살짝 굽힌다.",
        "팔을 몸 옆으로 천천히 들어 올린다.",
        "어깨 높이 부근에서 천천히 내린다."
      ],
      [
        "몸의 반동을 이용하지 않는다.",
        "어깨를 으쓱하지 않는다."
      ],
      ["cable_lateral_raise"],
      { increment: 1 }
    ),

    exercise(
      "triceps_pushdown",
      "A",
      "케이블 트라이셉스 푸시다운",
      "トライセプスプレスダウン",
      "Cable Triceps Pushdown",
      ["cable"],
      ["triceps"],
      [],
      "isolation",
      "beginner",
      [
        "케이블 손잡이를 잡고 팔꿈치를 몸 옆에 둔다.",
        "팔꿈치 위치를 유지한다.",
        "손잡이를 아래쪽으로 밀어낸다.",
        "천천히 팔꿈치를 굽혀 돌아온다."
      ],
      [
        "몸을 앞뒤로 흔들지 않는다.",
        "손목을 과도하게 꺾지 않는다."
      ],
      ["overhead_triceps_extension"],
      { increment: 2.5 }
    ),

    exercise(
      "dumbbell_bench_press",
      "A",
      "덤벨 벤치 프레스",
      "ダンベルベンチプレス",
      "Dumbbell Bench Press",
      ["dumbbell", "bench"],
      ["chest"],
      ["triceps", "front_delts"],
      "compound",
      "intermediate",
      [
        "벤치에 누워 발을 바닥에 고정한다.",
        "덤벨을 가슴 옆에 위치시킨다.",
        "양팔을 안정적으로 밀어 올린다.",
        "편안한 범위까지 천천히 내린다."
      ],
      [
        "처음에는 가벼운 중량을 사용한다.",
        "덤벨이 흔들리지 않도록 조절한다."
      ],
      ["chest_press", "smith_bench_press"],
      { increment: 1 }
    ),

    exercise(
      "incline_dumbbell_press",
      "A",
      "인클라인 덤벨 프레스",
      "インクラインダンベルプレス",
      "Incline Dumbbell Press",
      ["dumbbell", "bench"],
      ["upper_chest"],
      ["front_delts", "triceps"],
      "compound",
      "intermediate",
      [
        "벤치를 완만한 경사로 조절한다.",
        "등과 발을 안정적으로 고정한다.",
        "덤벨을 위로 밀어 올린다.",
        "가슴 위쪽 옆으로 천천히 내린다."
      ],
      [
        "어깨가 불편한 각도는 피한다.",
        "허리를 과도하게 젖히지 않는다."
      ],
      ["incline_chest_press"],
      { increment: 1 }
    ),

    exercise(
      "smith_bench_press",
      "A",
      "스미스 머신 벤치 프레스",
      "スミスマシンベンチプレス",
      "Smith Machine Bench Press",
      ["smith", "bench"],
      ["chest"],
      ["front_delts", "triceps"],
      "compound",
      "intermediate",
      [
        "벤치 위치와 안전장치를 조절한다.",
        "바를 안정적으로 잡는다.",
        "가슴 방향으로 천천히 내린다.",
        "바를 위로 밀어 올린다."
      ],
      [
        "안전장치 위치를 반드시 확인한다.",
        "기구별 바 자체 중량을 확인한다."
      ],
      ["chest_press", "dumbbell_bench_press"],
      { increment: 2.5 }
    ),

    exercise(
      "cable_fly",
      "A",
      "케이블 플라이",
      "ケーブルフライ",
      "Cable Chest Fly",
      ["cable"],
      ["chest"],
      ["front_delts"],
      "isolation",
      "intermediate",
      [
        "양쪽 케이블 손잡이를 잡는다.",
        "팔꿈치를 살짝 굽힌 상태로 유지한다.",
        "손을 가슴 앞쪽으로 모은다.",
        "천천히 시작 자세로 돌아온다."
      ],
      ["어깨를 과도하게 뒤로 당기지 않는다."],
      ["pec_deck", "dumbbell_fly"],
      { increment: 1 }
    ),

    exercise(
      "dumbbell_fly",
      "A",
      "덤벨 플라이",
      "ダンベルフライ",
      "Dumbbell Fly",
      ["dumbbell", "bench"],
      ["chest"],
      ["front_delts"],
      "isolation",
      "intermediate",
      [
        "벤치에 누워 덤벨을 가슴 위에 든다.",
        "팔꿈치를 살짝 굽힌다.",
        "팔을 편안한 범위까지 벌린다.",
        "가슴을 수축하며 양팔을 모은다."
      ],
      ["무거운 중량이나 과도한 깊이를 피한다."],
      ["pec_deck", "cable_fly"],
      { increment: 1 }
    ),

    exercise(
      "dumbbell_shoulder_press",
      "A",
      "덤벨 숄더 프레스",
      "ダンベルショルダープレス",
      "Dumbbell Shoulder Press",
      ["dumbbell"],
      ["front_delts", "side_delts"],
      ["triceps"],
      "compound",
      "intermediate",
      [
        "덤벨을 어깨 부근에 위치시킨다.",
        "복부에 힘을 주고 자세를 안정시킨다.",
        "덤벨을 머리 위로 밀어 올린다.",
        "천천히 어깨 부근까지 내린다."
      ],
      ["허리와 목을 과도하게 젖히지 않는다."],
      ["shoulder_press"],
      { increment: 1 }
    ),

    exercise(
      "cable_lateral_raise",
      "A",
      "케이블 사이드 레이즈",
      "ケーブルサイドレイズ",
      "Cable Lateral Raise",
      ["cable"],
      ["side_delts"],
      [],
      "isolation",
      "intermediate",
      [
        "낮은 위치의 케이블 손잡이를 잡는다.",
        "몸통을 안정적으로 유지한다.",
        "팔을 몸 옆으로 들어 올린다.",
        "천천히 손잡이를 내린다."
      ],
      ["반동과 과도한 어깨 들림을 피한다."],
      ["dumbbell_lateral_raise"],
      { unilateral: true, increment: 1 }
    ),

    exercise(
      "overhead_triceps_extension",
      "A",
      "오버헤드 트라이셉스 익스텐션",
      "オーバーヘッドトライセプスエクステンション",
      "Cable Overhead Triceps Extension",
      ["cable"],
      ["triceps"],
      [],
      "isolation",
      "intermediate",
      [
        "케이블 손잡이를 머리 뒤쪽에 위치시킨다.",
        "팔꿈치를 안정적으로 유지한다.",
        "팔꿈치를 펴며 손잡이를 움직인다.",
        "천천히 시작 자세로 돌아온다."
      ],
      ["어깨와 팔꿈치에 통증이 있으면 중단한다."],
      ["triceps_pushdown"],
      { increment: 1 }
    ),

    exercise(
      "push_up",
      "A",
      "푸시업",
      "プッシュアップ",
      "Push Up",
      ["bodyweight"],
      ["chest"],
      ["triceps", "front_delts", "core"],
      "compound",
      "beginner",
      [
        "손을 어깨너비보다 약간 넓게 둔다.",
        "머리부터 발까지 몸을 안정적으로 유지한다.",
        "팔꿈치를 굽혀 몸을 내린다.",
        "바닥을 밀어 시작 자세로 돌아온다."
      ],
      [
        "허리가 처지지 않도록 한다.",
        "어려우면 높은 지지대를 이용한다."
      ],
      ["chest_press"],
      { weightMode: "bodyweight" }
    )

  ];

  /* ================================================
     B : PULL
  ================================================ */

  const PULL = [

    exercise(
      "lat_pulldown",
      "B",
      "랫풀다운",
      "ラットプルダウン",
      "Lat Pulldown",
      ["machine"],
      ["lats"],
      ["biceps", "upper_back"],
      "compound",
      "beginner",
      [
        "허벅지 고정 패드 높이를 조절한다.",
        "바를 어깨너비보다 약간 넓게 잡는다.",
        "가슴을 편 상태로 팔꿈치를 아래로 당긴다.",
        "바를 가슴 위쪽 방향으로 당겼다가 천천히 올린다."
      ],
      [
        "바를 목 뒤로 당기지 않는다.",
        "몸을 과도하게 뒤로 젖히지 않는다.",
        "반동으로 중량을 당기지 않는다."
      ],
      ["close_grip_pulldown", "assisted_pullup"],
      { increment: 2.5 }
    ),

    exercise(
      "seated_row",
      "B",
      "시티드 로우",
      "シーテッドロー",
      "Seated Cable Row",
      ["cable"],
      ["middle_back", "lats"],
      ["biceps", "rear_delts"],
      "compound",
      "beginner",
      [
        "발을 지지대에 안정적으로 고정한다.",
        "허리를 중립 자세로 유지한다.",
        "손잡이를 복부 방향으로 당긴다.",
        "등의 긴장을 유지하며 천천히 팔을 편다."
      ],
      ["허리를 앞뒤로 과도하게 움직이지 않는다."],
      ["machine_row", "one_arm_dumbbell_row"],
      { increment: 2.5 }
    ),

    exercise(
      "machine_row",
      "B",
      "머신 로우",
      "マシンローイング",
      "Machine Row",
      ["machine"],
      ["middle_back", "lats"],
      ["biceps", "rear_delts"],
      "compound",
      "beginner",
      [
        "의자와 가슴 패드를 조절한다.",
        "손잡이를 안정적으로 잡는다.",
        "팔꿈치를 뒤쪽으로 당긴다.",
        "천천히 팔을 펴 시작 자세로 돌아온다."
      ],
      ["어깨를 과도하게 들어 올리지 않는다."],
      ["seated_row", "chest_supported_row"],
      { increment: 2.5 }
    ),

    exercise(
      "reverse_pec_deck",
      "B",
      "리버스 펙덱 플라이",
      "リアデルトフライ",
      "Reverse Pec Deck Fly",
      ["machine"],
      ["rear_delts"],
      ["upper_back", "traps"],
      "isolation",
      "beginner",
      [
        "기구를 바라보고 앉는다.",
        "손잡이를 어깨 높이 부근에서 잡는다.",
        "팔을 양옆과 뒤쪽으로 벌린다.",
        "천천히 시작 자세로 돌아온다."
      ],
      ["몸통 반동과 과도한 팔 이동을 피한다."],
      ["face_pull", "rear_delt_raise"],
      { increment: 2.5 }
    ),

    exercise(
      "dumbbell_curl",
      "B",
      "덤벨 컬",
      "ダンベルカール",
      "Dumbbell Biceps Curl",
      ["dumbbell"],
      ["biceps"],
      ["forearms"],
      "isolation",
      "beginner",
      [
        "덤벨을 양손에 들고 안정적으로 선다.",
        "팔꿈치를 몸 옆에 유지한다.",
        "팔꿈치를 굽혀 덤벨을 들어 올린다.",
        "천천히 덤벨을 내린다."
      ],
      ["허리를 젖히거나 반동을 사용하지 않는다."],
      ["cable_curl", "machine_curl"],
      { increment: 1 }
    ),

    exercise(
      "hammer_curl",
      "B",
      "해머 컬",
      "ハンマーカール",
      "Dumbbell Hammer Curl",
      ["dumbbell"],
      ["biceps", "forearms"],
      [],
      "isolation",
      "beginner",
      [
        "손바닥이 서로 마주 보도록 덤벨을 잡는다.",
        "팔꿈치를 몸 옆에 유지한다.",
        "덤벨을 천천히 들어 올린다.",
        "자세를 유지하면서 내린다."
      ],
      ["손목을 꺾거나 몸을 흔들지 않는다."],
      ["dumbbell_curl", "cable_curl"],
      { increment: 1 }
    ),

    exercise(
      "close_grip_pulldown",
      "B",
      "클로즈 그립 랫풀다운",
      "ナローグリップラットプルダウン",
      "Close Grip Lat Pulldown",
      ["machine"],
      ["lats"],
      ["biceps", "middle_back"],
      "compound",
      "beginner",
      [
        "좁은 그립 손잡이를 잡는다.",
        "가슴을 편 상태로 팔꿈치를 아래로 당긴다.",
        "손잡이를 가슴 방향으로 이동시킨다.",
        "천천히 팔을 편다."
      ],
      ["몸의 반동을 사용하지 않는다."],
      ["lat_pulldown"],
      { increment: 2.5 }
    ),

    exercise(
      "assisted_pullup",
      "B",
      "어시스트 풀업",
      "アシストチンニング",
      "Assisted Pull Up",
      ["machine"],
      ["lats"],
      ["biceps", "upper_back"],
      "compound",
      "intermediate",
      [
        "충분한 보조 중량을 설정한다.",
        "손잡이를 안정적으로 잡는다.",
        "팔꿈치를 아래로 당기며 몸을 올린다.",
        "천천히 몸을 내린다."
      ],
      [
        "보조 중량이 클수록 운동이 쉬워진다.",
        "기구 승하차에 주의한다."
      ],
      ["lat_pulldown"],
      {
        weightMode: "assistance",
        increment: 2.5
      }
    ),

    exercise(
      "one_arm_dumbbell_row",
      "B",
      "원암 덤벨 로우",
      "ワンハンドダンベルロー",
      "One Arm Dumbbell Row",
      ["dumbbell", "bench"],
      ["lats", "middle_back"],
      ["biceps", "rear_delts"],
      "compound",
      "intermediate",
      [
        "벤치에 한 손을 지지한다.",
        "척추를 중립 자세로 유지한다.",
        "덤벨을 골반 옆쪽으로 당긴다.",
        "천천히 덤벨을 내린다."
      ],
      ["몸통을 과도하게 비틀지 않는다."],
      ["machine_row", "seated_row"],
      { unilateral: true, increment: 1 }
    ),

    exercise(
      "chest_supported_row",
      "B",
      "체스트 서포티드 로우",
      "チェストサポートロー",
      "Chest Supported Dumbbell Row",
      ["dumbbell", "bench"],
      ["middle_back", "lats"],
      ["biceps", "rear_delts"],
      "compound",
      "intermediate",
      [
        "경사진 벤치에 가슴을 지지한다.",
        "덤벨을 몸 아래에 위치시킨다.",
        "팔꿈치를 뒤로 당긴다.",
        "천천히 덤벨을 내린다."
      ],
      ["목을 과도하게 들어 올리지 않는다."],
      ["machine_row", "seated_row"],
      { increment: 1 }
    ),

    exercise(
      "face_pull",
      "B",
      "페이스 풀",
      "フェイスプル",
      "Cable Face Pull",
      ["cable"],
      ["rear_delts", "upper_back"],
      ["traps"],
      "isolation",
      "intermediate",
      [
        "케이블을 얼굴 높이 부근으로 설정한다.",
        "로프 손잡이를 양손으로 잡는다.",
        "로프를 얼굴 양옆 방향으로 당긴다.",
        "천천히 시작 위치로 돌아온다."
      ],
      ["허리를 젖히거나 무거운 중량을 사용하지 않는다."],
      ["reverse_pec_deck", "rear_delt_raise"],
      { increment: 1 }
    ),

    exercise(
      "rear_delt_raise",
      "B",
      "덤벨 리어 델트 레이즈",
      "リアレイズ",
      "Rear Delt Raise",
      ["dumbbell"],
      ["rear_delts"],
      ["upper_back"],
      "isolation",
      "intermediate",
      [
        "상체를 편안한 범위에서 앞으로 기울인다.",
        "팔꿈치를 살짝 굽힌다.",
        "팔을 양옆으로 들어 올린다.",
        "천천히 덤벨을 내린다."
      ],
      ["허리를 둥글게 말거나 반동을 사용하지 않는다."],
      ["reverse_pec_deck"],
      { increment: 1 }
    ),

    exercise(
      "cable_curl",
      "B",
      "케이블 컬",
      "ケーブルカール",
      "Cable Biceps Curl",
      ["cable"],
      ["biceps"],
      ["forearms"],
      "isolation",
      "beginner",
      [
        "낮은 위치의 케이블 손잡이를 잡는다.",
        "팔꿈치를 몸 옆에 유지한다.",
        "팔꿈치를 굽혀 손잡이를 올린다.",
        "천천히 시작 위치로 돌아온다."
      ],
      ["상체 반동을 사용하지 않는다."],
      ["dumbbell_curl", "machine_curl"],
      { increment: 1 }
    ),

    exercise(
      "machine_curl",
      "B",
      "머신 암 컬",
      "アームカールマシン",
      "Machine Biceps Curl",
      ["machine"],
      ["biceps"],
      [],
      "isolation",
      "beginner",
      [
        "의자와 팔 지지대를 조절한다.",
        "손잡이를 안정적으로 잡는다.",
        "팔꿈치를 굽혀 손잡이를 올린다.",
        "천천히 시작 위치로 돌아온다."
      ],
      ["팔꿈치를 과도하게 펴지 않는다."],
      ["dumbbell_curl", "cable_curl"],
      { increment: 2.5 }
    ),

    exercise(
      "dumbbell_shrug",
      "B",
      "덤벨 슈러그",
      "ダンベルシュラッグ",
      "Dumbbell Shrug",
      ["dumbbell"],
      ["traps"],
      ["forearms"],
      "isolation",
      "beginner",
      [
        "덤벨을 몸 옆에 든다.",
        "어깨를 위쪽으로 천천히 들어 올린다.",
        "잠시 긴장을 유지한다.",
        "어깨를 천천히 내린다."
      ],
      ["어깨를 크게 돌리거나 목을 꺾지 않는다."],
      [],
      { increment: 1 }
    )

  ];

  /* ================================================
     C : LEGS AND CORE
  ================================================ */

  const LEGS = [

    exercise(
      "leg_press",
      "C",
      "레그 프레스",
      "レッグプレス",
      "Leg Press",
      ["machine"],
      ["quadriceps", "glutes"],
      ["hamstrings"],
      "compound",
      "beginner",
      [
        "등과 엉덩이를 등받이에 고정한다.",
        "발을 발판에 안정적으로 위치시킨다.",
        "무릎을 굽혀 편안한 깊이까지 내린다.",
        "발바닥으로 발판을 밀어낸다."
      ],
      [
        "무릎이 발끝 방향을 따라가도록 한다.",
        "무릎을 강하게 잠그지 않는다.",
        "엉덩이가 등받이에서 들리지 않도록 한다."
      ],
      ["goblet_squat", "bodyweight_squat"],
      { increment: 5 }
    ),

    exercise(
      "leg_extension",
      "C",
      "레그 익스텐션",
      "レッグエクステンション",
      "Leg Extension",
      ["machine"],
      ["quadriceps"],
      [],
      "isolation",
      "beginner",
      [
        "무릎과 기구 회전축을 맞춘다.",
        "발목 부근에 패드를 위치시킨다.",
        "무릎을 펴며 패드를 들어 올린다.",
        "천천히 시작 위치로 돌아온다."
      ],
      ["무릎 통증이 있으면 중단하고 범위를 조정한다."],
      ["leg_press", "bodyweight_squat"],
      { increment: 2.5 }
    ),

    exercise(
      "seated_leg_curl",
      "C",
      "시티드 레그 컬",
      "シーテッドレッグカール",
      "Seated Leg Curl",
      ["machine"],
      ["hamstrings"],
      [],
      "isolation",
      "beginner",
      [
        "의자와 허벅지 고정 패드를 조절한다.",
        "발목 부근에 움직이는 패드를 맞춘다.",
        "무릎을 굽히며 패드를 당긴다.",
        "천천히 시작 자세로 돌아온다."
      ],
      ["엉덩이를 들어 올리거나 반동을 사용하지 않는다."],
      ["lying_leg_curl"],
      { increment: 2.5 }
    ),

    exercise(
      "lying_leg_curl",
      "C",
      "라잉 레그 컬",
      "ライイングレッグカール",
      "Lying Leg Curl",
      ["machine"],
      ["hamstrings"],
      [],
      "isolation",
      "beginner",
      [
        "기구 위에 엎드려 패드를 조절한다.",
        "골반을 패드에 안정적으로 유지한다.",
        "무릎을 굽혀 발뒤꿈치를 들어 올린다.",
        "천천히 다리를 편다."
      ],
      ["허리를 과도하게 젖히지 않는다."],
      ["seated_leg_curl"],
      { increment: 2.5 }
    ),

    exercise(
      "calf_raise",
      "C",
      "카프 레이즈",
      "カーフレイズ",
      "Machine Calf Raise",
      ["machine"],
      ["calves"],
      [],
      "isolation",
      "beginner",
      [
        "발 앞부분을 발판에 위치시킨다.",
        "발뒤꿈치를 천천히 들어 올린다.",
        "종아리 긴장을 잠시 유지한다.",
        "편안한 범위까지 천천히 내린다."
      ],
      ["발목 반동과 과도한 스트레칭을 피한다."],
      ["standing_calf_raise"],
      { increment: 2.5 }
    ),

    exercise(
      "abdominal_crunch_machine",
      "C",
      "복근 크런치 머신",
      "アブドミナルクランチ",
      "Abdominal Crunch Machine",
      ["machine"],
      ["abs"],
      ["core"],
      "core",
      "beginner",
      [
        "의자와 패드를 몸에 맞게 조절한다.",
        "복부에 힘을 준다.",
        "가슴과 골반 사이를 좁히는 느낌으로 움직인다.",
        "천천히 시작 자세로 돌아온다."
      ],
      ["목이나 팔의 힘으로 당기지 않는다."],
      ["crunch", "plank"],
      { increment: 2.5 }
    ),

    exercise(
      "plank",
      "C",
      "플랭크",
      "プランク",
      "Forearm Plank",
      ["bodyweight"],
      ["core", "abs"],
      ["glutes"],
      "timed",
      "beginner",
      [
        "팔꿈치를 어깨 아래에 둔다.",
        "머리부터 발까지 몸을 안정적으로 유지한다.",
        "복부와 엉덩이에 힘을 준다.",
        "호흡을 계속하며 자세를 유지한다."
      ],
      [
        "허리가 처지면 세트를 종료한다.",
        "숨을 참지 않는다."
      ],
      ["dead_bug"],
      { weightMode: "bodyweight" }
    ),

    exercise(
      "goblet_squat",
      "C",
      "고블릿 스쿼트",
      "ゴブレットスクワット",
      "Goblet Squat",
      ["dumbbell"],
      ["quadriceps", "glutes"],
      ["core"],
      "compound",
      "beginner",
      [
        "덤벨 하나를 가슴 앞에 든다.",
        "발을 안정적인 너비로 벌린다.",
        "엉덩이와 무릎을 굽혀 내려간다.",
        "발바닥 전체로 바닥을 밀어 일어난다."
      ],
      ["허리와 무릎이 불편한 깊이는 피한다."],
      ["leg_press", "bodyweight_squat"],
      { increment: 1, weightMode: "total" }
    ),

    exercise(
      "smith_squat",
      "C",
      "스미스 머신 스쿼트",
      "スミスマシンスクワット",
      "Smith Machine Squat",
      ["smith"],
      ["quadriceps", "glutes"],
      ["core", "hamstrings"],
      "compound",
      "intermediate",
      [
        "안전장치와 바 높이를 조절한다.",
        "바를 등 위쪽에 안정적으로 위치시킨다.",
        "발을 고정하고 무릎과 엉덩이를 굽힌다.",
        "천천히 일어나 시작 자세로 돌아온다."
      ],
      [
        "바를 목뼈 위에 직접 올리지 않는다.",
        "처음에는 트레이너에게 자세를 확인받는다."
      ],
      ["leg_press", "goblet_squat"],
      { increment: 2.5 }
    ),

    exercise(
      "dumbbell_rdl",
      "C",
      "덤벨 루마니안 데드리프트",
      "ダンベルルーマニアンデッドリフト",
      "Dumbbell Romanian Deadlift",
      ["dumbbell"],
      ["hamstrings", "glutes"],
      ["lower_back", "core"],
      "compound",
      "intermediate",
      [
        "덤벨을 허벅지 앞쪽에 든다.",
        "무릎을 살짝 굽힌다.",
        "엉덩이를 뒤로 보내며 상체를 기울인다.",
        "허벅지 뒤의 긴장을 느낀 뒤 일어난다."
      ],
      [
        "허리를 둥글게 말지 않는다.",
        "바닥까지 내릴 필요는 없다."
      ],
      ["seated_leg_curl", "glute_bridge"],
      { increment: 1 }
    ),

    exercise(
      "hip_thrust_machine",
      "C",
      "힙 쓰러스트 머신",
      "ヒップスラストマシン",
      "Machine Hip Thrust",
      ["machine"],
      ["glutes"],
      ["hamstrings", "core"],
      "compound",
      "beginner",
      [
        "등 지지대와 골반 패드를 조절한다.",
        "발을 바닥 또는 발판에 고정한다.",
        "엉덩이에 힘을 주며 골반을 올린다.",
        "천천히 골반을 내린다."
      ],
      ["허리를 과도하게 젖히지 않는다."],
      ["glute_bridge"],
      { increment: 2.5 }
    ),

    exercise(
      "hip_abduction",
      "C",
      "힙 어브덕션",
      "ヒップアブダクション",
      "Hip Abduction Machine",
      ["machine"],
      ["abductors", "glutes"],
      [],
      "isolation",
      "beginner",
      [
        "의자와 다리 패드를 조절한다.",
        "몸통을 안정적으로 유지한다.",
        "다리를 바깥쪽으로 천천히 벌린다.",
        "천천히 시작 위치로 돌아온다."
      ],
      ["골반을 과도하게 움직이지 않는다."],
      ["side_lying_leg_raise"],
      { increment: 2.5 }
    ),

    exercise(
      "hip_adduction",
      "C",
      "힙 어덕션",
      "ヒップアダクション",
      "Hip Adduction Machine",
      ["machine"],
      ["adductors"],
      [],
      "isolation",
      "beginner",
      [
        "편안한 범위로 시작 각도를 조절한다.",
        "등을 등받이에 고정한다.",
        "다리를 안쪽으로 천천히 모은다.",
        "천천히 시작 자세로 돌아온다."
      ],
      ["허벅지 안쪽을 과도하게 늘리지 않는다."],
      [],
      { increment: 2.5 }
    ),

    exercise(
      "bodyweight_squat",
      "C",
      "맨몸 스쿼트",
      "自重スクワット",
      "Bodyweight Squat",
      ["bodyweight"],
      ["quadriceps", "glutes"],
      ["core"],
      "compound",
      "beginner",
      [
        "발을 편안한 너비로 벌린다.",
        "엉덩이와 무릎을 함께 굽힌다.",
        "균형을 유지하며 내려간다.",
        "발바닥으로 바닥을 밀어 일어난다."
      ],
      ["통증이 없는 범위에서 실시한다."],
      ["leg_press", "goblet_squat"],
      { weightMode: "bodyweight" }
    ),

    exercise(
      "reverse_lunge",
      "C",
      "리버스 런지",
      "バックランジ",
      "Reverse Lunge",
      ["bodyweight"],
      ["quadriceps", "glutes"],
      ["hamstrings", "core"],
      "compound",
      "intermediate",
      [
        "몸을 똑바로 세운다.",
        "한쪽 발을 뒤로 이동시킨다.",
        "양쪽 무릎을 편안한 범위까지 굽힌다.",
        "앞쪽 발로 바닥을 밀어 돌아온다."
      ],
      ["균형이 어렵다면 지지대를 이용한다."],
      ["bodyweight_squat", "leg_press"],
      { unilateral: true, weightMode: "bodyweight" }
    ),

    exercise(
      "glute_bridge",
      "C",
      "글루트 브리지",
      "ヒップリフト",
      "Glute Bridge",
      ["bodyweight"],
      ["glutes"],
      ["hamstrings", "core"],
      "compound",
      "beginner",
      [
        "바닥에 누워 무릎을 굽힌다.",
        "발을 바닥에 고정한다.",
        "엉덩이에 힘을 주며 골반을 들어 올린다.",
        "천천히 골반을 내린다."
      ],
      ["허리를 과도하게 젖히지 않는다."],
      ["hip_thrust_machine"],
      { weightMode: "bodyweight" }
    ),

    exercise(
      "standing_calf_raise",
      "C",
      "스탠딩 카프 레이즈",
      "スタンディングカーフレイズ",
      "Standing Calf Raise",
      ["bodyweight"],
      ["calves"],
      [],
      "isolation",
      "beginner",
      [
        "안정적인 지지대 옆에 선다.",
        "발뒤꿈치를 들어 올린다.",
        "종아리에 힘을 유지한다.",
        "천천히 발뒤꿈치를 내린다."
      ],
      ["균형을 잃지 않도록 주의한다."],
      ["calf_raise"],
      { weightMode: "bodyweight" }
    ),

    exercise(
      "crunch",
      "C",
      "크런치",
      "クランチ",
      "Abdominal Crunch",
      ["bodyweight"],
      ["abs"],
      ["core"],
      "core",
      "beginner",
      [
        "바닥에 누워 무릎을 굽힌다.",
        "복부에 힘을 준다.",
        "어깨를 바닥에서 살짝 들어 올린다.",
        "천천히 시작 위치로 돌아온다."
      ],
      ["손으로 목을 당기지 않는다."],
      ["abdominal_crunch_machine", "dead_bug"],
      { weightMode: "bodyweight" }
    ),

    exercise(
      "dead_bug",
      "C",
      "데드 버그",
      "デッドバグ",
      "Dead Bug",
      ["bodyweight"],
      ["core", "abs"],
      [],
      "core",
      "beginner",
      [
        "바닥에 누워 팔과 다리를 들어 올린다.",
        "복부를 안정적으로 유지한다.",
        "반대쪽 팔과 다리를 천천히 뻗는다.",
        "시작 자세로 돌아와 반대쪽을 반복한다."
      ],
      ["허리가 과도하게 뜨지 않도록 한다."],
      ["plank"],
      { unilateral: true, weightMode: "bodyweight" }
    ),

    exercise(
      "side_plank",
      "C",
      "사이드 플랭크",
      "サイドプランク",
      "Side Plank",
      ["bodyweight"],
      ["obliques", "core"],
      ["glutes"],
      "timed",
      "intermediate",
      [
        "옆으로 누워 팔꿈치를 어깨 아래에 둔다.",
        "골반을 들어 몸을 안정적으로 유지한다.",
        "호흡하면서 자세를 유지한다.",
        "반대쪽도 같은 방식으로 실시한다."
      ],
      ["어깨나 허리가 아프면 중단한다."],
      ["plank", "dead_bug"],
      { unilateral: true, weightMode: "bodyweight" }
    ),

    exercise(
      "side_lying_leg_raise",
      "C",
      "사이드 라잉 레그 레이즈",
      "サイドライイングレッグレイズ",
      "Side Lying Leg Raise",
      ["bodyweight"],
      ["abductors", "glutes"],
      [],
      "isolation",
      "beginner",
      [
        "몸을 옆으로 눕힌다.",
        "골반을 안정적으로 유지한다.",
        "위쪽 다리를 천천히 들어 올린다.",
        "천천히 내리고 반대쪽도 반복한다."
      ],
      ["골반을 뒤로 돌리거나 반동을 사용하지 않는다."],
      ["hip_abduction"],
      { unilateral: true, weightMode: "bodyweight" }
    )

  ];

  /* ================================================
     CARDIO EXERCISES
  ================================================ */

  const CARDIO = [

    {
      id: "treadmill_walk",
      name: {
        ko: "트레드밀 걷기",
        ja: "ウォーキング",
        en: "Treadmill Walking"
      },
      equipment: ["treadmill"],
      tracking: [
        "minutes",
        "speed",
        "incline"
      ],
      instructions: [
        "낮은 속도에서 워밍업한다.",
        "대화가 가능한 강도로 걷는다.",
        "자세를 안정적으로 유지한다.",
        "마지막에 속도를 낮춰 정리 운동한다."
      ],
      precautions: [
        "경사와 속도를 동시에 크게 높이지 않는다.",
        "어지럼증이나 통증이 있으면 중단한다."
      ]
    },

    {
      id: "outdoor_walk",
      name: {
        ko: "야외 걷기",
        ja: "屋外ウォーキング",
        en: "Outdoor Walking"
      },
      equipment: ["bodyweight"],
      tracking: ["minutes", "distance"],
      instructions: [
        "안전한 경로를 선택한다.",
        "편안한 속도로 걷는다."
      ],
      precautions: ["날씨와 노면 상태를 확인한다."]
    },

    {
      id: "stationary_bike",
      name: {
        ko: "실내 자전거",
        ja: "エアロバイク",
        en: "Stationary Bike"
      },
      equipment: ["bike"],
      tracking: [
        "minutes",
        "resistance",
        "distance"
      ],
      instructions: [
        "안장 높이를 몸에 맞게 조절한다.",
        "낮은 저항으로 시작한다.",
        "일정한 속도로 페달을 밟는다."
      ],
      precautions: [
        "무릎 통증이 발생하면 중단한다."
      ]
    },

    {
      id: "elliptical",
      name: {
        ko: "일립티컬",
        ja: "クロストレーナー",
        en: "Elliptical Trainer"
      },
      equipment: ["elliptical"],
      tracking: ["minutes", "resistance"],
      instructions: [
        "발을 발판에 안정적으로 위치시킨다.",
        "낮은 강도부터 일정하게 움직인다."
      ],
      precautions: [
        "기구에 오르고 내릴 때 주의한다."
      ]
    },

    {
      id: "stair_climber",
      name: {
        ko: "계단 오르기 머신",
        ja: "ステアクライマー",
        en: "Stair Climber"
      },
      equipment: ["stairmaster"],
      tracking: ["minutes", "level"],
      instructions: [
        "낮은 속도에서 시작한다.",
        "발을 계단 위에 안정적으로 올린다.",
        "상체를 자연스럽게 세운다."
      ],
      precautions: [
        "하체 피로가 높은 날에는 강도를 낮춘다."
      ]
    },

    {
      id: "rowing",
      name: {
        ko: "로잉 머신",
        ja: "ローイングマシン",
        en: "Rowing Machine"
      },
      equipment: ["rowing_machine"],
      tracking: ["minutes", "distance"],
      instructions: [
        "발을 발판에 고정한다.",
        "다리로 밀고 몸통과 팔을 연결한다.",
        "팔과 몸통, 다리 순서로 돌아온다."
      ],
      precautions: [
        "허리를 둥글게 말지 않는다.",
        "처음에는 기구 사용법을 확인한다."
      ]
    }

  ];

  /* ================================================
     EXERCISE COLLECTIONS
  ================================================ */

  const EXERCISES = [
    ...PUSH,
    ...PULL,
    ...LEGS
  ];

  const BY_ID = Object.fromEntries(
    EXERCISES.map(item => [item.id, item])
  );

  const CARDIO_BY_ID = Object.fromEntries(
    CARDIO.map(item => [item.id, item])
  );

  /* ================================================
     DEFAULT WORKOUT TEMPLATES
  ================================================ */

  const TEMPLATES = {

    adaptation: {

      A: [
        "chest_press",
        "shoulder_press",
        "pec_deck",
        "triceps_pushdown"
      ],

      B: [
        "lat_pulldown",
        "machine_row",
        "reverse_pec_deck",
        "dumbbell_curl"
      ],

      C: [
        "leg_press",
        "seated_leg_curl",
        "calf_raise",
        "plank"
      ],

      R: []

    },

    beginner: {

      A: [
        "chest_press",
        "incline_chest_press",
        "shoulder_press",
        "dumbbell_lateral_raise",
        "triceps_pushdown"
      ],

      B: [
        "lat_pulldown",
        "seated_row",
        "reverse_pec_deck",
        "dumbbell_curl",
        "hammer_curl"
      ],

      C: [
        "leg_press",
        "leg_extension",
        "seated_leg_curl",
        "calf_raise",
        "plank"
      ],

      R: []

    },

    intermediate: {

      A: [
        "chest_press",
        "incline_dumbbell_press",
        "shoulder_press",
        "dumbbell_lateral_raise",
        "triceps_pushdown"
      ],

      B: [
        "lat_pulldown",
        "seated_row",
        "machine_row",
        "face_pull",
        "dumbbell_curl"
      ],

      C: [
        "leg_press",
        "dumbbell_rdl",
        "seated_leg_curl",
        "calf_raise",
        "plank"
      ],

      R: []

    }

  };

  /* ================================================
     CARDIO STARTING PRESETS

     Speed and incline are suggestions only.
     They are not compulsory intensity targets.
  ================================================ */

  const CARDIO_PRESETS = {

    adaptation: {

      morning: {
        exerciseId: "treadmill_walk",
        minutes: 20,
        speed: 4,
        incline: 0
      },

      evening: {
        exerciseId: "treadmill_walk",
        minutes: 10,
        speed: 4,
        incline: 0
      }

    },

    beginner: {

      morning: {
        exerciseId: "treadmill_walk",
        minutes: 25,
        speed: 4.5,
        incline: 2
      },

      evening: {
        exerciseId: "treadmill_walk",
        minutes: 15,
        speed: 4,
        incline: 0
      }

    },

    intermediate: {

      morning: {
        exerciseId: "treadmill_walk",
        minutes: 30,
        speed: 4.5,
        incline: 3
      },

      evening: {
        exerciseId: "treadmill_walk",
        minutes: 15,
        speed: 4.5,
        incline: 1
      }

    }

  };

  /* ================================================
     HELPER FUNCTIONS
  ================================================ */

  function clone(value) {
    return value === undefined
      ? undefined
      : JSON.parse(JSON.stringify(value));
  }

  function getExercise(id) {

    return clone(BY_ID[id] || null);

  }

  function getCardio(id) {

    return clone(CARDIO_BY_ID[id] || null);

  }

  function getAll() {

    return clone(EXERCISES);

  }

  function getByRoutine(routine) {

    return clone(
      EXERCISES.filter(item =>
        item.routine === routine
      )
    );

  }

  function getByMuscle(muscle) {

    return clone(
      EXERCISES.filter(item =>
        item.primaryMuscles.includes(muscle) ||
        item.secondaryMuscles.includes(muscle)
      )
    );

  }

  function search(query = "") {

    const word = String(query)
      .trim()
      .toLowerCase();

    return clone(
      EXERCISES.filter(item => {

        const text = [

          item.id,
          item.name.ko,
          item.name.ja,
          item.name.en,

          ...item.primaryMuscles.map(
            id => MUSCLES[id]?.ko || id
          )

        ].join(" ").toLowerCase();

        return text.includes(word);

      })
    );

  }

  /* ================================================
     EQUIPMENT AND EXCLUSION FILTER
  ================================================ */

  function isAvailable(item, options = {}) {

    if (!item) {
      return false;
    }

    const equipment =
      options.equipment || [];

    const excluded =
      options.excludedExercises || [];

    const restrictions =
      options.exerciseRestrictions || [];

    if (excluded.includes(item.id)) {
      return false;
    }

    if (
      options.beginnerOnly &&
      item.difficulty !== "beginner"
    ) {
      return false;
    }

    if (
      item.equipment.includes("bodyweight")
    ) {

      return !restrictions.some(value =>
        value === item.id ||
        item.primaryMuscles.includes(value) ||
        item.secondaryMuscles.includes(value)
      );

    }

    if (
      !item.equipment.every(value =>
        equipment.includes(value)
      )
    ) {
      return false;
    }

    const muscles = [
      ...item.primaryMuscles,
      ...item.secondaryMuscles
    ];

    if (
      restrictions.some(value =>
        value === item.id ||
        muscles.includes(value)
      )
    ) {
      return false;
    }

    return true;

  }

  function getAvailableExercises(options = {}) {

    return clone(
      EXERCISES.filter(item =>
        isAvailable(item, options)
      )
    );

  }

  /* ================================================
     ALTERNATIVE EXERCISE RECOMMENDATION
  ================================================ */

  function getAlternatives(id, options = {}) {

    const original = BY_ID[id];

    if (!original) {
      return [];
    }

    const result = new Map();

    for (const alternativeId of
      original.alternatives) {

      const item = BY_ID[alternativeId];

      if (isAvailable(item, options)) {
        result.set(item.id, item);
      }

    }

    for (const item of EXERCISES) {

      if (item.id === original.id) {
        continue;
      }

      if (item.routine !== original.routine) {
        continue;
      }

      if (item.type !== original.type) {
        continue;
      }

      if (!isAvailable(item, options)) {
        continue;
      }

      const matches =
        item.primaryMuscles.some(muscle =>
          original.primaryMuscles.includes(muscle)
        );

      if (matches) {
        result.set(item.id, item);
      }

    }

    return clone(
      Array.from(result.values())
    );

  }

  /* ================================================
     RECOMMENDED SETS AND REPS
  ================================================ */

  function getPrescription(
    id,
    stage = "adaptation"
  ) {

    const item = BY_ID[id];

    if (!item) {
      return null;
    }

    const group =
      PRESCRIPTIONS[item.type];

    const prescription =
      group?.[stage] ||
      group?.adaptation;

    if (!prescription) {
      return null;
    }

    return {

      exerciseId: id,

      ...clone(prescription),

      weight: null,

      weightMode: item.weightMode,

      tracking: item.tracking,

      unilateral: item.unilateral

    };

  }

  /* ================================================
     WORKOUT GENERATOR
  ================================================ */

  function buildRoutine(
    routine,
    stage = "adaptation",
    options = {}
  ) {

    if (routine === "R") {
      return [];
    }

    const template =
      TEMPLATES[stage] ||
      TEMPLATES.adaptation;

    const ids = template[routine] || [];

    const selected = [];

    const used = new Set();

    const filters = {

      ...options,

      beginnerOnly:
        options.beginnerOnly ??
        (stage === "adaptation")

    };

    for (const id of ids) {

      let item = BY_ID[id];

      if (
        !isAvailable(item, filters) ||
        used.has(id)
      ) {

        item = getAlternatives(id, filters)
          .find(candidate =>
            !used.has(candidate.id)
          );

      }

      if (!item) {
        continue;
      }

      used.add(item.id);

      selected.push({

        exerciseId: item.id,

        ...getPrescription(
          item.id,
          stage
        )

      });

    }

    return selected;

  }

  /* ================================================
     CARDIO PLAN GENERATOR
  ================================================ */

  function getCardioPlan(
    stage = "adaptation",
    routine = "A",
    options = {}
  ) {

    const presets =
      CARDIO_PRESETS[stage] ||
      CARDIO_PRESETS.adaptation;

    const result = clone(presets);

    const equipment =
      options.equipment || [];

    if (routine === "R") {

      return {

        morning: null,
        evening: null

      };

    }

    if (routine === "C") {

      result.morning.incline = 0;

      result.evening.incline = 0;

      result.evening.minutes = 10;

    }

    if (options.highFatigue) {

      return {

        morning: null,
        evening: null

      };

    }

    if (!equipment.includes("treadmill")) {

      for (const period of [
        "morning",
        "evening"
      ]) {

        if (equipment.includes("bike")) {

          result[period] = {

            exerciseId: "stationary_bike",

            minutes: result[period].minutes,

            resistance: null

          };

        } else {

          result[period] = {

            exerciseId: "outdoor_walk",

            minutes: result[period].minutes

          };

        }

      }

    }

    if (options.morningWorkout === false) {
      result.morning = null;
    }

    if (options.eveningWorkout === false) {
      result.evening = null;
    }

    return result;

  }

  /* ================================================
     EXERCISE MEDIA
  ================================================ */

  function getMedia(id) {

    const item = BY_ID[id];

    if (!item) {
      return null;
    }

    const media = clone(item.media);

    return {

      ...media,

      searchUrl:
        "https://www.youtube.com/results?search_query=" +
        encodeURIComponent(media.searchQuery)

    };

  }

  /* ================================================
     TRAINING VOLUME
  ================================================ */

  function calculateVolume(sets, exerciseId) {

    const item = BY_ID[exerciseId];

    if (
      !Array.isArray(sets) ||
      !item ||
      item.tracking !== "weight_reps" ||
      item.weightMode === "assistance"
    ) {
      return null;
    }

    let total = 0;
    let count = 0;

    for (const set of sets) {

      if (!set.completed) {
        continue;
      }

      if (
        set.weight === null ||
        set.weight === undefined ||
        set.weight === "" ||
        set.reps === null ||
        set.reps === undefined ||
        set.reps === ""
      ) {
        continue;
      }

      const weight = Number(set.weight);
      const reps = Number(set.reps);

      if (
        !Number.isFinite(weight) ||
        !Number.isFinite(reps) ||
        weight < 0 ||
        reps <= 0
      ) {
        continue;
      }

      let multiplier = 1;

      if (item.unilateral) {

        if (set.bothSides === true) {
          multiplier = 2;
        }

      } else if (
        item.weightMode === "per_hand"
      ) {

        multiplier = 2;

      }

      total += weight * reps * multiplier;

      count++;

    }

    return count > 0
      ? Math.round(total * 100) / 100
      : null;

  }

  /* ================================================
     MUSCLE SET COUNTS
  ================================================ */

  function calculateMuscleSets(records = []) {

    const result = {};

    for (const id of Object.keys(MUSCLES)) {

      result[id] = {
        primary: 0,
        secondary: 0
      };

    }

    for (const record of records) {

      const item =
        BY_ID[record.exerciseId];

      if (!item) {
        continue;
      }

      const sets = Array.isArray(record.sets)
        ? record.sets.filter(set =>
            set.completed === true
          ).length
        : 0;

      for (const muscle of
        item.primaryMuscles) {

        result[muscle].primary += sets;

      }

      for (const muscle of
        item.secondaryMuscles) {

        result[muscle].secondary += sets;

      }

    }

    return result;

  }

  /* ================================================
     DATABASE VALIDATION
  ================================================ */

  function validate() {

    const errors = [];

    const ids = new Set();

    for (const item of EXERCISES) {

      if (ids.has(item.id)) {

        errors.push(
          "Duplicate exercise: " + item.id
        );

      }

      ids.add(item.id);

      for (const muscle of [
        ...item.primaryMuscles,
        ...item.secondaryMuscles
      ]) {

        if (!MUSCLES[muscle]) {

          errors.push(
            item.id + ": Unknown muscle " + muscle
          );

        }

      }

      for (const equipment of
        item.equipment) {

        if (!EQUIPMENT[equipment]) {

          errors.push(
            item.id + ": Unknown equipment " + equipment
          );

        }

      }

      for (const alternative of
        item.alternatives) {

        if (!BY_ID[alternative]) {

          errors.push(
            item.id + ": Unknown alternative " + alternative
          );

        }

      }

    }

    for (const stage of
      Object.keys(TEMPLATES)) {

      for (const routine of [
        "A", "B", "C", "R"
      ]) {

        for (const id of
          TEMPLATES[stage][routine]) {

          if (!BY_ID[id]) {

            errors.push(
              "Unknown template exercise: " + id
            );

          }

        }

      }

    }

    return {

      valid: errors.length === 0,

      exerciseCount: EXERCISES.length,

      cardioCount: CARDIO.length,

      errors

    };

  }

  function deepFreeze(value) {

    if (
      value &&
      typeof value === "object" &&
      !Object.isFrozen(value)
    ) {

      Object.values(value).forEach(deepFreeze);

      Object.freeze(value);

    }

    return value;

  }

  /* ================================================
     PUBLIC API
  ================================================ */

  return deepFreeze({

    VERSION,

    ROUTINES,

    MUSCLES,

    EQUIPMENT,

    PRESCRIPTIONS,

    PUSH,
    PULL,
    LEGS,
    CARDIO,

    EXERCISES,

    BY_ID,

    CARDIO_BY_ID,

    TEMPLATES,

    CARDIO_PRESETS,

    getExercise,

    getCardio,

    getAll,

    getByRoutine,

    getByMuscle,

    search,

    isAvailable,

    getAvailableExercises,

    getAlternatives,

    getPrescription,

    buildRoutine,

    getCardioPlan,

    getMedia,

    calculateVolume,

    calculateMuscleSets,

    validate

  });

})();

/* END OF EXERCISE-DATA.JS */
