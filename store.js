/* TilFlow — Unified LocalStorage Store & Live Cross-Tab Synchronization */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'tilflow_db_v1';
  var SESSION_KEY = 'tilflow_session_v1';
  var TWOGIS_STORAGE_KEY = 'tilflow_2gis_key';
  var DEFAULT_2GIS_KEY = 'f6000069-c849-4938-b7a5-2d34edea54ff';
  var CHANNEL_NAME = 'tilflow_sync';
  var TAB_ID = 'tab_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now();

  function readStoredTwoGisKey() {
    try {
      return String(global.localStorage.getItem(TWOGIS_STORAGE_KEY) || '').trim();
    } catch (e) {
      return '';
    }
  }

  function writeStoredTwoGisKey(keyVal) {
    try {
      global.localStorage.setItem(TWOGIS_STORAGE_KEY, String(keyVal || '').trim());
    } catch (e) {}
  }

  function ensureDefaultTwoGisKey(preferred) {
    var existing = readStoredTwoGisKey();
    if (existing) return existing;
    var resolved = String(preferred || '').trim() || DEFAULT_2GIS_KEY;
    writeStoredTwoGisKey(resolved);
    return resolved;
  }

  /* ===================================================================== */
  /* 7 KEY KAZAKH LANGUAGE SKILLS (ORDER NO. 399 · APPENDIX 47)            */
  /* ===================================================================== */
  var SKILLS_7 = [
    { id: 'listening',     kk: 'Тыңдалым',      ru: 'Аудирование',     badgeClass: 'tf-badge-accent' },
    { id: 'speaking',      kk: 'Айтылым',       ru: 'Говорение',       badgeClass: 'tf-badge-ok' },
    { id: 'reading',       kk: 'Оқылым',        ru: 'Чтение',          badgeClass: 'tf-badge-sov' },
    { id: 'writing',       kk: 'Жазылым',       ru: 'Письмо',          badgeClass: 'tf-badge-russism' },
    { id: 'grammar',       kk: 'Грамматика',    ru: 'Грамматика',      badgeClass: 'tf-badge-case' },
    { id: 'vocabulary',    kk: 'Сөздік қор',    ru: 'Словарный запас', badgeClass: 'tf-badge-ok' },
    { id: 'communication', kk: 'Қарым-қатынас', ru: 'Общение',         badgeClass: 'tf-badge-accent' }
  ];

  function normalizeSkillKey(itemOrKey) {
    var raw = '';
    if (typeof itemOrKey === 'string') {
      raw = itemOrKey;
    } else if (itemOrKey && typeof itemOrKey === 'object') {
      raw = itemOrKey.skill || itemOrKey.responseType || itemOrKey.type || '';
    }
    var k = String(raw || '').trim().toLowerCase();
    if (k === 'listening' || k === 'reading' || k === 'writing' || k === 'grammar' || k === 'vocabulary' || k === 'communication' || k === 'speaking') {
      return k;
    }
    return 'speaking';
  }

  function getSkillMeta(itemOrKey) {
    var id = normalizeSkillKey(itemOrKey);
    return SKILLS_7.find(function (s) { return s.id === id; }) || SKILLS_7[1];
  }

  var listeners = [];
  var channel = null;
  var lastAppliedUpdatedAt = 0;

  function nowIso() {
    return new Date().toISOString();
  }

  function minsAgoIso(mins) {
    return new Date(Date.now() - mins * 60000).toISOString();
  }

  /* ===================================================================== */
  /* UNIVERSAL ROUTE DESTINATION PRESETS & AUTO-TRANSLATION                */
  /* ===================================================================== */
  var DESTINATION_PRESETS = [
    { key: 'library', ru: 'Библиотека', kk: 'Кітапхана', kkTo: 'кітапханаға', osmQuery: 'библиотека', custom: false },
    { key: 'shop', ru: 'Магазин', kk: 'Дүкен', kkTo: 'дүкенге', osmQuery: 'магазин', custom: false },
    { key: 'shoe_shop', ru: 'Обувной магазин', kk: 'Аяқ киім дүкені', kkTo: 'аяқ киім дүкеніне', osmQuery: 'обувной магазин', custom: false },
    { key: 'market', ru: 'Рынок', kk: 'Базар', kkTo: 'базарға', osmQuery: 'рынок', custom: false },
    { key: 'house', ru: 'Дом', kk: 'Үй', kkTo: 'үйге', osmQuery: 'дом', custom: false },
    { key: 'second_house', ru: 'Второй дом', kk: 'Екінші үй', kkTo: 'екінші үйге', osmQuery: 'второй дом', custom: false },
    { key: 'three_story_house', ru: 'Трёхэтажный дом', kk: 'Үш қабатты үй', kkTo: 'үш қабатты үйге', osmQuery: 'трёхэтажный дом', custom: false },
    { key: 'pharmacy', ru: 'Аптека', kk: 'Дәріхана', kkTo: 'дәріханаға', osmQuery: 'аптека', custom: false },
    { key: 'park', ru: 'Парк', kk: 'Саябақ', kkTo: 'саябаққа', osmQuery: 'парк', custom: false }
  ];

  var DEFAULT_DESTINATION = Object.assign({}, DESTINATION_PRESETS[0]);

  function autoTranslateDestination(ruText) {
    var clean = String(ruText || '').trim();
    if (!clean) return 'Кітапхана';
    var low = clean.toLowerCase();
    var exact = DESTINATION_PRESETS.find(function (p) {
      return p.ru.toLowerCase() === low || p.kk.toLowerCase() === low;
    });
    if (exact) return exact.kk;

    if (/обув/i.test(low)) return 'Аяқ киім дүкені';
    if (/тр[её]хэтаж/i.test(low)) return 'Үш қабатты үй';
    if (/второй\s+дом/i.test(low)) return 'Екінші үй';
    if (/библиотек/i.test(low)) return 'Кітапхана';
    if (/рынок|базар/i.test(low)) return clean.replace(/рынок/i, 'Базар');
    if (/магазин|супермаркет/i.test(low)) return 'Дүкен';
    if (/аптек/i.test(low)) return 'Дәріхана';
    if (/парк|сквер/i.test(low)) return 'Саябақ';
    if (/больниц/i.test(low)) return 'Аурухана';
    if (/поликлиник/i.test(low)) return 'Емхана';
    if (/остановк/i.test(low)) return 'Аялдама';
    if (/музей/i.test(low)) return 'Мұражай';
    if (/кафе|столов/i.test(low)) return 'Дәмхана';
    if (/спорт/i.test(low)) return 'Спорт кешені';
    if (/\bдом\b/i.test(low)) return 'Үй';
    return clean;
  }

  function normalizeDestination(dest) {
    if (!dest) return Object.assign({}, DEFAULT_DESTINATION);
    if (typeof dest === 'string') {
      var byKey = DESTINATION_PRESETS.find(function (p) {
        return p.key === dest || p.ru.toLowerCase() === dest.toLowerCase();
      });
      if (byKey) return Object.assign({}, byKey);
      var cleanStr = dest.trim();
      if (!cleanStr) return Object.assign({}, DEFAULT_DESTINATION);
      return {
        key: 'custom',
        ru: cleanStr,
        kk: autoTranslateDestination(cleanStr),
        kkTo: '',
        osmQuery: cleanStr,
        custom: true
      };
    }

    var ru = String(dest.ru || '').trim();
    if (!ru) return Object.assign({}, DEFAULT_DESTINATION);
    var matchedPreset = DESTINATION_PRESETS.find(function (p) {
      return (dest.key && p.key === dest.key && p.ru.toLowerCase() === ru.toLowerCase()) ||
        p.ru.toLowerCase() === ru.toLowerCase();
    });
    if (matchedPreset) {
      return {
        key: matchedPreset.key,
        ru: matchedPreset.ru,
        kk: String(dest.kk || '').trim() || matchedPreset.kk,
        kkTo: matchedPreset.kkTo,
        osmQuery: String(dest.osmQuery || '').trim() || matchedPreset.osmQuery,
        custom: false
      };
    }

    var kkVal = String(dest.kk || '').trim() || autoTranslateDestination(ru);
    return {
      key: 'custom',
      ru: ru,
      kk: kkVal,
      kkTo: String(dest.kkTo || '').trim(),
      osmQuery: String(dest.osmQuery || '').trim() || ru,
      custom: dest.custom !== false
    };
  }

  /* Official Kazakhstan 10-Point Formative Assessment (ФО) Scale */
  function scoreToGrade10(percent) {
    var p = Number(percent || 0);
    if (p >= 95) return 10;
    if (p >= 85) return 9;
    if (p >= 75) return 8;
    if (p >= 65) return 7;
    if (p >= 55) return 6;
    if (p >= 45) return 5;
    if (p >= 35) return 4;
    return 3;
  }

  function getEffectiveGrade(resp) {
    if (!resp) return null;
    if (resp.teacher_grade !== null && resp.teacher_grade !== undefined && !isNaN(Number(resp.teacher_grade))) {
      return Math.max(1, Math.min(10, Math.round(Number(resp.teacher_grade))));
    }
    if (resp.auto_grade !== null && resp.auto_grade !== undefined && !isNaN(Number(resp.auto_grade))) {
      return Math.max(1, Math.min(10, Math.round(Number(resp.auto_grade))));
    }
    return scoreToGrade10(resp.score);
  }

  function createSeedData() {
    return {
      version: 2,
      updatedAt: Date.now(),
      lastEvent: {
        type: 'seed_init',
        actor: 'Система',
        message: 'Демо-база загружена',
        timestamp: nowIso()
      },
      teacher: {
        id: 'tch_aigul',
        role: 'teacher',
        login: 'admin',
        name: 'Айгуль Маратовна',
        subject: 'Казахский язык · 7 классы',
        school: 'Школа-гимназия №17',
        city: 'Атырау'
      },
      users: [
        {
          id: 'stu_mirzhan',
          role: 'student',
          login: 'mirzhan',
          password: '123',
          name: 'Миржан Сериков',
          grade: '7 «Б»',
          school: 'Школа-гимназия №17',
          city: 'Атырау'
        },
        {
          id: 'tch_aigul',
          role: 'teacher',
          login: 'aigul',
          password: '123',
          name: 'Айгуль Маратовна',
          subject: 'Казахский язык · 7 классы',
          school: 'Школа-гимназия №17',
          city: 'Атырау'
        }
      ],
      students: [
        {
          id: 'stu_mirzhan',
          name: 'Миржан Сериков',
          grade: '7 «Б»',
          school: 'Школа-гимназия №17',
          city: 'Атырау',
          focusArea: 'case',
          focusLabel: 'Падежи и SOV',
          streakDays: 5,
          xp: 125,
          isDemoTarget: true
        },
        {
          id: 'stu_artem',
          name: 'Артём Ковалёв',
          grade: '7 «Б»',
          school: 'Школа-гимназия №17',
          city: 'Атырау',
          focusArea: 'sov',
          focusLabel: 'Падежи / SOV',
          streakDays: 3,
          xp: 80
        },
        {
          id: 'stu_alina',
          name: 'Алина Соколова',
          grade: '7 «А»',
          school: 'Школа-лицей №60',
          city: 'Астана',
          focusArea: 'russism',
          focusLabel: 'Русские заимствования в речи',
          streakDays: 4,
          xp: 95
        },
        {
          id: 'stu_daniyar',
          name: 'Данияр Тлеубергенов',
          grade: '7 «В»',
          school: 'Гимназия №159',
          city: 'Алматы',
          focusArea: 'exemplar',
          focusLabel: 'Эталон',
          streakDays: 12,
          xp: 310
        },
        {
          id: 'stu_ekaterina',
          name: 'Екатерина Морозова',
          grade: '7 «А»',
          school: 'СОШ №25',
          city: 'Караганда',
          focusArea: 'case',
          focusLabel: 'Падежи',
          streakDays: 6,
          xp: 145
        },
        {
          id: 'stu_maxim',
          name: 'Максим Волков',
          grade: '7 «Б»',
          school: 'Школа-лицей №8',
          city: 'Шымкент',
          focusArea: 'russism',
          focusLabel: 'Русские заимствования в речи',
          streakDays: 2,
          xp: 90
        },
        {
          id: 'stu_sofia',
          name: 'София Ким',
          grade: '7 «А»',
          school: 'Гимназия №3',
          city: 'Павлодар',
          focusArea: 'sov',
          focusLabel: 'Порядок слов SOV',
          streakDays: 7,
          xp: 105
        },
        {
          id: 'stu_timur',
          name: 'Тимур Абдрахманов',
          grade: '7 «В»',
          school: 'Школа-гимназия №4',
          city: 'Усть-Каменогорск',
          focusArea: 'case',
          focusLabel: 'Падежи',
          streakDays: 8,
          xp: 135
        },
        {
          id: 'stu_darya',
          name: 'Дарья Попова',
          grade: '7 «Б»',
          school: 'СОШ №11',
          city: 'Костанай',
          focusArea: 'russism',
          focusLabel: 'Заимствования и падежи',
          streakDays: 4,
          xp: 105
        },
        {
          id: 'stu_ilya',
          name: 'Илья Смирнов',
          grade: '7 «А»',
          school: 'Школа-лицей №23',
          city: 'Актобе',
          focusArea: 'sov',
          focusLabel: 'Порядок слов SOV',
          streakDays: 5,
          xp: 90
        },
        {
          id: 'stu_aruzhan',
          name: 'Аружан Нуртаева',
          grade: '7 «Б»',
          school: 'Школа-гимназия №17',
          city: 'Атырау',
          focusArea: 'exemplar',
          focusLabel: 'Грамотная речь',
          streakDays: 6,
          xp: 160
        },
        {
          id: 'stu_nurasyl',
          name: 'Нұрасыл Қайратов',
          grade: '7 «А»',
          school: 'НИШ ХБН',
          city: 'Атырау',
          focusArea: 'case',
          focusLabel: 'Падежи',
          streakDays: 5,
          xp: 140
        },
        {
          id: 'stu_dias',
          name: 'Диас Бекенов',
          grade: '7 «В»',
          school: 'Школа-лицей №60',
          city: 'Астана',
          focusArea: 'exemplar',
          focusLabel: 'Эталон',
          streakDays: 9,
          xp: 230
        },
        {
          id: 'stu_madina',
          name: 'Мадина Ерланова',
          grade: '7 «А»',
          school: 'Гимназия №159',
          city: 'Алматы',
          focusArea: 'exemplar',
          focusLabel: 'Грамотная речь',
          streakDays: 8,
          xp: 210
        },
        {
          id: 'stu_sanzhar',
          name: 'Санжар Омаров',
          grade: '7 «Б»',
          school: 'Школа-лицей №8',
          city: 'Шымкент',
          focusArea: 'sov',
          focusLabel: 'Порядок слов SOV',
          streakDays: 7,
          xp: 175
        }
      ],
      assignments: [
        {
          id: 'asg_route_library',
          title: 'Маршрут от школы до библиотеки',
          titleKz: 'Мектептен кітапханаға дейінгі бағыт',
          type: 'route',
          focus: 'Падежи и порядок слов SOV',
          targetType: 'class',
          targetStudentId: null,
          targetLabel: 'Весь класс 7 «Б»',
          curriculumRef: 'Приказ №399 · Приложение 47 · Раздел «Қала және бағыт»',
          description: 'Опишите пеший путь от Школы-гимназии №17 до областной библиотеки в 3–4 предложениях на казахском языке. Используйте шығыс септік (-тен/-нан), барыс септік (-ға/-ге) и глагол в конце предложения (SOV).',
          keywords: ['мектептен', 'Сәтбаев көшесімен', 'түзу жүремін', 'бағдаршамнан кейін', 'оңға бұрыламын', 'кітапханаға'],
          destination: normalizeDestination('library'),
          status: 'pending',
          completedBy: {},
          dueDate: 'Сегодня, 18:00',
          createdAt: minsAgoIso(240),
          createdBy: 'Айгуль Маратовна'
        },
        {
          id: 'asg_city_places',
          title: 'Общественные места моего района',
          titleKz: 'Ауданымдағы қоғамдық орындар',
          type: 'drill',
          focus: 'Русские заимствования в речи',
          targetType: 'class',
          targetStudentId: null,
          targetLabel: 'Все 7-е классы',
          curriculumRef: 'Приказ №399 · Приложение 47 · 5-минутка (барыс / жатыс септік)',
          description: 'Напишите 2–3 предложения о том, какие общественные места находятся рядом с вашей школой и куда вы ходите после уроков без использования русизмов.',
          keywords: ['ауданда', 'кітапханаға', 'саябақта', 'аялдаманың жанында', 'орналасқан'],
          destination: normalizeDestination('park'),
          status: 'pending',
          completedBy: {},
          dueDate: 'Завтра, 15:00',
          createdAt: minsAgoIso(180),
          createdBy: 'Айгуль Маратовна'
        }
      ],
      events: [
        {
          id: 'ev_seed_1',
          type: 'response_added',
          actor: 'Миржан Сериков',
          studentId: 'stu_mirzhan',
          title: 'Миржан Сериков отправил ответ по маршруту',
          detail: '7 «Б» · Школа-гимназия №17, Атырау · 72/100',
          timestamp: minsAgoIso(18),
          isFresh: false
        },
        {
          id: 'ev_seed_2',
          type: 'response_added',
          actor: 'Артём Ковалёв',
          studentId: 'stu_artem',
          title: 'Артём Ковалёв отправил ответ (падежи / SOV)',
          detail: '7 «Б» · Школа-гимназия №17, Атырау · 64/100',
          timestamp: minsAgoIso(25),
          isFresh: false
        },
        {
          id: 'ev_seed_3',
          type: 'response_added',
          actor: 'Алина Соколова',
          studentId: 'stu_alina',
          title: 'Алина Соколова отправила ответ (смешанная речь KZ / RU)',
          detail: '7 «А» · Школа-лицей №60, Астана · 58/100',
          timestamp: minsAgoIso(34),
          isFresh: false
        },
        {
          id: 'ev_seed_4',
          type: 'response_added',
          actor: 'Данияр Тлеубергенов',
          studentId: 'stu_daniyar',
          title: 'Данияр Тлеубергенов сдал эталонный ответ',
          detail: '7 «В» · Гимназия №159, Алматы · 100/100',
          timestamp: minsAgoIso(42),
          isFresh: false
        }
      ],
      responses: [
        {
          id: 'resp_01',
          studentId: 'stu_mirzhan',
          assignmentId: 'asg_route_library',
          text: 'Мен мектептен шығамын и прямо жүремін. Бағдаршамнан кейін оңға бұрылып, барамын кітапхана.',
          score: 72,
          auto_grade: 7,
          teacher_grade: null,
          errors: [
            {
              type: 'russism',
              fragment: 'и прямо',
              suggestion: 'және түзу',
              rule: 'Русизм: замените «и прямо» на «және түзу»'
            },
            {
              type: 'sov',
              fragment: 'барамын',
              suggestion: 'перенести глагол в конец: «кітапханаға барамын»',
              rule: 'Порядок слов SOV: сказуемое должно стоять в конце предложения'
            },
            {
              type: 'case',
              fragment: 'кітапхана',
              suggestion: 'кітапханаға',
              rule: 'Барыс септік: направление движения требует окончания -ға'
            }
          ],
          teacherComment: 'Миржан, маршрут описан логично. Исправь русизм «и прямо», добавь барыс септік «кітапханаға» и перенеси глагол в конец.',
          createdAt: minsAgoIso(18)
        },
        {
          id: 'resp_02',
          studentId: 'stu_artem',
          assignmentId: 'asg_route_library',
          text: 'Мен барамын мектептен кітапхана. Кейін Сәтбаев көше бойымен түзу жүремін. Саябақ жанында оңға бұрыламын.',
          score: 64,
          auto_grade: 6,
          teacher_grade: null,
          errors: [
            {
              type: 'sov',
              fragment: 'барамын мектептен',
              suggestion: 'мектептен ... барамын',
              rule: 'Порядок слов SOV: глагол «барамын» ставится в конце предложения'
            },
            {
              type: 'case',
              fragment: 'кітапхана',
              suggestion: 'кітапханаға',
              rule: 'Барыс септік: «кітапханаға» (в библиотеку)'
            },
            {
              type: 'case',
              fragment: 'көше бойымен',
              suggestion: 'көшесінің бойымен',
              rule: 'Тәуелдік және ілік септік: «Сәтбаев көшесінің бойымен»'
            }
          ],
          teacherComment: 'Артём, повтори схему порядка слов SOV и барыс септік.',
          createdAt: minsAgoIso(25)
        },
        {
          id: 'resp_03',
          studentId: 'stu_alina',
          assignmentId: 'asg_route_library',
          text: 'Мектептен шығып, светофордан кейін направо бұрыламын. Остановканың жанында үлкен библиотека орналасқан.',
          score: 58,
          auto_grade: 6,
          teacher_grade: null,
          errors: [
            {
              type: 'russism',
              fragment: 'светофордан',
              suggestion: 'бағдаршамнан',
              rule: 'Русизм: используйте казахский термин «бағдаршам»'
            },
            {
              type: 'russism',
              fragment: 'направо',
              suggestion: 'оңға',
              rule: 'Русизм: направление «направо» — «оңға»'
            },
            {
              type: 'russism',
              fragment: 'Остановканың',
              suggestion: 'Аялдаманың',
              rule: 'Русское заимствование: «остановка» → «аялдама»'
            },
            {
              type: 'russism',
              fragment: 'библиотека',
              suggestion: 'кітапхана',
              rule: 'Русизм: используйте «кітапхана»'
            }
          ],
          teacherComment: 'Алина, грамматический каркас хороший, но важно заменить русские слова казахскими эквивалентами из словаря урока.',
          createdAt: minsAgoIso(34)
        },
        {
          id: 'resp_04',
          studentId: 'stu_daniyar',
          assignmentId: 'asg_route_library',
          text: 'Мен мектептен шығып, Сәтбаев көшесімен түзу жүремін. Бағдаршамнан кейін оңға бұрылып, Жеңіс саябағының жанынан өтемін. Сол жақта облыстық кітапхана орналасқан.',
          score: 100,
          auto_grade: 10,
          teacher_grade: 10,
          errors: [],
          teacherComment: 'Эталонный ответ: точные падежные окончания, чистая лексика без русизмов и безупречный порядок слов SOV.',
          createdAt: minsAgoIso(42)
        },
        {
          id: 'resp_05',
          studentId: 'stu_ekaterina',
          assignmentId: 'asg_route_library',
          text: 'Мен мектеп шығып, түзу жүремін. Көшеде бағдаршам бар, сосын солға бұрыламын да, кітапхана жетемін.',
          score: 76,
          auto_grade: 8,
          teacher_grade: null,
          errors: [
            {
              type: 'case',
              fragment: 'мектеп шығып',
              suggestion: 'мектептен шығып',
              rule: 'Шығыс септік: «из школы» требует окончания -тен'
            },
            {
              type: 'case',
              fragment: 'кітапхана жетемін',
              suggestion: 'кітапханаға жетемін',
              rule: 'Барыс септік: «до библиотеки» требует окончания -ға'
            }
          ],
          teacherComment: '',
          createdAt: minsAgoIso(55)
        },
        {
          id: 'resp_06',
          studentId: 'stu_maxim',
          assignmentId: 'asg_route_library',
          text: 'Мектептен шығамын да, прямо жүремін. Перекрестоктан кейін налево бұрылып, кітапханаға барамын.',
          score: 67,
          auto_grade: 7,
          teacher_grade: null,
          errors: [
            {
              type: 'russism',
              fragment: 'прямо',
              suggestion: 'түзу',
              rule: 'Русизм: используйте «түзу»'
            },
            {
              type: 'russism',
              fragment: 'Перекрестоктан',
              suggestion: 'Қиылыстан',
              rule: 'Русское заимствование: «перекресток» → «қиылыс»'
            },
            {
              type: 'russism',
              fragment: 'налево',
              suggestion: 'солға',
              rule: 'Русизм: «налево» → «солға»'
            }
          ],
          teacherComment: '',
          createdAt: minsAgoIso(68)
        },
        {
          id: 'resp_07',
          studentId: 'stu_sofia',
          assignmentId: 'asg_route_library',
          text: 'Мен жүремін Сәтбаев көшесімен түзу. Кейін бұрыламын оңға бағдаршамнан кейін. Облыстық кітапханаға жетемін.',
          score: 78,
          auto_grade: 8,
          teacher_grade: 8,
          errors: [
            {
              type: 'sov',
              fragment: 'жүремін Сәтбаев көшесімен',
              suggestion: 'Сәтбаев көшесімен түзу жүремін',
              rule: 'Порядок слов SOV: сказуемое «жүремін» переносится в конец'
            },
            {
              type: 'sov',
              fragment: 'бұрыламын оңға',
              suggestion: 'бағдаршамнан кейін оңға бұрыламын',
              rule: 'Порядок слов SOV: обстоятельство перед глаголом'
            }
          ],
          teacherComment: 'София, падежи верны, следи за позицией глагола в конце фразы.',
          createdAt: minsAgoIso(84)
        },
        {
          id: 'resp_08',
          studentId: 'stu_timur',
          assignmentId: 'asg_city_places',
          text: 'Біздің ауданда мектеп, емхана және кітапхана бар. Мен достарыммен сабақтан кейін кітапхана барамын.',
          score: 88,
          auto_grade: 9,
          teacher_grade: null,
          errors: [
            {
              type: 'case',
              fragment: 'кітапхана барамын',
              suggestion: 'кітапханаға барамын',
              rule: 'Барыс септік: «кітапханаға»'
            }
          ],
          teacherComment: '',
          createdAt: minsAgoIso(95)
        },
        {
          id: 'resp_09',
          studentId: 'stu_darya',
          assignmentId: 'asg_city_places',
          text: 'Менің үйімнің жанында парк пен остановка бар. Демалыс күні біз саябақ серуендейміз.',
          score: 69,
          auto_grade: 7,
          teacher_grade: null,
          errors: [
            {
              type: 'russism',
              fragment: 'парк',
              suggestion: 'саябақ',
              rule: 'Русизм: используйте «саябақ»'
            },
            {
              type: 'russism',
              fragment: 'остановка',
              suggestion: 'аялдама',
              rule: 'Русизм: используйте «аялдама»'
            },
            {
              type: 'case',
              fragment: 'саябақ серуендейміз',
              suggestion: 'саябақта серуендейміз',
              rule: 'Жатыс септік: «в парке» требует окончания -та'
            }
          ],
          teacherComment: '',
          createdAt: minsAgoIso(112)
        },
        {
          id: 'resp_10',
          studentId: 'stu_ilya',
          assignmentId: 'asg_city_places',
          text: 'Біздің мектеп орналасқан орталық көшеде. Мен барамын жаттығудан кейін облыстық кітапханаға.',
          score: 75,
          auto_grade: 8,
          teacher_grade: null,
          errors: [
            {
              type: 'sov',
              fragment: 'орналасқан орталық көшеде',
              suggestion: 'орталық көшеде орналасқан',
              rule: 'Порядок слов SOV: сказуемое «орналасқан» должно завершать фразу'
            },
            {
              type: 'sov',
              fragment: 'барамын жаттығудан кейін',
              suggestion: 'жаттығудан кейін облыстық кітапханаға барамын',
              rule: 'Порядок слов SOV: глагол ставится в конце предложения'
            }
          ],
          teacherComment: '',
          createdAt: minsAgoIso(130)
        },
        {
          id: 'resp_11',
          studentId: 'stu_aruzhan',
          assignmentId: 'asg_route_library',
          text: 'Мен мектептен шығып, Сәтбаев көшесімен түзу жүремін. Бағдаршамнан кейін оңға бұрылып, облыстық кітапханаға тез жетемін.',
          score: 88,
          auto_grade: 9,
          teacher_grade: 9,
          errors: [],
          teacherComment: 'Жарайсың, Аружан! Сөйлемдерің өте сауатты.',
          createdAt: minsAgoIso(48)
        },
        {
          id: 'resp_12',
          studentId: 'stu_nurasyl',
          assignmentId: 'asg_route_library',
          text: 'Мен мектептен шығамын да, түзу жүремін. Бағдаршам жанында солға бұрылып, қалалық кітапханаға барамын.',
          score: 79,
          auto_grade: 8,
          teacher_grade: null,
          errors: [
            {
              type: 'case',
              fragment: 'Бағдаршам жанында',
              suggestion: 'Бағдаршамның жанында',
              rule: 'Изафет: перед «жанында» нужен ілік септік (-ның)'
            }
          ],
          teacherComment: '',
          createdAt: minsAgoIso(62)
        },
        {
          id: 'resp_13',
          studentId: 'stu_dias',
          assignmentId: 'asg_route_library',
          text: 'Сабақтан кейін мен мектептен шығып, даңғыл бойымен түзу жүремін. Қиылыстан кейін оңға бұрыламын, сол жақта үлкен кітапхана орналасқан.',
          score: 92,
          auto_grade: 9,
          teacher_grade: 9,
          errors: [],
          teacherComment: 'Өте жақсы бағыт сипаттамасы, Диас!',
          createdAt: minsAgoIso(74)
        },
        {
          id: 'resp_14',
          studentId: 'stu_madina',
          assignmentId: 'asg_city_places',
          text: 'Біздің ауданда мектеп, саябақ және қалалық кітапхана бар. Мен сабақтан кейін оқу залында кітап оқимын.',
          score: 86,
          auto_grade: 9,
          teacher_grade: null,
          errors: [],
          teacherComment: '',
          createdAt: minsAgoIso(89)
        },
        {
          id: 'resp_15',
          studentId: 'stu_sanzhar',
          assignmentId: 'asg_route_library',
          text: 'Мен мектептен шығып, орталық көшесімен түзу жүремін. Аялдаманың жанынан өтіп, кітапханаға барамын.',
          score: 82,
          auto_grade: 8,
          teacher_grade: null,
          errors: [],
          teacherComment: '',
          createdAt: minsAgoIso(105)
        }
      ],
      vocabByStudent: {
        stu_mirzhan: [
          {
            id: 'voc_1',
            kz: 'мектептен',
            ru: 'из школы',
            grammar: 'Шығыс септік (-тен)',
            example: 'Мен мектептен шығамын.',
            learned: true
          },
          {
            id: 'voc_2',
            kz: 'кітапханаға',
            ru: 'в библиотеку',
            grammar: 'Барыс септік (-ға)',
            example: 'Сабақтан кейін кітапханаға барамын.',
            learned: false
          },
          {
            id: 'voc_3',
            kz: 'бағдаршам',
            ru: 'светофор',
            grammar: 'Зат есім (без русизма «светофор»)',
            example: 'Бағдаршамнан кейін оңға бұрыламын.',
            learned: true
          },
          {
            id: 'voc_4',
            kz: 'түзу жүру',
            ru: 'идти прямо',
            grammar: 'Етістік тіркесі (вместо «прямо»)',
            example: 'Сәтбаев көшесімен түзу жүремін.',
            learned: false
          },
          {
            id: 'voc_5',
            kz: 'оңға / солға бұрылу',
            ru: 'повернуть направо / налево',
            grammar: 'Бағыт етістігі',
            example: 'Қиылыста оңға бұрыламын.',
            learned: true
          },
          {
            id: 'voc_6',
            kz: 'аялдама',
            ru: 'остановка',
            grammar: 'Зат есім (вместо «остановка»)',
            example: 'Аялдаманың жанында саябақ бар.',
            learned: false
          }
        ]
      },
      chatByStudent: {
        stu_mirzhan: [
          {
            id: 'msg_1',
            scenario: 'route',
            sender: 'bot',
            text: 'Сәлем, Миржан! Бүгін «Мектептен кітапханаға дейінгі бағыт» тақырыбын жаттықтырамыз. Сен мектептен шыққан соң қай көшемен жүресің?',
            translation: 'Привет, Миржан! Сегодня тренируем тему «Маршрут от школы до библиотеки». По какой улице ты идёшь, выходя из школы?',
            note: 'Подсказка: используй конструкцию «... көшесімен түзу жүремін» (SOV).',
            createdAt: minsAgoIso(15)
          },
          {
            id: 'msg_2',
            scenario: 'route',
            sender: 'student',
            text: 'Мен Сәтбаев көшесімен түзу жүремін.',
            speechMode: 'Казахский язык',
            errors: [],
            miniHint: '',
            createdAt: minsAgoIso(12)
          },
          {
            id: 'msg_3',
            scenario: 'route',
            sender: 'bot',
            text: 'Жарайсың! Падеж (-мен) және сөз тәртібі дұрыс. Ал бағдаршамнан кейін қай жаққа бұрыласың және қайда барасың?',
            translation: 'Молодец! Падеж (-мен) и порядок слов верные. А куда ты поворачиваешь после светофора и куда идёшь?',
            note: 'Попробуй ответить без русизмов «направо / библиотека».',
            createdAt: minsAgoIso(11)
          }
        ]
      },
      apiSettings: {
        mode: 'gemini',
        provider: 'gemini_api',
        geminiApiKey: 'AQ.Ab8RN6JjDamX52DMmHjx8b-sm6repidHCwxNbKVH1-Ulj_wU3w',
        gladiaApiKey: 's-workspace-eb7u23_live_pk_1f97144ad51d85c88d9f84f9b38a43ce',
        groqApiKey: '',
        twogisApiKey: ensureDefaultTwoGisKey(DEFAULT_2GIS_KEY),
        endpointUrl: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
        modelName: 'gemini-3.5-flash-lite -> gemini-3.5-flash -> gemini-4-hydrogen',
        apiKey: 'AQ.Ab8RN6JjDamX52DMmHjx8b-sm6repidHCwxNbKVH1-Ulj_wU3w',
        geminiKeyMigratedV3: true,
        voiceDefaultMigratedV5: true,
        strictness: 'standard_47'
      },
      ratingSeedMigratedV4: true
    };
  }

  function loadRawDb() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var seed = createSeedData();
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 2 || !Array.isArray(parsed.students) || !Array.isArray(parsed.responses)) {
        var reset = createSeedData();
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(reset));
        return reset;
      }
      if (!parsed.vocabByStudent) parsed.vocabByStudent = {};
      if (!parsed.chatByStudent) parsed.chatByStudent = {};
      if (!Array.isArray(parsed.events)) parsed.events = createSeedData().events;
      var defaultCfg = createSeedData().apiSettings;
      var OLD_GEMINI_KEY = 'AQ.Ab8RN6LUK3WVMZCUfV9VMU7iUstrLR7txRY7POR_wT2ueknb9w';
      var NEW_GEMINI_KEY = defaultCfg.geminiApiKey;
      var migrated = false;
      if (!parsed.apiSettings) {
        parsed.apiSettings = defaultCfg;
        migrated = true;
      } else {
        if (!parsed.apiSettings.gladiaApiKey) parsed.apiSettings.gladiaApiKey = defaultCfg.gladiaApiKey;
        if (parsed.apiSettings.groqApiKey === undefined) parsed.apiSettings.groqApiKey = '';
        var ls2gisKey = readStoredTwoGisKey();
        if (!ls2gisKey) {
          var seed2gis = String(parsed.apiSettings.twogisApiKey || '').trim() || DEFAULT_2GIS_KEY;
          writeStoredTwoGisKey(seed2gis);
          if (parsed.apiSettings.twogisApiKey !== seed2gis) {
            parsed.apiSettings.twogisApiKey = seed2gis;
            migrated = true;
          }
        } else if (parsed.apiSettings.twogisApiKey !== ls2gisKey && !parsed.apiSettings.twogisApiKey) {
          parsed.apiSettings.twogisApiKey = ls2gisKey;
          migrated = true;
        } else if (parsed.apiSettings.twogisApiKey !== ls2gisKey && ls2gisKey) {
          parsed.apiSettings.twogisApiKey = ls2gisKey;
          migrated = true;
        }
        if (
          !parsed.apiSettings.geminiApiKey ||
          parsed.apiSettings.geminiApiKey === OLD_GEMINI_KEY ||
          parsed.apiSettings.geminiKeyMigratedV3 !== true
        ) {
          parsed.apiSettings.geminiApiKey = NEW_GEMINI_KEY;
          parsed.apiSettings.apiKey = NEW_GEMINI_KEY;
          parsed.apiSettings.mode = 'gemini';
          parsed.apiSettings.provider = 'gemini_api';
          parsed.apiSettings.geminiKeyMigratedV3 = true;
          migrated = true;
        }
        /* Strictly default to Gemini API (not Gladia, which can be CORS-blocked in browsers) */
        if (parsed.apiSettings.voiceDefaultMigratedV5 !== true) {
          if (!parsed.apiSettings.mode || parsed.apiSettings.mode === 'gladia') {
            parsed.apiSettings.mode = 'gemini';
            parsed.apiSettings.provider = 'gemini_api';
          }
          parsed.apiSettings.voiceDefaultMigratedV5 = true;
          migrated = true;
        }
      }
      if (migrated) {
        try {
          global.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        } catch (e) {}
      }
      if (!parsed.users) parsed.users = createSeedData().users;
      /* Auto-migrate existing 10-student snapshots to 15-student Kazakhstan leaderboard seed */
      if (parsed.ratingSeedMigratedV4 !== true) {
        var freshSeed = createSeedData();
        var existingStuIds = {};
        parsed.students.forEach(function (s) { existingStuIds[s.id] = s; });
        freshSeed.students.forEach(function (seedStu) {
          if (!existingStuIds[seedStu.id]) {
            parsed.students.push(seedStu);
          } else {
            if (!existingStuIds[seedStu.id].city) existingStuIds[seedStu.id].city = seedStu.city;
            if (typeof existingStuIds[seedStu.id].streakDays !== 'number') existingStuIds[seedStu.id].streakDays = seedStu.streakDays || 3;
          }
        });
        var existingRespIds = {};
        parsed.responses.forEach(function (r) { existingRespIds[r.id] = true; });
        freshSeed.responses.forEach(function (seedResp) {
          if (!existingRespIds[seedResp.id]) {
            parsed.responses.push(seedResp);
          }
        });
        parsed.ratingSeedMigratedV4 = true;
        migrated = true;
      }
      parsed.students.forEach(function (stu) {
        if (typeof stu.xp !== 'number') {
          stu.xp = stu.id === 'stu_mirzhan' ? 125 : 90;
        }
        if (typeof stu.streakDays !== 'number') {
          stu.streakDays = 3;
        }
        if (!stu.city) {
          stu.city = 'Атырау';
        }
      });
      parsed.responses.forEach(function (resp) {
        if (typeof resp.auto_grade !== 'number' || isNaN(resp.auto_grade)) {
          resp.auto_grade = scoreToGrade10(resp.score);
        }
        if (resp.teacher_grade === undefined) {
          resp.teacher_grade = (resp.id === 'resp_04' ? 10 : (resp.id === 'resp_07' ? 8 : null));
        }
      });
      if (Array.isArray(parsed.assignments)) {
        parsed.assignments.forEach(function (asg) {
          if (!asg.destination || !asg.destination.ru) {
            asg.destination = normalizeDestination(asg.id === 'asg_city_places' ? 'park' : 'library');
          } else {
            asg.destination = normalizeDestination(asg.destination);
          }
          if (!asg.completedBy || typeof asg.completedBy !== 'object') {
            asg.completedBy = {};
          }
          if (!asg.status) {
            asg.status = 'pending';
          }
        });
      }
      if (migrated) {
        try {
          global.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        } catch (e) {}
      }
      return parsed;
    } catch (err) {
      return createSeedData();
    }
  }

  var state = loadRawDb();
  lastAppliedUpdatedAt = state.updatedAt || 0;

  function notify(meta) {
    listeners.forEach(function (fn) {
      try {
        fn(state, meta || { isRemote: false, event: state.lastEvent });
      } catch (e) {
        // Keep other listeners intact if one fails
      }
    });
  }

  function commit(eventInfo, options) {
    var opts = options || {};
    var ts = Date.now();
    if (ts <= lastAppliedUpdatedAt) {
      ts = lastAppliedUpdatedAt + 1;
    }
    state.updatedAt = ts;
    state.lastEvent = {
      type: eventInfo && eventInfo.type ? eventInfo.type : 'update',
      actor: eventInfo && eventInfo.actor ? eventInfo.actor : 'Пользователь',
      message: eventInfo && eventInfo.message ? eventInfo.message : 'Данные обновлены',
      timestamp: nowIso()
    };
    lastAppliedUpdatedAt = ts;

    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore quota errors gracefully
    }

    if (channel) {
      try {
        channel.postMessage({
          type: 'DB_UPDATED',
          senderId: TAB_ID,
          updatedAt: ts,
          event: state.lastEvent
        });
      } catch (e) {
        // Channel closed or unavailable
      }
    }

    if (!opts.silentLocalRender) {
      notify({ isRemote: false, event: state.lastEvent });
    }
  }

  function applyRemoteSync(incomingUpdatedAt) {
    var latest = loadRawDb();
    var latestTs = Number(latest && latest.updatedAt ? latest.updatedAt : 0);
    if (latestTs <= lastAppliedUpdatedAt && (!incomingUpdatedAt || incomingUpdatedAt <= lastAppliedUpdatedAt)) {
      return;
    }
    state = latest;
    lastAppliedUpdatedAt = Math.max(latestTs, Number(incomingUpdatedAt || 0));
    notify({ isRemote: true, event: state.lastEvent });
  }

  /* Initialize BroadcastChannel('tilflow_sync') + window storage listener */
  function initSyncTransport() {
    if (typeof global.BroadcastChannel !== 'undefined') {
      try {
        channel = new global.BroadcastChannel(CHANNEL_NAME);
        channel.onmessage = function (ev) {
          var data = ev && ev.data;
          if (!data || data.senderId === TAB_ID) return;
          if (data.type === 'DB_UPDATED') {
            applyRemoteSync(data.updatedAt);
          }
        };
      } catch (e) {
        channel = null;
      }
    }

    global.addEventListener('storage', function (ev) {
      if (ev.key === STORAGE_KEY && ev.newValue) {
        try {
          var next = JSON.parse(ev.newValue);
          var nextTs = Number(next && next.updatedAt ? next.updatedAt : 0);
          if (next && nextTs > lastAppliedUpdatedAt) {
            state = next;
            if (state.apiSettings && typeof state.apiSettings.twogisApiKey === 'string') {
              writeStoredTwoGisKey(state.apiSettings.twogisApiKey);
            }
            lastAppliedUpdatedAt = nextTs;
            notify({ isRemote: true, event: state.lastEvent });
          }
        } catch (e) {
          // Ignore malformed payload
        }
      } else if (ev.key === TWOGIS_STORAGE_KEY) {
        var next2gis = String(ev.newValue || '').trim() || DEFAULT_2GIS_KEY;
        if (state && state.apiSettings && state.apiSettings.twogisApiKey !== next2gis) {
          state.apiSettings.twogisApiKey = next2gis;
          notify({ isRemote: true, event: state.lastEvent });
        }
      }
    });

    /* Defensive check when tab regains visibility/focus */
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        applyRemoteSync();
      }
    });
    global.addEventListener('focus', function () {
      applyRemoteSync();
    });
  }

  initSyncTransport();

  /* Per-tab session storage so Student and Teacher can stay open side-by-side */
  function getSession() {
    try {
      var raw = global.sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setSession(sessionObj) {
    try {
      global.sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
    } catch (e) {
      // Ignore storage access restriction
    }
  }

  function clearSession() {
    try {
      global.sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {
      // Ignore
    }
  }

  /* Query Helpers */
  function getState() {
    return state;
  }

  function getStudentById(studentId) {
    return state.students.find(function (s) { return s.id === studentId; }) || state.students[0];
  }

  function getAssignmentById(assignmentId) {
    return state.assignments.find(function (a) { return a.id === assignmentId; }) || null;
  }

  function getResponsesForStudent(studentId) {
    return state.responses
      .filter(function (r) { return r.studentId === studentId; })
      .sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
  }

  function getAllResponsesSorted() {
    return state.responses
      .slice()
      .sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
  }

  function getStudentStats(studentId) {
    var list = getResponsesForStudent(studentId);
    var completedIds = {};
    var sumScore = 0;
    var sumGrade10 = 0;
    var errCounts = { case: 0, russism: 0, sov: 0, total: 0 };

    list.forEach(function (r) {
      if (r.assignmentId && getAssignmentById(r.assignmentId)) {
        completedIds[r.assignmentId] = true;
      }
      sumScore += Number(r.score || 0);
      sumGrade10 += Number(getEffectiveGrade(r) || 0);
      (r.errors || []).forEach(function (err) {
        if (errCounts[err.type] !== undefined) {
          errCounts[err.type] += 1;
          errCounts.total += 1;
        }
      });
    });

    var avgScore = list.length ? Math.round(sumScore / list.length) : 0;
    var avgGrade10 = list.length ? Math.round((sumGrade10 / list.length) * 10) / 10 : 0;
    var latest = list[0] || null;
    var latestGrade10 = latest ? getEffectiveGrade(latest) : null;
    var latestIsTeacherGrade = Boolean(latest && latest.teacher_grade !== null && latest.teacher_grade !== undefined);

    var topErrorType = 'exemplar';
    var maxErr = 0;
    ['case', 'russism', 'sov'].forEach(function (k) {
      if (errCounts[k] > maxErr) {
        maxErr = errCounts[k];
        topErrorType = k;
      }
    });

    return {
      responseCount: list.length,
      completedAssignmentCount: Object.keys(completedIds).length,
      completedAssignmentIds: completedIds,
      avgScore: avgScore,
      avgGrade10: avgGrade10,
      latestGrade10: latestGrade10,
      latestIsTeacherGrade: latestIsTeacherGrade,
      errCounts: errCounts,
      topErrorType: list.length === 0 ? 'none' : topErrorType
    };
  }

  function getStudentSkillProgress(studentId) {
    var responses = getResponsesForStudent(studentId);
    var chat = getStudentChat(studentId);
    var studentTurns = chat.filter(function (m) { return m.sender === 'student'; });
    var vocab = getStudentVocab(studentId);
    var learnedCount = vocab.filter(function (v) { return v.learned; }).length;

    return SKILLS_7.map(function (sk) {
      var list = responses.filter(function (r) {
        return normalizeSkillKey(r) === sk.id;
      });
      var sumScore = 0;
      var sumGrade10 = 0;
      list.forEach(function (r) {
        sumScore += Number(r.score || 0);
        sumGrade10 += Number(getEffectiveGrade(r) || 0);
      });

      var count = list.length;
      var avgScore = count ? Math.round(sumScore / count) : 0;
      var avgGrade10 = count ? Math.round((sumGrade10 / count) * 10) / 10 : 0;

      if (sk.id === 'communication' && count === 0 && studentTurns.length > 0) {
        count = studentTurns.length;
        avgScore = Math.min(100, 55 + studentTurns.length * 15);
        avgGrade10 = scoreToGrade10(avgScore);
      } else if (sk.id === 'vocabulary' && count === 0 && learnedCount > 0) {
        avgScore = Math.min(85, Math.round((learnedCount / Math.max(1, vocab.length)) * 100));
        avgGrade10 = scoreToGrade10(avgScore);
      }

      return {
        id: sk.id,
        kk: sk.kk,
        ru: sk.ru,
        badgeClass: sk.badgeClass,
        count: count,
        avgScore: avgScore,
        avgGrade10: avgGrade10,
        practiced: count > 0 || avgScore > 0
      };
    });
  }

  /* ===================================================================== */
  /* LEADERBOARD / RATING ENGINE (KZ, CITY, SCHOOL + SCHOOLS AGGREGATION)  */
  /* Formula: xp + (avg_grade_10 * 20) + (streak * 10)                     */
  /* ===================================================================== */
  function calcRatingPoints(xp, avgGrade10, streakDays) {
    return Math.round(
      Number(xp || 0) +
      (Number(avgGrade10 || 0) * 20) +
      (Number(streakDays || 0) * 10)
    );
  }

  function normKey(str) {
    return String(str || '').trim().toLowerCase();
  }

  function buildAllStudentRatings() {
    var rows = state.students.map(function (stu) {
      var stats = getStudentStats(stu.id);
      var xp = typeof stu.xp === 'number' ? stu.xp : 90;
      var streak = typeof stu.streakDays === 'number' ? stu.streakDays : 1;
      var avg10 = stats.responseCount ? stats.avgGrade10 : 0;
      var pts = calcRatingPoints(xp, avg10, streak);
      return {
        student: stu,
        studentId: stu.id,
        name: stu.name,
        grade: stu.grade,
        school: stu.school,
        city: stu.city || 'Атырау',
        xp: xp,
        streakDays: streak,
        avgGrade10: avg10,
        responseCount: stats.responseCount,
        rating_points: pts
      };
    });

    rows.sort(function (a, b) {
      if (b.rating_points !== a.rating_points) return b.rating_points - a.rating_points;
      if (b.avgGrade10 !== a.avgGrade10) return b.avgGrade10 - a.avgGrade10;
      if (b.xp !== a.xp) return b.xp - a.xp;
      return a.name.localeCompare(b.name);
    });

    rows.forEach(function (row, idx) {
      row.kzRank = idx + 1;
    });
    return rows;
  }

  function getStudentLeaderboard(options) {
    var opts = options || {};
    var scope = opts.scope || 'kz'; // 'kz' | 'city' | 'school'
    var allRows = buildAllStudentRatings();
    var filtered = allRows;

    if (scope === 'city' && opts.city) {
      var targetCity = normKey(opts.city);
      filtered = allRows.filter(function (r) { return normKey(r.city) === targetCity; });
    } else if (scope === 'school' && opts.school) {
      var targetSchool = normKey(opts.school);
      var targetCityOpt = opts.city ? normKey(opts.city) : '';
      filtered = allRows.filter(function (r) {
        var schMatch = normKey(r.school) === targetSchool;
        if (!schMatch) return false;
        if (targetCityOpt) return normKey(r.city) === targetCityOpt;
        return true;
      });
    }

    return filtered.map(function (row, idx) {
      return Object.assign({}, row, { rank: idx + 1 });
    });
  }

  function getSchoolLeaderboard(options) {
    var opts = options || {};
    var scope = opts.scope || 'kz';
    var allRows = buildAllStudentRatings();

    if (scope === 'city' && opts.city) {
      var targetCity = normKey(opts.city);
      allRows = allRows.filter(function (r) { return normKey(r.city) === targetCity; });
    } else if (scope === 'school' && opts.school) {
      var targetSchool = normKey(opts.school);
      allRows = allRows.filter(function (r) { return normKey(r.school) === targetSchool; });
    }

    var map = {};
    allRows.forEach(function (r) {
      var key = normKey(r.school) + '||' + normKey(r.city);
      if (!map[key]) {
        map[key] = {
          school: r.school,
          city: r.city,
          studentCount: 0,
          gradedCount: 0,
          gradeSum: 0,
          totalXp: 0,
          totalRatingPoints: 0
        };
      }
      var bucket = map[key];
      bucket.studentCount += 1;
      bucket.totalXp += r.xp;
      bucket.totalRatingPoints += r.rating_points;
      if (r.responseCount > 0) {
        bucket.gradedCount += 1;
        bucket.gradeSum += r.avgGrade10;
      }
    });

    var list = Object.keys(map).map(function (k) {
      var b = map[k];
      return {
        school: b.school,
        city: b.city,
        studentCount: b.studentCount,
        avgGrade10: b.gradedCount ? Math.round((b.gradeSum / b.gradedCount) * 10) / 10 : 0,
        totalXp: b.totalXp,
        totalRatingPoints: b.totalRatingPoints
      };
    });

    list.sort(function (a, b) {
      if (b.totalRatingPoints !== a.totalRatingPoints) return b.totalRatingPoints - a.totalRatingPoints;
      if (b.avgGrade10 !== a.avgGrade10) return b.avgGrade10 - a.avgGrade10;
      if (b.totalXp !== a.totalXp) return b.totalXp - a.totalXp;
      return a.school.localeCompare(b.school);
    });

    return list.map(function (item, idx) {
      return Object.assign({}, item, { rank: idx + 1 });
    });
  }

  function getStudentRanks(studentId) {
    var allRows = buildAllStudentRatings();
    var me = allRows.find(function (r) { return r.studentId === studentId; });
    if (!me) {
      return {
        kzRank: 0,
        kzTotal: allRows.length,
        cityRank: 0,
        cityTotal: 0,
        schoolRank: 0,
        schoolTotal: 0,
        city: 'Атырау',
        school: '',
        rating_points: 0,
        avgGrade10: 0,
        xp: 0,
        streakDays: 0
      };
    }

    var cityRows = allRows.filter(function (r) { return normKey(r.city) === normKey(me.city); });
    var schoolRows = allRows.filter(function (r) {
      return normKey(r.school) === normKey(me.school);
    });

    var cityRank = cityRows.findIndex(function (r) { return r.studentId === studentId; }) + 1;
    var schoolRank = schoolRows.findIndex(function (r) { return r.studentId === studentId; }) + 1;

    return {
      kzRank: me.kzRank,
      kzTotal: allRows.length,
      cityRank: cityRank,
      cityTotal: cityRows.length,
      schoolRank: schoolRank,
      schoolTotal: schoolRows.length,
      city: me.city,
      school: me.school,
      rating_points: me.rating_points,
      avgGrade10: me.avgGrade10,
      xp: me.xp,
      streakDays: me.streakDays
    };
  }

  function getStudentVocab(studentId) {
    if (!state.vocabByStudent[studentId]) {
      return state.vocabByStudent.stu_mirzhan ? state.vocabByStudent.stu_mirzhan.map(function (v) {
        return Object.assign({}, v, { learned: false });
      }) : [];
    }
    return state.vocabByStudent[studentId];
  }

  function getStudentChat(studentId, scenario) {
    var list = state.chatByStudent[studentId];
    if (!list) {
      list = [
        {
          id: 'msg_welcome_' + studentId,
          scenario: 'route',
          sender: 'bot',
          text: 'Сәлем! Бүгін «Мектептен кітапханаға дейінгі бағыт» тақырыбын жаттықтырамыз. Сен мектептен шыққан соң қай көшемен жүресің?',
          translation: 'Привет! Сегодня тренируем тему «Маршрут от школы до библиотеки». По какой улице ты идёшь после выхода из школы?',
          note: 'Подсказка: используй глагол в конце предложения (SOV).',
          createdAt: nowIso()
        }
      ];
    }
    if (!scenario) return list;
    return list.filter(function (m) {
      return (m.scenario || 'route') === scenario;
    });
  }

  function pushActivityEvent(ev) {
    if (!Array.isArray(state.events)) state.events = [];
    state.events.unshift({
      id: 'ev_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      type: ev.type || 'update',
      actor: ev.actor || 'Пользователь',
      studentId: ev.studentId || null,
      title: ev.title || 'Обновление данных',
      detail: ev.detail || '',
      timestamp: nowIso(),
      isFresh: true
    });
    if (state.events.length > 30) {
      state.events = state.events.slice(0, 30);
    }
  }

  function awardStudentXp(studentId, xpAmount, titleText, detailText) {
    var student = getStudentById(studentId);
    if (!student) return null;
    var delta = Math.max(0, Math.round(Number(xpAmount || 0)));
    student.xp = Number(student.xp || 0) + delta;
    pushActivityEvent({
      type: 'xp_awarded',
      actor: student.name,
      studentId: student.id,
      title: titleText || (student.name + ' получил(а) +' + delta + ' XP'),
      detail: detailText || (student.grade + ' · ' + student.school + ', ' + student.city)
    });
    commit({
      type: 'xp_awarded',
      actor: student.name,
      message: student.name + ' +' + delta + ' XP'
    });
    return student;
  }

  /* Mutations */
  function addResponse(payload) {
    var student = getStudentById(payload.studentId);
    var responseType = payload.responseType || 'route';
    var respSkill = normalizeSkillKey(payload.skill || responseType);
    var explicitAsgId = payload.assignmentId || '';
    var asg = explicitAsgId ? getAssignmentById(explicitAsgId) : null;
    if (!asg && !explicitAsgId) {
      asg = state.assignments.find(function (a) {
        var forMe = !a.targetStudentId || a.targetStudentId === payload.studentId;
        var notDone = !(a.completedBy && a.completedBy[payload.studentId]);
        var aSkill = normalizeSkillKey(a);
        return (a.type === responseType || aSkill === respSkill) && forMe && notDone;
      }) || null;
      if (responseType === 'route' && !asg) {
        asg = getAssignmentById('asg_route_library');
      }
    }
    var resolvedAsgId = asg ? asg.id : (explicitAsgId || ('practice_' + respSkill));
    var xpDelta = typeof payload.xpAward === 'number' ? payload.xpAward : 25;
    var scoreVal = typeof payload.score === 'number' ? payload.score : 80;
    var autoGradeVal = typeof payload.auto_grade === 'number' && !isNaN(payload.auto_grade)
      ? Math.max(1, Math.min(10, Math.round(payload.auto_grade)))
      : scoreToGrade10(scoreVal);
    var resp = {
      id: 'resp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      studentId: payload.studentId,
      assignmentId: resolvedAsgId,
      responseType: responseType,
      skill: respSkill,
      customTitle: String(payload.customTitle || '').trim(),
      text: String(payload.text || '').trim(),
      score: scoreVal,
      auto_grade: autoGradeVal,
      teacher_grade: null,
      speechMode: payload.speechMode || '',
      cleanKazakh: payload.cleanKazakh || '',
      errors: Array.isArray(payload.errors) ? payload.errors : [],
      teacherComment: '',
      createdAt: nowIso()
    };
    state.responses.unshift(resp);
    if (student && xpDelta > 0) {
      student.xp = Number(student.xp || 0) + xpDelta;
    }
    if (asg) {
      if (!asg.completedBy || typeof asg.completedBy !== 'object') asg.completedBy = {};
      asg.completedBy[payload.studentId] = resp.id;
      asg.status = 'completed';
    }
    var labelTitle = asg ? (' («' + asg.title + '»)') : (resp.customTitle ? (' (' + resp.customTitle + ')') : '');
    pushActivityEvent({
      type: 'response_added',
      actor: student ? student.name : 'Ученик',
      studentId: student ? student.id : null,
      title: (student ? student.name : 'Ученик') + ' отправил(а) ответ' + labelTitle,
      detail: (student ? student.grade + ' · ' + student.school + ', ' + student.city : '') + ' · ' + resp.auto_grade + '/10 (' + resp.score + '%)' + (resp.speechMode ? ' · ' + resp.speechMode : '')
    });
    commit({
      type: 'response_added',
      actor: student ? student.name : 'Ученик',
      message: (student ? student.name : 'Ученик') + ' отправил(а) ответ (+' + xpDelta + ' XP)'
    });
    return resp;
  }

  function updateStudentProfile(studentId, updates) {
    var student = state.students.find(function (s) { return s.id === studentId; });
    if (!student) return null;
    var prevSchool = student.school;
    if (updates.name && String(updates.name).trim()) student.name = String(updates.name).trim();
    if (updates.grade && String(updates.grade).trim()) student.grade = String(updates.grade).trim();
    if (updates.school && String(updates.school).trim()) student.school = String(updates.school).trim();
    if (updates.city && String(updates.city).trim()) student.city = String(updates.city).trim();

    var userRec = state.users.find(function (u) { return u.id === studentId; });
    if (userRec) {
      userRec.name = student.name;
      userRec.grade = student.grade;
      userRec.school = student.school;
      userRec.city = student.city;
    }

    var currentSess = getSession();
    if (currentSess && currentSess.userId === studentId) {
      currentSess.name = student.name;
      currentSess.grade = student.grade;
      currentSess.school = student.school;
      currentSess.city = student.city;
      setSession(currentSess);
    }

    pushActivityEvent({
      type: 'profile_updated',
      actor: student.name,
      studentId: student.id,
      title: student.name + (prevSchool !== student.school ? ' сменил(а) школу в профиле' : ' обновил(а) профиль'),
      detail: student.grade + ' · ' + student.school + ', ' + student.city
    });

    commit({
      type: 'profile_updated',
      actor: student.name,
      message: 'Профиль ученика обновлён: ' + student.name + ' (' + student.grade + ', ' + student.school + ')'
    });
    return student;
  }

  function updateResponseFeedback(responseId, teacherComment, teacherGrade10) {
    var target = state.responses.find(function (r) { return r.id === responseId; });
    if (!target) return null;
    target.teacherComment = String(teacherComment || '').trim();
    if (typeof teacherGrade10 === 'number' && !isNaN(teacherGrade10)) {
      target.teacher_grade = Math.max(1, Math.min(10, Math.round(teacherGrade10)));
    }
    var effective = getEffectiveGrade(target);
    var student = getStudentById(target.studentId);
    pushActivityEvent({
      type: 'feedback_updated',
      actor: state.teacher.name,
      studentId: student ? student.id : null,
      title: 'Учитель поставил(а) оценку ' + effective + '/10: ' + (student ? student.name : 'ученик'),
      detail: 'Оценка учителя: ' + effective + '/10' + (target.teacherComment ? ' · «' + target.teacherComment.slice(0, 60) + '»' : '')
    });
    commit({
      type: 'feedback_updated',
      actor: state.teacher.name,
      message: 'Учитель поставил(а) ' + effective + '/10 ученику ' + (student ? student.name : '')
    });
    return target;
  }

  function addAssignment(payload) {
    var dest = normalizeDestination(payload.destination);
    var asgType = payload.type || 'route';
    var asgSkill = normalizeSkillKey(payload.skill || asgType);
    var asg = {
      id: 'asg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      title: String(payload.title || '').trim(),
      titleKz: String(payload.titleKz || '').trim(),
      type: asgType,
      skill: asgSkill,
      focus: String(payload.focus || 'Падежи и порядок слов SOV').trim(),
      targetType: payload.targetStudentId ? 'student' : 'class',
      targetStudentId: payload.targetStudentId || null,
      targetLabel: String(payload.targetLabel || 'Весь класс 7 «Б»').trim(),
      curriculumRef: String(payload.curriculumRef || 'Приказ №399 · Приложение 47').trim(),
      description: String(payload.description || '').trim(),
      keywords: Array.isArray(payload.keywords) ? payload.keywords : [],
      destination: dest,
      status: 'pending',
      completedBy: {},
      dueDate: String(payload.dueDate || 'Сегодня, 18:00').trim(),
      createdAt: nowIso(),
      createdBy: state.teacher.name
    };
    state.assignments.unshift(asg);
    var skillMeta = getSkillMeta(asgSkill);
    var eventDetailSuffix = asgSkill === 'speaking' && asgType !== 'pronunciation'
      ? ' · Цель: ' + dest.ru + ' (' + dest.kk + ')'
      : (' · ' + skillMeta.kk + ' (' + skillMeta.ru + ')');
    pushActivityEvent({
      type: 'assignment_added',
      actor: state.teacher.name,
      studentId: asg.targetStudentId,
      title: 'Выдано новое задание: «' + asg.title + '»',
      detail: asg.targetLabel + eventDetailSuffix
    });
    commit({
      type: 'assignment_added',
      actor: state.teacher.name,
      message: 'Новое задание от учителя: «' + asg.title + '» (' + asg.targetLabel + ')'
    });
    return asg;
  }

  function deleteAssignment(assignmentId) {
    var before = state.assignments.length;
    state.assignments = state.assignments.filter(function (a) { return a.id !== assignmentId; });
    if (state.assignments.length !== before) {
      commit({
        type: 'assignment_deleted',
        actor: state.teacher.name,
        message: 'Задание удалено из списка'
      });
    }
  }

  function addStudent(payload) {
    var student = {
      id: 'stu_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      name: String(payload.name || '').trim(),
      grade: String(payload.grade || '7 «Б»').trim(),
      school: String(payload.school || 'Школа-гимназия №17').trim(),
      city: String(payload.city || 'Атырау').trim(),
      focusArea: payload.focusArea || 'case',
      focusLabel: payload.focusLabel || 'Новый ученик',
      streakDays: 1,
      xp: 50
    };
    state.students.push(student);
    commit({
      type: 'student_added',
      actor: state.teacher.name,
      message: 'В журнал добавлен ученик: ' + student.name
    });
    return student;
  }

  function registerUser(payload) {
    var role = payload.role === 'teacher' ? 'teacher' : 'student';
    var login = String(payload.login || '').trim();
    var password = String(payload.password || '');
    var fullName = String(payload.name || '').trim();
    var schoolRaw = String(payload.school || '').trim();
    var parts = schoolRaw.split(',');
    var school = (parts[0] || 'Школа-гимназия №17').trim();
    var city = (parts[1] || 'Атырау').trim();
    var grade = String(payload.grade || '7 «Б»').trim();

    /* Special rule: admin/admin bypasses registration errors and logs directly into selected demo role */
    if (login.toLowerCase() === 'admin' && password === 'admin') {
      if (role === 'student') {
        var mirzhan = getStudentById('stu_mirzhan');
        return {
          ok: true,
          session: {
            role: 'student',
            userId: mirzhan.id,
            name: mirzhan.name,
            grade: mirzhan.grade,
            school: mirzhan.school,
            city: mirzhan.city,
            login: 'admin'
          }
        };
      }
      return {
        ok: true,
        session: {
          role: 'teacher',
          userId: state.teacher.id,
          name: state.teacher.name,
          subject: state.teacher.subject,
          school: state.teacher.school,
          city: state.teacher.city,
          login: 'admin'
        }
      };
    }

    if (!login || !password) {
      return { ok: false, error: 'Укажите логин и пароль.' };
    }

    var exists = state.users.some(function (u) {
      return u.login.toLowerCase() === login.toLowerCase() && u.role === role;
    });
    if (exists) {
      return { ok: false, error: 'Пользователь с таким логином уже зарегистрирован для выбранной роли.' };
    }

    var id = (role === 'student' ? 'stu_' : 'tch_') + Date.now() + '_' + Math.random().toString(36).slice(2, 5);
    var userName = fullName || (role === 'student' ? 'Ученик 7 класса' : 'Учитель казахского языка');

    var userRecord = {
      id: id,
      role: role,
      login: login,
      password: password,
      name: userName,
      grade: grade,
      subject: role === 'teacher' ? 'Казахский язык · 7 классы' : '',
      school: school,
      city: city
    };
    state.users.push(userRecord);

    if (role === 'student') {
      state.students.push({
        id: id,
        name: userName,
        grade: grade,
        school: school,
        city: city,
        focusArea: 'case',
        focusLabel: 'Новый ученик',
        streakDays: 1,
        xp: 50
      });
    }

    commit({
      type: 'user_registered',
      actor: userName,
      message: 'Зарегистрирован новый пользователь: ' + userName
    });

    return {
      ok: true,
      session: {
        role: role,
        userId: id,
        name: userName,
        grade: grade,
        subject: userRecord.subject,
        school: school,
        city: city,
        login: login
      }
    };
  }

  function authenticate(role, login, password) {
    var cleanRole = role === 'teacher' ? 'teacher' : 'student';
    var cleanLogin = String(login || '').trim();
    var cleanPass = String(password || '');

    if (!cleanLogin || !cleanPass) {
      return { ok: false, error: 'Введите логин и пароль или нажмите «Заполнить демо (admin / admin)».' };
    }

    /* Demo admin/admin works strictly for BOTH Student (Mirzhan) and Teacher (Aigul Maratovna) */
    if (cleanLogin.toLowerCase() === 'admin' && cleanPass === 'admin') {
      if (cleanRole === 'student') {
        var mirzhan = getStudentById('stu_mirzhan');
        return {
          ok: true,
          session: {
            role: 'student',
            userId: mirzhan.id,
            name: mirzhan.name,
            grade: mirzhan.grade,
            school: mirzhan.school,
            city: mirzhan.city,
            login: 'admin'
          }
        };
      }
      return {
        ok: true,
        session: {
          role: 'teacher',
          userId: state.teacher.id,
          name: state.teacher.name,
          subject: state.teacher.subject,
          school: state.teacher.school,
          city: state.teacher.city,
          login: 'admin'
        }
      };
    }

    var found = state.users.find(function (u) {
      return u.role === cleanRole && u.login.toLowerCase() === cleanLogin.toLowerCase() && u.password === cleanPass;
    });

    if (!found) {
      return {
        ok: false,
        error: 'Неверный логин или пароль для роли «' + (cleanRole === 'student' ? 'Ученик' : 'Учитель') + '». Используйте admin / admin.'
      };
    }

    return {
      ok: true,
      session: {
        role: found.role,
        userId: found.id,
        name: found.name,
        grade: found.grade || '',
        subject: found.subject || 'Казахский язык · 7 классы',
        school: found.school,
        city: found.city,
        login: found.login
      }
    };
  }

  function addChatMessages(studentId, studentMsg, botMsg) {
    if (!state.chatByStudent[studentId]) {
      state.chatByStudent[studentId] = getStudentChat(studentId).slice();
    }
    if (studentMsg) state.chatByStudent[studentId].push(studentMsg);
    if (botMsg) state.chatByStudent[studentId].push(botMsg);
    commit({
      type: 'chat_updated',
      actor: getStudentById(studentId).name,
      message: 'Обновлён диалог речевого тренажёра'
    });
  }

  function toggleVocabLearned(studentId, vocabId) {
    if (!state.vocabByStudent[studentId]) {
      state.vocabByStudent[studentId] = getStudentVocab(studentId).slice();
    }
    var item = state.vocabByStudent[studentId].find(function (v) { return v.id === vocabId; });
    if (item) {
      item.learned = !item.learned;
      commit({
        type: 'vocab_updated',
        actor: getStudentById(studentId).name,
        message: 'Обновлён статус слова «' + item.kz + '»'
      });
    }
  }

  function addVocabItem(studentId, payload) {
    if (!state.vocabByStudent[studentId]) {
      state.vocabByStudent[studentId] = getStudentVocab(studentId).slice();
    }
    var item = {
      id: 'voc_' + Date.now(),
      kz: String(payload.kz || '').trim(),
      ru: String(payload.ru || '').trim(),
      grammar: String(payload.grammar || 'Словарь маршрута').trim(),
      example: String(payload.example || '').trim(),
      learned: false
    };
    state.vocabByStudent[studentId].unshift(item);
    commit({
      type: 'vocab_added',
      actor: getStudentById(studentId).name,
      message: 'Добавлено слово «' + item.kz + '»'
    });
    return item;
  }

  function getTwoGisKey() {
    var fromState = state && state.apiSettings ? String(state.apiSettings.twogisApiKey || '').trim() : '';
    if (fromState) return fromState;
    var fromLs = readStoredTwoGisKey();
    if (fromLs) return fromLs;
    return DEFAULT_2GIS_KEY;
  }

  function saveApiSettings(settings, options) {
    state.apiSettings = Object.assign({}, state.apiSettings, settings);
    if (settings && settings.twogisApiKey !== undefined) {
      writeStoredTwoGisKey(String(settings.twogisApiKey || '').trim());
    }
    commit({
      type: 'settings_updated',
      actor: state.teacher.name,
      message: 'Сохранены параметры API анализатора и карт'
    }, options);
  }

  function resetDemoData() {
    writeStoredTwoGisKey(DEFAULT_2GIS_KEY);
    state = createSeedData();
    commit({
      type: 'demo_reset',
      actor: 'Система',
      message: 'Демо-база сброшена к исходным 15 ученикам и 15 ответам'
    });
  }

  function subscribe(listener) {
    if (typeof listener === 'function') {
      listeners.push(listener);
    }
    return function unsubscribe() {
      listeners = listeners.filter(function (fn) { return fn !== listener; });
    };
  }

  function getSyncDiagnostics() {
    var bytes = 0;
    try {
      bytes = (global.localStorage.getItem(STORAGE_KEY) || '').length * 2;
    } catch (e) {
      bytes = 0;
    }
    return {
      channelName: CHANNEL_NAME,
      broadcastSupported: typeof global.BroadcastChannel !== 'undefined',
      storageKey: STORAGE_KEY,
      approxKb: (bytes / 1024).toFixed(1),
      tabId: TAB_ID,
      updatedAt: state.updatedAt
    };
  }

  global.TilFlowStore = {
    CHANNEL_NAME: CHANNEL_NAME,
    STORAGE_KEY: STORAGE_KEY,
    TWOGIS_STORAGE_KEY: TWOGIS_STORAGE_KEY,
    DEFAULT_2GIS_KEY: DEFAULT_2GIS_KEY,
    SKILLS_7: SKILLS_7,
    normalizeSkillKey: normalizeSkillKey,
    getSkillMeta: getSkillMeta,
    getTwoGisKey: getTwoGisKey,
    DESTINATION_PRESETS: DESTINATION_PRESETS,
    DEFAULT_DESTINATION: DEFAULT_DESTINATION,
    autoTranslateDestination: autoTranslateDestination,
    normalizeDestination: normalizeDestination,
    getState: getState,
    getSession: getSession,
    setSession: setSession,
    clearSession: clearSession,
    authenticate: authenticate,
    registerUser: registerUser,
    getStudentById: getStudentById,
    getAssignmentById: getAssignmentById,
    getResponsesForStudent: getResponsesForStudent,
    getAllResponsesSorted: getAllResponsesSorted,
    getStudentStats: getStudentStats,
    getStudentSkillProgress: getStudentSkillProgress,
    getStudentVocab: getStudentVocab,
    getStudentChat: getStudentChat,
    scoreToGrade10: scoreToGrade10,
    getEffectiveGrade: getEffectiveGrade,
    calcRatingPoints: calcRatingPoints,
    getStudentLeaderboard: getStudentLeaderboard,
    getSchoolLeaderboard: getSchoolLeaderboard,
    getStudentRanks: getStudentRanks,
    awardStudentXp: awardStudentXp,
    addResponse: addResponse,
    updateResponseFeedback: updateResponseFeedback,
    addAssignment: addAssignment,
    deleteAssignment: deleteAssignment,
    addStudent: addStudent,
    updateStudentProfile: updateStudentProfile,
    addChatMessages: addChatMessages,
    toggleVocabLearned: toggleVocabLearned,
    addVocabItem: addVocabItem,
    saveApiSettings: saveApiSettings,
    resetDemoData: resetDemoData,
    subscribe: subscribe,
    getSyncDiagnostics: getSyncDiagnostics
  };
})(window);
