/* TilFlow — Complete 4-Tab Student Cabinet (#screenStudent only, ZERO <audio> tags) */
(function (global) {
  'use strict';

  var KZ_CHARS = ['ә', 'ғ', 'қ', 'ң', 'ө', 'ұ', 'ү', 'һ', 'і'];

  var BOT_SCENARIOS = {
    route: {
      id: 'route',
      title: 'Дорога до библиотеки',
      titleKz: 'Мектептен кітапханаға дейін',
      welcomeKz: 'Сәлем! Бүгін «Мектептен кітапханаға дейінгі бағыт» тақырыбын жаттықтырамыз. Сен мектептен шыққан соң қай көшемен жүресің?',
      welcomeRu: 'Привет! Сегодня тренируем тему «Маршрут от школы до библиотеки». По какой улице ты идёшь после выхода из школы?',
      quickReplies: [
        'Мен мектептен шығып, Сәтбаев көшесімен түзу жүремін.',
        'Бағдаршамнан кейін оңға бұрылып, кітапханаға барамын.',
        'Короче, светофордан кейін направо бұрыламын.'
      ],
      turns: [
        {
          kz: 'Жақсы! Ал бағдаршамнан кейін қай жаққа бұрыласың және қандай ғимараттың жанынан өтесің?',
          ru: 'Хорошо! А куда ты поворачиваешь после светофора и мимо какого здания проходишь?'
        },
        {
          kz: 'Түсінікті! Облыстық кітапхана қай жақта орналасқан және жолға неше минут кетеді?',
          ru: 'Понятно! С какой стороны находится областная библиотека и сколько минут занимает дорога?'
        },
        {
          kz: 'Жарайсың! Бағытты толық сипаттадың. Енді бұл маршрутыңды мұғалімге жіберуге болады.',
          ru: 'Молодец! Ты полностью описал маршрут. Теперь его можно отправить учителю.'
        }
      ]
    },
    library: {
      id: 'library',
      title: 'В библиотеке',
      titleKz: 'Кітапханада',
      welcomeKz: 'Қош келдің! Сен облыстық кітапханаға келдің. Саған қандай кітап немесе оқулық керек?',
      welcomeRu: 'Добро пожаловать! Ты пришёл в областную библиотеку. Какая книга или учебник тебе нужны?',
      quickReplies: [
        'Сәлем! Маған қазақ әдебиетінен қызықты кітап керек.',
        'Оқу залы қай қабатта орналасқан?',
        'Можно взять книгу на одну неделю?'
      ],
      turns: [
        {
          kz: 'Әрине, оқу залы екінші қабатта орналасқан. Сен кітапты үйге аласың ба, әлде оқу залында оқисың ба?',
          ru: 'Конечно, читальный зал находится на втором этаже. Ты возьмёшь книгу домой или будешь читать в читальном зале?'
        },
        {
          kz: 'Өте жақсы! Кітапты бір аптаға алуға болады. Тағы қандай пәннен оқулық іздеп жүрсің?',
          ru: 'Очень хорошо! Книгу можно взять на одну неделю. По какому ещё предмету ты ищешь учебник?'
        },
        {
          kz: 'Жарайсың! Кітапханада сыпайы сөйлеуді жақсы меңгердің. Кітап оқу сәтті болсын!',
          ru: 'Молодец! Ты хорошо освоил вежливое общение в библиотеке. Приятного чтения!'
        }
      ]
    },
    weather: {
      id: 'weather',
      title: 'Погода и транспорт',
      titleKz: 'Ауа райы және көлік',
      welcomeKz: 'Бүгін қалада ауа райы қандай? Кітапханаға жаяу барасың ба, әлде автобуспен барасың ба?',
      welcomeRu: 'Какая сегодня погода в городе? Ты пойдёшь в библиотеку пешком или поедешь на автобусе?',
      quickReplies: [
        'Бүгін ауа райы салқын, бірақ көктайғақ жоқ. Мен жаяу барамын.',
        'Бүгін гололёд бар, потом автобуспен барамын.',
        'Кешке жолда кептеліс көп, сондықтан жаяу бару ыңғайлы.'
      ],
      turns: [
        {
          kz: 'Егер далада көктайғақ немесе қатты жел болса, абайлап жүру керек. Сен аялдамада автобусты көп күтесің бе?',
          ru: 'Если на улице гололёд или сильный ветер, нужно идти осторожно. Ты долго ждёшь автобус на остановке?'
        },
        {
          kz: 'Кептеліс кезінде жаяу жүру кейде тезірек болады. Саған қай көлік түрі ең ыңғайлы?',
          ru: 'Во время пробок идти пешком иногда быстрее. Какой вид транспорта для тебя самый удобный?'
        },
        {
          kz: 'Тамаша жауап! Ауа райы мен көлік туралы сөздерді дұрыс қолдандың.',
          ru: 'Отличный ответ! Ты правильно использовал слова о погоде и транспорте.'
        }
      ]
    },
    free: {
      id: 'free',
      title: 'Свободная тема',
      titleKz: 'Еркін тақырып',
      welcomeKz: 'Сәлем! Бүгін еркін тақырыпта сөйлесейік. Өз мектебің, сыныбың немесе қалаң туралы 1–2 сөйлем айтып берші.',
      welcomeRu: 'Привет! Давай сегодня поговорим на свободную тему. Расскажи 1–2 предложения о своей школе, классе или городе.',
      quickReplies: [
        'Мен Атыраудағы №17 мектеп-гимназияның жетінші сыныбында оқимын.',
        'Сабақтан кейін достарыммен саябақта серуендеймін.',
        'Біздің ауданда мектеп, саябақ және кітапхана бар.'
      ],
      turns: [
        {
          kz: 'Қызықты екен! Ал сабақтан кейін бос уақытыңда не істегенді ұнатасың?',
          ru: 'Очень интересно! А чем ты любишь заниматься в свободное время после уроков?'
        },
        {
          kz: 'Жақсы! Сенің қалаңда ең сүйікті орның қайсы?',
          ru: 'Хорошо! Какое твоё самое любимое место в твоём городе?'
        },
        {
          kz: 'Керемет! Қазақша еркін сөйлеуге жақсы қадам жасадың.',
          ru: 'Здорово! Ты сделал хороший шаг к свободному общению на казахском языке.'
        }
      ]
    }
  };

  var currentSession = null;
  var activeTab = 'route';
  var selectedAssignmentId = 'asg_route_library';
  var activeDestination = null;
  var isCustomAssignmentMode = false;

  /* Tab 1 state */
  var routeDraft = '';
  var routeMessageMeta = null; // { timestamp, provider, sourceLabel }
  var showManualEditor = false;
  var routeAutoStop = false; // OFF by default!
  var routeVoiceStatus = '';
  var routeVoiceError = '';
  var routeTimerInterval = null;
  var coachSeq = 0;
  var coachDebounceTimer = null;
  var coachResult = null; // { forText, kz, ru, source, loading }

  /* Tab 2 state */
  var activeBotScenario = 'route';
  var chatDraft = '';
  var botAutoStop = false; // OFF by default!
  var botVoiceStatus = '';
  var botVoiceError = '';
  var botTimerInterval = null;
  var botIsThinking = false;
  var expandedTranslations = {};

  /* Tab 3 state */
  var activeAssignmentWorkId = null;
  var assignmentDraft = '';
  var assignmentAutoStop = false; // OFF by default!
  var assignmentVoiceStatus = '';
  var assignmentVoiceError = '';
  var assignmentTimerInterval = null;

  /* Tab 4 state */
  var dictSearchQuery = '';
  var dictCategoryFilter = 'Все';

  function esc(str) {
    return global.TilFlowAnalyzer.escapeHtml(str);
  }

  function isKk() {
    return Boolean(global.TilFlowI18n && global.TilFlowI18n.getLang() === 'kk');
  }

  function tr(key, vars) {
    return global.TilFlowI18n && typeof global.TilFlowI18n.t === 'function'
      ? global.TilFlowI18n.t(key, vars)
      : key;
  }

  function gradePillHtml(grade10, isLarge) {
    if (grade10 === null || grade10 === undefined || isNaN(Number(grade10))) {
      return '<span class="tf-badge">—</span>';
    }
    var g = Number(grade10);
    var meta = global.TilFlowAnalyzer && global.TilFlowAnalyzer.getGrade10Meta
      ? global.TilFlowAnalyzer.getGrade10Meta(g)
      : { className: g >= 8 ? 'tf-grade-high' : (g >= 5 ? 'tf-grade-mid' : 'tf-grade-low') };
    return '<span class="tf-grade-pill ' + (isLarge ? 'tf-grade-pill-lg ' : '') + meta.className + '">' + g + ' / 10</span>';
  }

  function translateSpeechMode(mode) {
    if (!isKk()) return mode;
    if (mode === 'Казахский язык') return 'Қазақ тілі';
    if (mode === 'Смешанная речь (KZ / RU)') return 'Аралас сөйлеу (KZ / RU)';
    if (mode === 'Русский язык') return 'Орыс тілі';
    return mode;
  }

  function formatTime(iso) {
    if (!iso) return '';
    try {
      var d = new Date(iso);
      return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  }

  function formatDurationMMSS(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function refreshIcons(rootEl) {
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      global.lucide.createIcons(rootEl ? { nodes: [rootEl] } : undefined);
    }
  }

  function insertAtCursor(el, textToInsert) {
    if (!el) return;
    var start = el.selectionStart !== undefined ? el.selectionStart : el.value.length;
    var end = el.selectionEnd !== undefined ? el.selectionEnd : el.value.length;
    var before = el.value.slice(0, start);
    var after = el.value.slice(end);
    var needsSpace = before.length > 0 && !/\s$/.test(before) && textToInsert.length > 1;
    var inserted = (needsSpace ? ' ' : '') + textToInsert;
    el.value = before + inserted + after;
    var nextPos = start + inserted.length;
    el.focus();
    if (el.setSelectionRange) {
      el.setSelectionRange(nextPos, nextPos);
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function clearVoiceTimers() {
    if (routeTimerInterval) { global.clearInterval(routeTimerInterval); routeTimerInterval = null; }
    if (botTimerInterval) { global.clearInterval(botTimerInterval); botTimerInterval = null; }
    if (assignmentTimerInterval) { global.clearInterval(assignmentTimerInterval); assignmentTimerInterval = null; }
  }

  function renderProfileCard() {
    var el = document.getElementById('studentProfileCard');
    if (!el || !currentSession) return;

    var student = global.TilFlowStore.getStudentById(currentSession.userId);
    var stats = global.TilFlowStore.getStudentStats(currentSession.userId);
    var name = student ? student.name : currentSession.name;
    var grade = student ? student.grade : (currentSession.grade || '7 «Б»');
    var school = student ? student.school : currentSession.school;
    var city = student ? student.city : currentSession.city;
    var xp = student && typeof student.xp === 'number' ? student.xp : 125;

    var initials = name
      .split(' ')
      .slice(0, 2)
      .map(function (w) { return w.charAt(0).toUpperCase(); })
      .join('');

    el.innerHTML =
      '<div class="flex items-start gap-2.5">' +
        '<div class="w-9 h-9 rounded-lg bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E] text-xs font-semibold flex items-center justify-center shrink-0">' +
          esc(initials) +
        '</div>' +
        '<div class="min-w-0 flex-1">' +
          '<div class="text-[13.5px] font-semibold text-[#18181B] truncate">' + esc(name) + '</div>' +
          '<div class="text-[11.5px] text-[#52525B] truncate">' + esc(grade) + ' · ' + esc(city) + '</div>' +
          '<div class="text-[11px] text-[#71717A] truncate">' + esc(school) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="mt-2.5 pt-2.5 border-t border-[#E4E4E7] flex items-center justify-between text-[11.5px]">' +
        '<span class="font-semibold text-[#0F766E]" id="studentSidebarXp">' + xp + ' XP</span>' +
        '<span class="text-[#52525B] font-medium" id="studentSidebarGrade10">' +
          (stats.responseCount ? esc(tr('st_avg_grade_10')) + ': ' + stats.avgGrade10 + '/10' : esc(tr('st_no_grades'))) +
        '</span>' +
      '</div>';
  }

  function updateSidebarState() {
    var state = global.TilFlowStore.getState();
    var stats = global.TilFlowStore.getStudentStats(currentSession.userId);
    var visibleAsgs = state.assignments.filter(function (a) {
      return !a.targetStudentId || a.targetStudentId === currentSession.userId;
    });
    var pendingCount = visibleAsgs.filter(function (a) {
      return !stats.completedAssignmentIds[a.id];
    }).length;

    var badge = document.getElementById('studentPendingBadge');
    if (badge) badge.textContent = String(pendingCount);

    var rankBadge = document.getElementById('studentRatingRankBadge');
    if (rankBadge && typeof global.TilFlowStore.getStudentRanks === 'function') {
      var myRanks = global.TilFlowStore.getStudentRanks(currentSession.userId);
      rankBadge.textContent = myRanks && myRanks.kzRank ? ('#' + myRanks.kzRank) : '#—';
    }

    document.querySelectorAll('[data-student-tab]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-student-tab') === activeTab);
    });
  }

  function renderErrorItemsHtml(errors) {
    if (!errors || !errors.length) {
      return (
        '<div class="flex items-center gap-2 text-xs text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4]/70 rounded-md px-3 py-2">' +
          '<i data-lucide="check-circle-2" class="w-4 h-4 shrink-0"></i>' +
          '<span>Ошибок падежей, изафета, русизмов и порядка слов SOV не обнаружено.</span>' +
        '</div>'
      );
    }

    var metaMap = global.TilFlowAnalyzer.CATEGORY_META;
    return (
      '<div class="space-y-1.5">' +
        errors.map(function (err) {
          var meta = metaMap[err.type] || metaMap.case;
          return (
            '<div class="flex flex-wrap items-baseline justify-between gap-2 text-xs bg-[#FAFAF9] border border-[#E4E4E7] rounded-md px-2.5 py-2">' +
              '<div class="flex flex-wrap items-center gap-1.5 min-w-0">' +
                '<span class="tf-badge ' + meta.badgeClass + ' !text-[11px] !py-0">' + esc(meta.shortLabel) + '</span>' +
                '<span class="font-medium text-[#18181B]">«' + esc(err.fragment) + '»</span>' +
                '<span class="text-[#71717A]">→</span>' +
                '<span class="font-medium text-[#0F766E]">' + esc(err.suggestion) + '</span>' +
              '</div>' +
              '<span class="text-[11px] text-[#52525B]">' + esc(err.rule) + '</span>' +
            '</div>'
          );
        }).join('') +
      '</div>'
    );
  }

  /* Helper: Run voice transcription workflow (STRICTLY NO <audio> element!) */
  function runVoiceWorkflow(cfg) {
    var voice = global.TilFlowVoice;
    if (!voice) return;

    if (voice.getState() === 'recording') {
      voice.stopRecording();
      return;
    }

    var apiCfg = (global.TilFlowStore.getState().apiSettings) || {};
    var providerTitle = apiCfg.mode === 'browser'
      ? 'Браузер (Web Speech API)'
      : (apiCfg.mode === 'gladia' ? 'Gladia API v2' : (apiCfg.mode === 'groq' ? 'Groq Whisper' : 'Gemini API'));

    cfg.setError('');
    cfg.setStatus('Запрос микрофона...');
    cfg.rerender();

    voice.startRecording({
      autoStopOnSilence: cfg.getAutoStop(),
      onDirectResult: function (res) {
        clearVoiceTimers();
        cfg.setStatus('');
        cfg.setError('');
        cfg.onTranscript(res.text, res.provider);
      },
      onDirectError: function (err) {
        clearVoiceTimers();
        cfg.setStatus('');
        cfg.setError((err && err.message) ? err.message : 'Ошибка Web Speech API браузера.');
        cfg.rerender();
      },
      onBlobReady: function (blob) {
        clearVoiceTimers();
        cfg.setStatus('Расшифровка речи (' + providerTitle + ')...');
        cfg.rerender();

        voice.transcribeBlob(blob, function (st) {
          cfg.setStatus(st);
          cfg.rerender();
        }).then(function (res) {
          cfg.setStatus('');
          cfg.setError('');
          cfg.onTranscript(res.text, res.provider);
        }).catch(function (err) {
          cfg.setStatus('');
          var msg = (err && err.message) ? err.message : 'Запрос заблокирован CORS или сетью — проверьте провайдер Gemini в настройках API.';
          if (voice.describeError && !err.friendly && !err.isNoSpeech && !err.isSilent) {
            msg = voice.describeError(err, providerTitle);
          }
          cfg.setError(msg);
          cfg.rerender();
        });
      }
    }).then(function () {
      cfg.setStatus('Идёт запись · 00:00');
      cfg.rerender();
      cfg.setTimer(global.setInterval(function () {
        if (voice.getState() !== 'recording') {
          clearVoiceTimers();
          return;
        }
        cfg.setStatus('Идёт запись · ' + formatDurationMMSS(voice.getElapsedSec()));
        var lbl = document.getElementById(cfg.statusElId);
        if (lbl) lbl.textContent = 'Идёт запись · ' + formatDurationMMSS(voice.getElapsedSec());
      }, 500));
    }).catch(function (err) {
      cfg.setStatus('');
      cfg.setError((err && err.message) ? err.message : 'Микрофон недоступен. Используйте ручной ввод или демо-фразы.');
      cfg.rerender();
    });
  }

  function runDirectSpeechWorkflow(cfg) {
    var voice = global.TilFlowVoice;
    if (!voice || typeof voice.startDirectBrowserSpeech !== 'function') return;
    if (voice.getState() === 'recording') {
      voice.stopRecording();
      return;
    }
    cfg.setError('');
    cfg.setStatus('Слушаю через браузер (Web Speech · kk-KZ / ru-RU)... Нажмите «Остановить» после фразы.');
    cfg.rerender();
    voice.startDirectBrowserSpeech({
      onResult: function (res) {
        clearVoiceTimers();
        cfg.setStatus('');
        cfg.setError('');
        cfg.onTranscript(res.text, res.provider);
      },
      onError: function (err) {
        clearVoiceTimers();
        cfg.setStatus('');
        cfg.setError((err && err.message) ? err.message : 'Распознавание браузером не сработало.');
        cfg.rerender();
      }
    });
  }

  function runRetryWorkflow(cfg) {
    var voice = global.TilFlowVoice;
    if (!voice || !voice.hasLastBlob()) return;
    cfg.setError('');
    cfg.setStatus('Повторная отправка записи...');
    cfg.rerender();

    voice.retryLastTranscription(function (st) {
      cfg.setStatus(st);
      cfg.rerender();
    }).then(function (res) {
      cfg.setStatus('');
      cfg.setError('');
      cfg.onTranscript(res.text, res.provider);
    }).catch(function (err) {
      cfg.setStatus('');
      cfg.setError((err && err.message) ? err.message : 'Не удалось расшифровать. Проверьте сеть или отредактируйте текст вручную.');
      cfg.rerender();
    });
  }

  function getCurrentDestination(activeAsg) {
    if (activeDestination) return activeDestination;
    if (activeAsg && activeAsg.destination && global.TilFlowStore && global.TilFlowStore.normalizeDestination) {
      return global.TilFlowStore.normalizeDestination(activeAsg.destination);
    }
    return (global.TilFlowStore && global.TilFlowStore.DEFAULT_DESTINATION) || {
      key: 'library',
      ru: 'Библиотека',
      kk: 'Кітапхана',
      kkTo: 'кітапханаға',
      osmQuery: 'библиотека',
      custom: false
    };
  }

  function formatDestBadgeText(dest) {
    var d = dest || getCurrentDestination();
    var ru = String(d.ru || '').trim();
    var kk = String(d.kk || '').trim();
    if (ru && kk && ru.toLowerCase() !== kk.toLowerCase()) {
      return isKk() ? (kk + ' / ' + ru) : (ru + ' / ' + kk);
    }
    return ru || kk;
  }

  function activateAssignmentOnMap(asgId) {
    var asg = global.TilFlowStore.getAssignmentById(asgId);
    if (!asg) return;
    selectedAssignmentId = asg.id;
    activeDestination = global.TilFlowStore.normalizeDestination(asg.destination);
    isCustomAssignmentMode = true;
    coachResult = null;
    activeTab = 'route';
    renderAll();

    var stu = global.TilFlowStore.getStudentById(currentSession.userId);
    if (global.TilFlowMap && typeof global.TilFlowMap.setDestination === 'function') {
      global.TilFlowMap.setDestination(activeDestination, {
        autoLoadCity: (stu && stu.city) || currentSession.city || 'Атырау'
      });
    }
  }

  function resetToDefaultLibrary() {
    var state = global.TilFlowStore.getState();
    var defaultAsg = state.assignments.find(function (a) { return a.id === 'asg_route_library'; }) || state.assignments[0];
    selectedAssignmentId = defaultAsg ? defaultAsg.id : 'asg_route_library';
    activeDestination = Object.assign({}, global.TilFlowStore.DEFAULT_DESTINATION);
    isCustomAssignmentMode = false;
    coachResult = null;
    renderRouteTab();
    refreshIcons(document.getElementById('studentTabRoute'));
    if (global.TilFlowMap && typeof global.TilFlowMap.setDestination === 'function') {
      global.TilFlowMap.setDestination(activeDestination, {});
    }
  }

  /* ===================================================================== */
  /* TAB 1: ROUTE & MAP + VOICE-TO-TEXT CARD + 3 DEMO PRESETS + ANALYSIS   */
  /* ===================================================================== */
  function renderRouteTab() {
    var state = global.TilFlowStore.getState();
    var student = global.TilFlowStore.getStudentById(currentSession.userId);
    var studentName = student ? student.name : currentSession.name;
    var assignments = state.assignments;
    if (!assignments.some(function (a) { return a.id === selectedAssignmentId; }) && assignments.length) {
      selectedAssignmentId = assignments[0].id;
    }
    var activeAsg = global.TilFlowStore.getAssignmentById(selectedAssignmentId) || assignments[0];
    var curDest = getCurrentDestination(activeAsg);
    var isNonLibrary = curDest && curDest.key !== 'library';
    var myResponses = global.TilFlowStore.getResponsesForStudent(currentSession.userId);
    var latestResp = myResponses.find(function (r) {
      return activeAsg && r.assignmentId === activeAsg.id;
    }) || myResponses[0] || null;

    /* Update header metadata dynamically for the active destination */
    var refEl = document.getElementById('studentRouteCurriculumRef');
    var titleEl = document.getElementById('studentRouteTitle');
    var destBadgeEl = document.getElementById('studentActiveDestBadge');
    var resetBtnEl = document.getElementById('btnResetRouteAssignment');
    var dueEl = document.getElementById('studentRouteDueBadge');

    if (refEl) {
      refEl.textContent = activeAsg
        ? (activeAsg.title + ' · ' + activeAsg.curriculumRef)
        : (isKk() ? '№399 бұйрық · 47-қосымша' : 'Приказ №399 · Приложение 47');
    }
    if (titleEl) {
      if (isNonLibrary) {
        titleEl.textContent = tr('dest_route_to', { dest: isKk() ? (curDest.kk || curDest.ru) : (curDest.ru || curDest.kk) });
      } else {
        titleEl.textContent = tr('dest_route_library_default');
      }
    }
    if (destBadgeEl) {
      if (isNonLibrary) {
        destBadgeEl.textContent = tr('dest_badge_prefix') + ' ' + formatDestBadgeText(curDest);
        destBadgeEl.classList.remove('hidden');
      } else {
        destBadgeEl.classList.add('hidden');
      }
    }
    if (resetBtnEl) {
      resetBtnEl.classList.toggle('hidden', !isNonLibrary && !isCustomAssignmentMode);
    }
    if (dueEl) {
      dueEl.innerHTML = '<i data-lucide="clock" class="w-3.5 h-3.5"></i><span>' + esc(tr('st_due')) + ': ' + esc(activeAsg ? activeAsg.dueDate : 'Сегодня') + '</span>';
    }

    var assignmentOptions = assignments.map(function (asg) {
      var sel = activeAsg && asg.id === activeAsg.id ? ' selected' : '';
      return '<option value="' + esc(asg.id) + '"' + sel + '>' + esc(asg.title) + '</option>';
    }).join('');

    var keywordButtons = (activeAsg && activeAsg.keywords ? activeAsg.keywords : []).map(function (kw) {
      return (
        '<button type="button" data-insert-kw="' + esc(kw) + '" ' +
        'class="px-2 py-1 text-xs rounded-md bg-[#F7F7F5] border border-[#E4E4E7] text-[#18181B] hover:border-[#0F766E] hover:text-[#0F766E] transition-colors">' +
          esc(kw) +
        '</button>'
      );
    }).join('');

    var kzBar = KZ_CHARS.map(function (ch) {
      return '<button type="button" class="tf-kz-key" data-kz-char="' + ch + '">' + ch + '</button>';
    }).join('');

    var voiceState = global.TilFlowVoice ? global.TilFlowVoice.getState() : 'idle';
    var isRecording = voiceState === 'recording';
    var isTranscribing = voiceState === 'transcribing';
    var canRetry = Boolean(routeVoiceError && global.TilFlowVoice && global.TilFlowVoice.hasLastBlob());

    var hasActiveDraft = routeDraft.trim().length > 0;
    var activeAnalysis = hasActiveDraft
      ? global.TilFlowAnalyzer.analyze(routeDraft, curDest)
      : (latestResp ? global.TilFlowAnalyzer.analyze(latestResp.text, curDest) : null);

    /* Student Message Card (NO <audio> tag — straight to text message!) */
    var messageCardHtml = '';
    if (hasActiveDraft) {
      var modeMeta = activeAnalysis.speechModeMeta;
      messageCardHtml =
        '<div class="rounded-lg border border-[#99F6E4] bg-[#F0FDFA] p-3.5 space-y-2" id="studentVoiceMessageCard">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
            '<div class="flex items-center gap-2">' +
              '<span class="font-semibold text-[#18181B]">' + esc(studentName) + '</span>' +
              '<span class="text-[#71717A]">' + formatTime((routeMessageMeta && routeMessageMeta.timestamp) || new Date().toISOString()) + '</span>' +
            '</div>' +
            '<div class="flex items-center gap-1.5">' +
              (routeMessageMeta && routeMessageMeta.provider
                ? '<span class="tf-badge !text-[10.5px] !py-0">' + esc(routeMessageMeta.provider) + '</span>'
                : '') +
              '<span class="tf-badge ' + modeMeta.badgeClass + ' !text-[11px] !py-0">' + esc(translateSpeechMode(activeAnalysis.speech_mode)) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="text-[14px] leading-relaxed text-[#18181B]">' + esc(routeDraft) + '</div>' +
        '</div>';
    }

    var presets = global.TilFlowAnalyzer.DEMO_PRESETS;
    var presetLabelsKk = {
      artem: 'Артём (септік / SOV)',
      alina: 'Алина (аралас сөйлеу)',
      exemplar: 'Үлгі (7-сынып)'
    };
    var demoButtonsHtml = ['artem', 'alina', 'exemplar'].map(function (key) {
      var p = presets[key];
      var lbl = isKk() ? (presetLabelsKk[key] || p.label) : p.label;
      return (
        '<button type="button" data-demo-preset="' + esc(p.id) + '" ' +
        'class="px-2.5 py-1.5 text-xs font-medium rounded-md bg-white border border-[#E4E4E7] text-[#18181B] hover:border-[#0F766E] hover:text-[#0F766E] transition-colors">' +
          esc(lbl) +
        '</button>'
      );
    }).join('');

    var activeSttMode = (state.apiSettings && state.apiSettings.mode) || 'gemini';
    var sttBadgeText = activeSttMode === 'browser'
      ? 'Web Speech API · kk-KZ / ru-RU'
      : (activeSttMode === 'gladia'
          ? 'Gladia API v2 · kk + ru'
          : (activeSttMode === 'groq' ? 'Groq Whisper · kk + ru' : 'Gemini API · kk + ru'));
    var textareaPlaceholder = isKk()
      ? 'Сөйлеңіз немесе сөйлем енгізіңіз (Қазақ тілі / Аралас сөйлеу / Орыс тілі)...'
      : 'Говорите или введите фразу (Казахский язык / Смешанная речь KZ-RU / Русский язык)...';
    var composerSlot = document.getElementById('studentRouteComposerSlot');
    if (composerSlot) {
      composerSlot.innerHTML =
        '<div class="tf-card p-5 space-y-4">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<h2 class="text-[15px] font-semibold text-[#18181B]">' + esc(tr('st_voice_heading')) + '</h2>' +
            '<span class="tf-badge !text-[11px]">' + esc(sttBadgeText) + '</span>' +
          '</div>' +

          '<div>' +
            '<label for="studentAssignmentSelect" class="block text-xs font-medium text-[#52525B] mb-1">' + esc(tr('st_active_asg')) + '</label>' +
            '<select id="studentAssignmentSelect" class="tf-select !text-xs">' + assignmentOptions + '</select>' +
          '</div>' +

          /* Voice Control Strip — NO <audio> player */
          '<div class="tf-card-subtle p-3.5 space-y-2.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<button type="button" id="btnRouteVoiceToggle" ' + (isTranscribing ? 'disabled ' : '') +
              'class="' + (isRecording ? 'tf-btn-secondary !border-[#DC2626] !text-[#DC2626]' : 'tf-btn-primary') + ' !py-2 !px-4">' +
                '<i data-lucide="' + (isRecording ? 'square' : 'mic') + '" class="w-4 h-4"></i>' +
                '<span>' + esc(isRecording ? tr('st_btn_stop') : (isTranscribing ? tr('st_btn_transcribing') : tr('st_btn_speak'))) + '</span>' +
              '</button>' +

              '<label class="inline-flex items-center gap-1.5 text-xs text-[#52525B] cursor-pointer select-none">' +
                '<input type="checkbox" id="chkRouteAutoStop" class="rounded border-[#D4D4D8] accent-[#0F766E]"' + (routeAutoStop ? ' checked' : '') + ' />' +
                '<span>' + esc(tr('st_auto_stop')) + '</span>' +
              '</label>' +
            '</div>' +

            '<div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52525B]">' +
              '<span id="routeVoiceStatusText">' + esc(routeVoiceStatus || tr('st_voice_hint')) + '</span>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                (routeVoiceError && global.TilFlowVoice && global.TilFlowVoice.isBrowserSttSupported && global.TilFlowVoice.isBrowserSttSupported()
                  ? '<button type="button" id="btnRouteBrowserSpeech" class="tf-btn-secondary !text-xs !py-1 !px-2.5 !border-[#0F766E] !text-[#0F766E]">' +
                      '<i data-lucide="mic" class="w-3.5 h-3.5"></i><span>Сказать через браузер (Web Speech)</span>' +
                    '</button>'
                  : '') +
                (canRetry
                  ? '<button type="button" id="btnRouteVoiceRetry" class="tf-btn-secondary !text-xs !py-1 !px-2.5 !border-[#0F766E] !text-[#0F766E]">' +
                      '<i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i><span>' + esc(tr('st_retry_send')) + '</span>' +
                    '</button>'
                  : '') +
              '</div>' +
            '</div>' +

            (routeVoiceError
              ? '<div class="rounded-md border border-[#FCA5A5] bg-[#FEF2F2] px-2.5 py-1.5 text-xs text-[#991B1B]">' + esc(routeVoiceError) + '</div>'
              : '') +
          '</div>' +

          /* 3 Defense Demo Buttons */
          '<div class="space-y-1.5">' +
            '<div class="text-[11.5px] font-medium text-[#71717A]">' + esc(tr('st_demo_label')) + '</div>' +
            '<div class="flex flex-wrap gap-1.5">' + demoButtonsHtml + '</div>' +
          '</div>' +

          /* Resulting Student Text Message Card */
          messageCardHtml +

          /* Toggle Manual Editor Button */
          '<div class="flex flex-wrap items-center justify-between gap-2 pt-1">' +
            '<button type="button" id="btnToggleManualEdit" class="tf-btn-secondary !text-xs !py-1.5 !px-3">' +
              '<i data-lucide="pencil" class="w-3.5 h-3.5"></i>' +
              '<span>' + esc(showManualEditor ? tr('st_manual_close') : tr('st_manual_open')) + '</span>' +
            '</button>' +
            (hasActiveDraft
              ? '<button type="button" id="btnClearRouteDraft" class="tf-btn-ghost !text-xs !py-1.5">' + esc(tr('st_clear')) + '</button>'
              : '') +
          '</div>' +

          /* Collapsible Manual Text Editor */
          '<div id="routeManualEditorWrap" class="' + (showManualEditor ? 'space-y-3 pt-2 border-t border-[#E4E4E7]' : 'hidden') + '">' +
            '<div>' +
              '<div class="text-xs font-medium text-[#52525B] mb-1.5">' + esc(tr('st_keywords_hint')) + '</div>' +
              '<div class="flex flex-wrap gap-1.5">' + keywordButtons + '</div>' +
            '</div>' +
            '<div>' +
              '<div class="flex items-center justify-between mb-1.5">' +
                '<label for="studentResponseInput" class="text-xs font-medium text-[#52525B]">' + esc(tr('st_text_label')) + '</label>' +
                '<span id="studentCharCounter" class="text-[11px] text-[#71717A]">' + routeDraft.length + '</span>' +
              '</div>' +
              '<div class="flex flex-wrap gap-1 mb-2">' + kzBar + '</div>' +
              '<textarea id="studentResponseInput" rows="4" class="tf-textarea" placeholder="' + esc(textareaPlaceholder) + '">' + esc(routeDraft) + '</textarea>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    /* Right Column: Full Linguistic Review + 10-Point ФО Grade + Live Gemini Coach + Submit */
    var reviewSlot = document.getElementById('studentRouteReviewSlot');
    if (reviewSlot) {
      if (activeAnalysis) {
        var displayText = hasActiveDraft ? routeDraft : latestResp.text;
        var displayErrors = hasActiveDraft ? activeAnalysis.errors : (latestResp.errors && latestResp.errors.length ? latestResp.errors : activeAnalysis.errors);
        var displayScore = hasActiveDraft ? activeAnalysis.score : latestResp.score;
        var displayGrade10 = hasActiveDraft
          ? activeAnalysis.auto_grade
          : global.TilFlowStore.getEffectiveGrade(latestResp);
        var isTeacherGrade = Boolean(!hasActiveDraft && latestResp && latestResp.teacher_grade !== null && latestResp.teacher_grade !== undefined);
        var modeObj = activeAnalysis.speechModeMeta;
        var comp = activeAnalysis.completeness;

        var matchedCoach = coachResult && coachResult.forText === displayText.trim() ? coachResult : null;
        var cleanKzText = matchedCoach ? matchedCoach.kz : activeAnalysis.cleanKazakh;
        var cleanRuExpl = matchedCoach ? matchedCoach.ru : activeAnalysis.cleanExplanation;
        var coachLoading = Boolean(matchedCoach && matchedCoach.loading);
        var coachSourceTag = matchedCoach && matchedCoach.source && matchedCoach.source !== 'template' ? matchedCoach.source : '';

        reviewSlot.innerHTML =
          '<div class="tf-card p-5 space-y-4">' +
            '<div class="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#E4E4E7]">' +
              '<div class="min-w-0">' +
                '<h3 class="text-[15px] font-semibold text-[#18181B]">' +
                  esc(hasActiveDraft ? tr('st_review_current') : tr('st_review_latest')) +
                '</h3>' +
                '<div class="flex flex-wrap items-center gap-1.5 mt-1">' +
                  '<span class="tf-badge ' + modeObj.badgeClass + ' !text-[11px] !py-0 font-medium">' + esc(translateSpeechMode(activeAnalysis.speech_mode)) + ' · ' + modeObj.kzPercent + '% қаз.</span>' +
                  '<span class="text-xs text-[#71717A]">' + displayScore + '%</span>' +
                  '<span class="tf-badge ' + (isTeacherGrade ? 'tf-badge-accent font-semibold' : '') + ' !text-[10.5px] !py-0">' +
                    esc(isTeacherGrade ? tr('grade_teacher_badge') : tr('grade_auto_badge')) +
                  '</span>' +
                '</div>' +
              '</div>' +
              '<div class="flex flex-col items-end shrink-0" id="studentReviewGradeBox">' +
                gradePillHtml(displayGrade10, true) +
                '<span class="text-[10.5px] text-[#71717A] mt-0.5">' + esc(tr('grade_fo_label')) + '</span>' +
              '</div>' +
            '</div>' +

            /* Route Completeness Checklist */
            '<div class="flex flex-wrap items-center gap-2 text-xs">' +
              '<span class="text-[#71717A]">' + esc(tr('st_completeness')) + '</span>' +
              '<span class="tf-badge ' + (comp.hasStart ? 'tf-badge-ok' : '') + ' !text-[11px]">' + esc(comp.hasStart ? tr('st_start_yes') : tr('st_start_no')) + '</span>' +
              '<span class="tf-badge ' + (comp.hasLandmarks ? 'tf-badge-ok' : '') + ' !text-[11px]">' + esc(comp.hasLandmarks ? tr('st_land_yes') : tr('st_land_no')) + '</span>' +
              '<span class="tf-badge ' + (comp.hasGoal ? 'tf-badge-ok' : '') + ' !text-[11px]">' + esc(comp.hasGoal ? tr('st_goal_yes') : tr('st_goal_no')) + '</span>' +
            '</div>' +

            /* Notebook Highlighted Text */
            '<div class="p-3.5 rounded-lg bg-[#FAFAF9] border border-[#E4E4E7] text-[14.5px] leading-[1.85] text-[#18181B]">' +
              global.TilFlowAnalyzer.renderHighlightedText(displayText, displayErrors) +
            '</div>' +

            '<div class="flex flex-wrap items-center gap-3 text-[11.5px] text-[#52525B]">' +
              '<span class="inline-flex items-center gap-1.5"><span class="w-3 h-0.5 bg-[#DC2626]"></span>' + esc(tr('st_leg_case')) + '</span>' +
              '<span class="inline-flex items-center gap-1.5"><span class="w-3 h-0.5 bg-[#CA8A04]"></span>' + esc(tr('st_leg_loan')) + '</span>' +
              '<span class="inline-flex items-center gap-1.5"><span class="w-3 h-0.5 bg-[#2563EB]"></span>' + esc(tr('st_leg_sov')) + '</span>' +
            '</div>' +

            /* Error List */
            renderErrorItemsHtml(displayErrors) +

            /* Clean 7th-Grade Kazakh Block (Gemini Teacher Engine + verified offline fallback) */
            '<div class="rounded-lg border border-[#99F6E4] bg-[#F0FDFA] p-3.5 space-y-2">' +
              '<div class="flex flex-wrap items-center justify-between gap-2">' +
                '<div class="flex items-center gap-2">' +
                  '<span class="text-xs font-semibold text-[#0F766E]">' + esc(tr('st_clean_kz_title')) + '</span>' +
                  (coachLoading
                    ? '<span id="cleanKazakhStatus" class="text-[11px] text-[#52525B]">...</span>'
                    : (coachSourceTag ? '<span id="cleanKazakhStatus" class="tf-badge !text-[10px] !py-0">' + esc(coachSourceTag) + '</span>' : '<span id="cleanKazakhStatus" class="hidden"></span>')) +
                '</div>' +
                '<button type="button" id="btnSpeakCleanKz" class="tf-btn-secondary !text-xs !py-1 !px-2.5">' +
                  '<i data-lucide="volume-2" class="w-3.5 h-3.5 text-[#0F766E]"></i>' +
                  '<span>' + esc(tr('st_btn_tts')) + '</span>' +
                '</button>' +
              '</div>' +
              '<div id="cleanKazakhOutput" class="text-[14px] font-medium text-[#18181B] leading-relaxed">' + esc(cleanKzText) + '</div>' +
              '<div id="cleanKazakhExplanation" class="text-xs text-[#52525B] leading-relaxed">' + esc(cleanRuExpl || '') + '</div>' +
            '</div>' +

            /* Send to Teacher Button (+25 XP) */
            '<div class="pt-1 flex flex-wrap items-center justify-between gap-2">' +
              '<span class="text-xs text-[#71717A]">' + esc(tr('st_send_note')) + '</span>' +
              '<button type="button" id="btnSubmitStudentResponse" class="tf-btn-primary !py-2 !px-4">' +
                '<i data-lucide="send" class="w-3.5 h-3.5"></i>' +
                '<span>' + esc(tr('st_btn_send_teacher')) + '</span>' +
              '</button>' +
            '</div>' +

            /* Latest Teacher Comment (live synced!) */
            (latestResp && latestResp.teacherComment
              ? '<div class="p-3 rounded-lg bg-white border border-[#E4E4E7] text-xs text-[#18181B]">' +
                  '<div class="flex flex-wrap items-center justify-between gap-2 mb-1">' +
                    '<span class="font-semibold text-[#0F766E]">' + esc(tr('st_teacher_comment')) + '</span>' +
                    gradePillHtml(global.TilFlowStore.getEffectiveGrade(latestResp), false) +
                  '</div>' +
                  '<div>' + esc(latestResp.teacherComment) + '</div>' +
                '</div>'
              : '') +
          '</div>';
      } else {
        reviewSlot.innerHTML =
          '<div class="tf-card p-5 text-sm text-[#52525B]">' +
            esc(tr('st_voice_hint')) +
          '</div>';
      }
    }

    /* Mount persistent Leaflet map without resetting map state */
    if (global.TilFlowMap) {
      global.TilFlowMap.mount({
        destination: curDest,
        onInsertPhrase: function (phrase) {
          showManualEditor = true;
          routeDraft = routeDraft ? (routeDraft.trim() + ' ' + phrase) : phrase;
          routeMessageMeta = { timestamp: new Date().toISOString(), provider: 'Карта маршрута' };
          renderRouteTab();
          refreshIcons(document.getElementById('studentTabRoute'));
        }
      });
    }

    /* Bind Tab 1 events */
    if (resetBtnEl && resetBtnEl.dataset.bound !== '1') {
      resetBtnEl.dataset.bound = '1';
      resetBtnEl.addEventListener('click', resetToDefaultLibrary);
    }

    var selectEl = document.getElementById('studentAssignmentSelect');
    if (selectEl) {
      selectEl.addEventListener('change', function () {
        activateAssignmentOnMap(selectEl.value);
      });
    }

    var chkAuto = document.getElementById('chkRouteAutoStop');
    if (chkAuto) {
      chkAuto.addEventListener('change', function () {
        routeAutoStop = chkAuto.checked;
      });
    }

    var btnVoice = document.getElementById('btnRouteVoiceToggle');
    if (btnVoice) {
      btnVoice.addEventListener('click', function () {
        runVoiceWorkflow({
          statusElId: 'routeVoiceStatusText',
          getAutoStop: function () { return routeAutoStop; },
          setStatus: function (s) { routeVoiceStatus = s; },
          setError: function (e) { routeVoiceError = e; },
          setTimer: function (t) { routeTimerInterval = t; },
          rerender: function () { renderRouteTab(); refreshIcons(document.getElementById('studentTabRoute')); },
          onTranscript: function (text, provider) {
            routeDraft = text;
            routeMessageMeta = { timestamp: new Date().toISOString(), provider: provider };
            renderRouteTab();
            refreshIcons(document.getElementById('studentTabRoute'));
            triggerGeminiCoach(text, false);
            global.TilFlowApp.showToast('Речь расшифрована (' + provider + ').');
          }
        });
      });
    }

    var btnDirectBrowser = document.getElementById('btnRouteBrowserSpeech');
    if (btnDirectBrowser) {
      btnDirectBrowser.addEventListener('click', function () {
        runDirectSpeechWorkflow({
          statusElId: 'routeVoiceStatusText',
          setStatus: function (s) { routeVoiceStatus = s; },
          setError: function (e) { routeVoiceError = e; },
          rerender: function () { renderRouteTab(); refreshIcons(document.getElementById('studentTabRoute')); },
          onTranscript: function (text, provider) {
            routeDraft = text;
            routeMessageMeta = { timestamp: new Date().toISOString(), provider: provider };
            renderRouteTab();
            refreshIcons(document.getElementById('studentTabRoute'));
            triggerGeminiCoach(text, false);
            global.TilFlowApp.showToast('Речь распознана (' + provider + ').');
          }
        });
      });
    }

    var btnRetry = document.getElementById('btnRouteVoiceRetry');
    if (btnRetry) {
      btnRetry.addEventListener('click', function () {
        runRetryWorkflow({
          setStatus: function (s) { routeVoiceStatus = s; },
          setError: function (e) { routeVoiceError = e; },
          rerender: function () { renderRouteTab(); refreshIcons(document.getElementById('studentTabRoute')); },
          onTranscript: function (text, provider) {
            routeDraft = text;
            routeMessageMeta = { timestamp: new Date().toISOString(), provider: provider };
            renderRouteTab();
            refreshIcons(document.getElementById('studentTabRoute'));
            triggerGeminiCoach(text, false);
          }
        });
      });
    }

    if (composerSlot) {
      composerSlot.querySelectorAll('[data-demo-preset]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var key = btn.getAttribute('data-demo-preset');
          var p = global.TilFlowAnalyzer.DEMO_PRESETS[key];
          if (!p) return;
          routeDraft = p.text;
          routeMessageMeta = { timestamp: new Date().toISOString(), provider: 'Демо: ' + p.label };
          renderRouteTab();
          refreshIcons(document.getElementById('studentTabRoute'));
          triggerGeminiCoach(p.text, false);
        });
      });
    }

    var btnManual = document.getElementById('btnToggleManualEdit');
    if (btnManual) {
      btnManual.addEventListener('click', function () {
        showManualEditor = !showManualEditor;
        renderRouteTab();
        refreshIcons(document.getElementById('studentTabRoute'));
        if (showManualEditor) {
          var ta = document.getElementById('studentResponseInput');
          if (ta) ta.focus();
        }
      });
    }

    var btnClear = document.getElementById('btnClearRouteDraft');
    if (btnClear) {
      btnClear.addEventListener('click', function () {
        routeDraft = '';
        routeMessageMeta = null;
        renderRouteTab();
        refreshIcons(document.getElementById('studentTabRoute'));
      });
    }

    var textarea = document.getElementById('studentResponseInput');
    if (textarea) {
      textarea.addEventListener('input', function () {
        routeDraft = textarea.value;
        routeMessageMeta = { timestamp: new Date().toISOString(), provider: 'Ручной ввод' };
        var counter = document.getElementById('studentCharCounter');
        if (counter) counter.textContent = routeDraft.length + ' симв.';
        /* Live update right analysis slot without blurring textarea */
        updateRouteReviewLiveOnly();
        triggerGeminiCoach(routeDraft, true);
      });
    }

    if (composerSlot) {
      composerSlot.querySelectorAll('[data-kz-char]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          insertAtCursor(textarea, btn.getAttribute('data-kz-char'));
        });
      });

      composerSlot.querySelectorAll('[data-insert-kw]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          insertAtCursor(textarea, btn.getAttribute('data-insert-kw'));
        });
      });
    }

    bindReviewSlotActions(activeAnalysis);
  }

  function triggerGeminiCoach(rawText, debounced) {
    var clean = String(rawText || '').trim();
    if (coachDebounceTimer) {
      global.clearTimeout(coachDebounceTimer);
      coachDebounceTimer = null;
    }
    if (clean.length < 6) return;

    function run() {
      var seq = ++coachSeq;
      var curDest = getCurrentDestination(global.TilFlowStore.getAssignmentById(selectedAssignmentId));
      var base = global.TilFlowAnalyzer.analyze(clean, curDest);
      coachResult = {
        forText: clean,
        kz: base.cleanKazakh,
        ru: base.cleanExplanation,
        source: base.cleanSource,
        loading: true
      };
      var statusNode = document.getElementById('cleanKazakhStatus');
      if (statusNode) {
        statusNode.className = 'text-[11px] text-[#52525B]';
        statusNode.textContent = 'Подбираем грамотный вариант 7 класса...';
      }

      global.TilFlowAnalyzer.requestCleanKazakh(clean, base, curDest).then(function (res) {
        if (seq !== coachSeq) return;
        coachResult = {
          forText: clean,
          kz: res.kz,
          ru: res.ru,
          source: res.source,
          loading: false
        };
        var outEl = document.getElementById('cleanKazakhOutput');
        var explEl = document.getElementById('cleanKazakhExplanation');
        var stEl = document.getElementById('cleanKazakhStatus');
        if (outEl) outEl.textContent = res.kz;
        if (explEl) explEl.textContent = res.ru || '';
        if (stEl) {
          if (res.source && res.source !== 'template') {
            stEl.className = 'tf-badge !text-[10px] !py-0';
            stEl.textContent = res.source;
          } else {
            stEl.className = 'hidden';
          }
        }
      });
    }

    if (debounced) {
      coachDebounceTimer = global.setTimeout(run, 850);
    } else {
      run();
    }
  }

  function updateRouteReviewLiveOnly() {
    var reviewSlot = document.getElementById('studentRouteReviewSlot');
    if (!reviewSlot) return;
    var text = routeDraft.trim();
    if (!text) return;
    var curDest = getCurrentDestination(global.TilFlowStore.getAssignmentById(selectedAssignmentId));
    var analysis = global.TilFlowAnalyzer.analyze(text, curDest);
    var modeObj = analysis.speechModeMeta;
    var comp = analysis.completeness;
    var matchedCoach = coachResult && coachResult.forText === text ? coachResult : null;
    var kzText = matchedCoach ? matchedCoach.kz : analysis.cleanKazakh;
    var ruText = matchedCoach ? matchedCoach.ru : analysis.cleanExplanation;

    reviewSlot.innerHTML =
      '<div class="tf-card p-5 space-y-4">' +
        '<div class="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#E4E4E7]">' +
          '<div class="min-w-0">' +
            '<h3 class="text-[15px] font-semibold text-[#18181B]">' + esc(tr('st_review_current')) + '</h3>' +
            '<div class="flex flex-wrap items-center gap-1.5 mt-1">' +
              '<span class="tf-badge ' + modeObj.badgeClass + ' !text-[11px] !py-0 font-medium">' + esc(translateSpeechMode(analysis.speech_mode)) + ' · ' + modeObj.kzPercent + '% қаз.</span>' +
              '<span class="text-xs text-[#71717A]">' + analysis.score + '%</span>' +
              '<span class="tf-badge !text-[10.5px] !py-0">' + esc(tr('grade_auto_badge')) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="flex flex-col items-end shrink-0" id="studentReviewGradeBox">' +
            gradePillHtml(analysis.auto_grade, true) +
            '<span class="text-[10.5px] text-[#71717A] mt-0.5">' + esc(tr('grade_fo_label')) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-2 text-xs">' +
          '<span class="text-[#71717A]">' + esc(tr('st_completeness')) + '</span>' +
          '<span class="tf-badge ' + (comp.hasStart ? 'tf-badge-ok' : '') + ' !text-[11px]">' + esc(comp.hasStart ? tr('st_start_yes') : tr('st_start_no')) + '</span>' +
          '<span class="tf-badge ' + (comp.hasLandmarks ? 'tf-badge-ok' : '') + ' !text-[11px]">' + esc(comp.hasLandmarks ? tr('st_land_yes') : tr('st_land_no')) + '</span>' +
          '<span class="tf-badge ' + (comp.hasGoal ? 'tf-badge-ok' : '') + ' !text-[11px]">' + esc(comp.hasGoal ? tr('st_goal_yes') : tr('st_goal_no')) + '</span>' +
        '</div>' +
        '<div class="p-3.5 rounded-lg bg-[#FAFAF9] border border-[#E4E4E7] text-[14.5px] leading-[1.85] text-[#18181B]">' +
          global.TilFlowAnalyzer.renderHighlightedText(text, analysis.errors) +
        '</div>' +
        renderErrorItemsHtml(analysis.errors) +
        '<div class="rounded-lg border border-[#99F6E4] bg-[#F0FDFA] p-3.5 space-y-2">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div class="flex items-center gap-2">' +
              '<span class="text-xs font-semibold text-[#0F766E]">' + esc(tr('st_clean_kz_title')) + '</span>' +
              '<span id="cleanKazakhStatus" class="hidden"></span>' +
            '</div>' +
            '<button type="button" id="btnSpeakCleanKz" class="tf-btn-secondary !text-xs !py-1 !px-2.5">' +
              '<i data-lucide="volume-2" class="w-3.5 h-3.5 text-[#0F766E]"></i><span>' + esc(tr('st_btn_tts')) + '</span>' +
            '</button>' +
          '</div>' +
          '<div id="cleanKazakhOutput" class="text-[14px] font-medium text-[#18181B] leading-relaxed">' + esc(kzText) + '</div>' +
          '<div id="cleanKazakhExplanation" class="text-xs text-[#52525B] leading-relaxed">' + esc(ruText || '') + '</div>' +
        '</div>' +
        '<div class="pt-1 flex flex-wrap items-center justify-between gap-2">' +
          '<span class="text-xs text-[#71717A]">' + esc(tr('st_send_note')) + '</span>' +
          '<button type="button" id="btnSubmitStudentResponse" class="tf-btn-primary !py-2 !px-4">' +
            '<i data-lucide="send" class="w-3.5 h-3.5"></i><span>' + esc(tr('st_btn_send_teacher')) + '</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    refreshIcons(reviewSlot);
    bindReviewSlotActions(analysis);
  }

  function bindReviewSlotActions(activeAnalysis) {
    var speakBtn = document.getElementById('btnSpeakCleanKz');
    if (speakBtn) {
      speakBtn.addEventListener('click', function () {
        var liveOut = document.getElementById('cleanKazakhOutput');
        var phrase = liveOut ? liveOut.textContent : (activeAnalysis ? activeAnalysis.cleanKazakh : '');
        if (phrase) global.TilFlowAnalyzer.speakKazakh(phrase);
      });
    }

    var submitBtn = document.getElementById('btnSubmitStudentResponse');
    if (submitBtn) {
      submitBtn.addEventListener('click', function () {
        var text = routeDraft.trim();
        if (text.length < 4) {
          global.TilFlowApp.showToast('Сначала продиктуйте ответ, выберите демо-фразу или введите текст вручную.');
          return;
        }
        var curDest = getCurrentDestination(global.TilFlowStore.getAssignmentById(selectedAssignmentId));
        var analysis = global.TilFlowAnalyzer.analyze(text, curDest);
        var cleanOut = document.getElementById('cleanKazakhOutput');
        var finalCleanKz = cleanOut ? cleanOut.textContent.trim() : analysis.cleanKazakh;
        routeDraft = '';
        routeMessageMeta = null;
        coachResult = null;
        showManualEditor = false;
        global.TilFlowStore.addResponse({
          studentId: currentSession.userId,
          assignmentId: selectedAssignmentId,
          destination: curDest,
          text: text,
          score: analysis.score,
          auto_grade: analysis.auto_grade,
          speechMode: analysis.speech_mode,
          cleanKazakh: finalCleanKz,
          errors: analysis.errors,
          xpAward: 25
        });
        global.TilFlowApp.showToast(
          (isKk() ? 'Тапсырма орындалды және мұғалімге жіберілді (' : 'Задание выполнено и отправлено учителю (') +
          analysis.auto_grade + '/10, +25 XP).'
        );
      });
    }
  }

  /* ===================================================================== */
  /* TAB 2: BOT DIALOGUE TRAINER (4 SCENARIOS + VOICE/TEXT + TRANSLATION)  */
  /* ===================================================================== */
  function renderBotTab(container) {
    var scenario = BOT_SCENARIOS[activeBotScenario] || BOT_SCENARIOS.route;
    var history = global.TilFlowStore.getStudentChat(currentSession.userId, scenario.id);
    var student = global.TilFlowStore.getStudentById(currentSession.userId);
    var studentName = student ? student.name : currentSession.name;

    if (!history.length) {
      history = [{
        id: 'welcome_' + scenario.id,
        scenario: scenario.id,
        sender: 'bot',
        text: scenario.welcomeKz,
        translation: scenario.welcomeRu,
        note: 'Ответьте голосом или текстом (Казахский язык, Смешанная речь KZ / RU или Русский язык).',
        createdAt: new Date().toISOString()
      }];
    }

    var scenarioTabsHtml = ['route', 'library', 'weather', 'free'].map(function (key) {
      var sc = BOT_SCENARIOS[key];
      var act = key === scenario.id;
      return (
        '<button type="button" data-bot-scenario="' + sc.id + '" class="px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ' +
        (act ? 'bg-[#0F766E] text-white border-[#0F766E]' : 'bg-white text-[#52525B] border-[#E4E4E7] hover:text-[#18181B]') +
        '">' + esc(isKk() ? sc.titleKz : sc.title) + '</button>'
      );
    }).join('');

    var msgHtml = history.map(function (msg) {
      var isStudent = msg.sender === 'student';
      var modeMeta = msg.speechMode ? (global.TilFlowAnalyzer.SPEECH_MODE_META[msg.speechMode] || null) : null;
      var body = isStudent
        ? global.TilFlowAnalyzer.renderHighlightedText(msg.text, msg.errors || [])
        : esc(msg.text);
      var showTr = Boolean(expandedTranslations[msg.id]);

      return (
        '<div class="flex ' + (isStudent ? 'justify-end' : 'justify-start') + '">' +
          '<div class="max-w-[85%] rounded-lg px-4 py-3 border ' +
          (isStudent ? 'bg-[#F0FDFA] border-[#99F6E4]' : 'bg-white border-[#E4E4E7]') +
          '">' +
            '<div class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#71717A] mb-1">' +
              '<div class="flex items-center gap-1.5">' +
                '<span class="font-medium ' + (isStudent ? 'text-[#0F766E]' : 'text-[#52525B]') + '">' +
                  (isStudent ? esc(studentName) : 'Собеседник · ' + esc(scenario.title)) +
                '</span>' +
                (modeMeta ? '<span class="tf-badge ' + modeMeta.badgeClass + ' !text-[10px] !py-0">' + esc(msg.speechMode) + '</span>' : '') +
              '</div>' +
              '<span>' + formatTime(msg.createdAt) + '</span>' +
            '</div>' +
            '<div class="text-[14px] leading-relaxed text-[#18181B]">' + body + '</div>' +

            (isStudent && msg.miniHint
              ? '<div class="mt-2 pt-2 border-t border-[#99F6E4]/80 text-[12px] text-[#854D0E] flex items-start gap-1.5">' +
                  '<i data-lucide="info" class="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#CA8A04]"></i>' +
                  '<span>' + esc(msg.miniHint) + '</span>' +
                '</div>'
              : '') +

            (!isStudent
              ? '<div class="mt-2 pt-2 border-t border-[#E4E4E7] flex flex-wrap items-center justify-between gap-2">' +
                  '<div class="flex items-center gap-1.5">' +
                    (msg.translation
                      ? '<button type="button" data-toggle-tr="' + esc(msg.id) + '" class="tf-btn-secondary !text-[11px] !py-0.5 !px-2">' +
                          esc(showTr ? tr('st_bot_hide_tr') : tr('st_bot_translate')) +
                        '</button>'
                      : '') +
                    '<button type="button" data-speak-text="' + esc(msg.text) + '" class="tf-btn-secondary !text-[11px] !py-0.5 !px-2">' +
                      '<i data-lucide="volume-2" class="w-3 h-3 text-[#0F766E]"></i><span>' + esc(tr('st_btn_tts')) + '</span>' +
                    '</button>' +
                  '</div>' +
                  (msg.note ? '<span class="text-[11px] text-[#71717A]">' + esc(msg.note) + '</span>' : '') +
                '</div>' +
                (showTr && msg.translation
                  ? '<div class="mt-2 text-xs text-[#52525B] bg-[#FAFAF9] border border-[#E4E4E7] rounded px-2.5 py-1.5">' + esc(msg.translation) + '</div>'
                  : '')
              : '') +
          '</div>' +
        '</div>'
      );
    }).join('');

    var kzBar = KZ_CHARS.map(function (ch) {
      return '<button type="button" class="tf-kz-key" data-bot-kz="' + ch + '">' + ch + '</button>';
    }).join('');

    var voiceState = global.TilFlowVoice ? global.TilFlowVoice.getState() : 'idle';
    var isRecording = voiceState === 'recording';
    var isTranscribing = voiceState === 'transcribing';
    var canRetry = Boolean(botVoiceError && global.TilFlowVoice && global.TilFlowVoice.hasLastBlob());

    container.innerHTML =
      '<div class="space-y-4">' +
        '<div class="flex flex-wrap items-start justify-between gap-3">' +
          '<div>' +
            '<div class="text-xs font-medium text-[#0F766E]">' + esc(tr('st_bot_subtitle')) + '</div>' +
            '<h1 class="text-[22px] font-bold tracking-[-0.02em] text-[#18181B] mt-0.5">' + esc(tr('st_bot_title')) + '</h1>' +
          '</div>' +
          '<span class="tf-badge">' + esc(scenario.titleKz) + '</span>' +
        '</div>' +

        /* 4 Scenario Switcher */
        '<div class="flex flex-wrap gap-1.5">' + scenarioTabsHtml + '</div>' +

        '<div class="tf-card flex flex-col">' +
          '<div id="botMessagesList" class="p-5 space-y-3.5 overflow-y-auto bg-[#FAFAF9]" style="height: 360px;">' +
            msgHtml +
            (botIsThinking
              ? '<div class="flex justify-start"><div class="rounded-lg px-4 py-2.5 border border-[#E4E4E7] bg-white text-xs text-[#52525B]">' + esc(tr('st_bot_thinking')) + '</div></div>'
              : '') +
          '</div>' +

          '<div class="p-4 border-t border-[#E4E4E7] bg-white space-y-2.5">' +
            '<div class="flex flex-wrap gap-1.5">' +
              scenario.quickReplies.map(function (p) {
                return '<button type="button" data-bot-quick="' + esc(p) + '" class="px-2.5 py-1 text-xs rounded-md bg-[#F7F7F5] border border-[#E4E4E7] text-[#52525B] hover:border-[#0F766E] hover:text-[#18181B]">' + esc(p) + '</button>';
              }).join('') +
            '</div>' +

            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="flex flex-wrap gap-1">' + kzBar + '</div>' +
              '<label class="inline-flex items-center gap-1.5 text-[11.5px] text-[#52525B] cursor-pointer select-none">' +
                '<input type="checkbox" id="chkBotAutoStop" class="rounded border-[#D4D4D8] accent-[#0F766E]"' + (botAutoStop ? ' checked' : '') + ' />' +
                '<span>' + esc(tr('st_auto_stop')) + '</span>' +
              '</label>' +
            '</div>' +

            (botVoiceStatus || botVoiceError
              ? '<div class="flex flex-wrap items-center justify-between gap-2 text-xs ' + (botVoiceError ? 'text-[#991B1B]' : 'text-[#0F766E]') + '">' +
                  '<span id="botVoiceStatusText">' + esc(botVoiceError || botVoiceStatus) + '</span>' +
                  '<div class="flex flex-wrap items-center gap-1.5">' +
                    (botVoiceError && global.TilFlowVoice && global.TilFlowVoice.isBrowserSttSupported && global.TilFlowVoice.isBrowserSttSupported()
                      ? '<button type="button" id="btnBotBrowserSpeech" class="tf-btn-secondary !text-xs !py-1 !px-2.5 !border-[#0F766E] !text-[#0F766E]">Сказать через браузер</button>'
                      : '') +
                    (canRetry
                      ? '<button type="button" id="btnBotVoiceRetry" class="tf-btn-secondary !text-xs !py-1 !px-2.5">' + esc(tr('st_retry_send')) + '</button>'
                      : '') +
                  '</div>' +
                '</div>'
              : '') +

            '<form id="botReplyForm" class="flex items-center gap-2">' +
              '<button type="button" id="btnBotVoiceToggle" ' + (isTranscribing ? 'disabled ' : '') +
              'class="' + (isRecording ? 'tf-btn-secondary !border-[#DC2626] !text-[#DC2626]' : 'tf-btn-secondary') + ' shrink-0 !px-3">' +
                '<i data-lucide="' + (isRecording ? 'square' : 'mic') + '" class="w-4 h-4"></i>' +
                '<span>' + esc(isRecording ? tr('st_bot_stop') : tr('st_bot_voice')) + '</span>' +
              '</button>' +
              '<input type="text" id="botReplyInput" class="tf-input flex-1" value="' + esc(chatDraft) + '" placeholder="' + esc(isKk() ? 'Жауабыңызды жазыңыз немесе дауыспен айтыңыз...' : 'Напишите или продиктуйте ответ (Казахский / Смешанная речь / Русский)...') + '" autocomplete="off" />' +
              '<button type="submit" ' + (botIsThinking ? 'disabled ' : '') + 'class="tf-btn-primary shrink-0">' +
                '<i data-lucide="send" class="w-4 h-4"></i>' +
                '<span>' + esc(botIsThinking ? tr('st_bot_wait') : tr('st_bot_reply_btn')) + '</span>' +
              '</button>' +
            '</form>' +
          '</div>' +
        '</div>' +
      '</div>';

    var listEl = document.getElementById('botMessagesList');
    if (listEl) listEl.scrollTop = listEl.scrollHeight;

    function sendBotTurn(rawText) {
      var text = String(rawText || '').trim();
      if (!text || botIsThinking) return;

      var analysis = global.TilFlowAnalyzer.analyze(text);
      var currentHistory = global.TilFlowStore.getStudentChat(currentSession.userId, scenario.id);

      var studentMsg = {
        id: 'msg_s_' + Date.now(),
        scenario: scenario.id,
        sender: 'student',
        text: text,
        speechMode: analysis.speech_mode,
        errors: analysis.errors,
        miniHint: analysis.miniHint,
        createdAt: new Date().toISOString()
      };

      chatDraft = '';
      botIsThinking = true;
      global.TilFlowStore.addChatMessages(currentSession.userId, studentMsg, null);

      global.TilFlowAnalyzer.requestBotReply(scenario, currentHistory, text, analysis).then(function (reply) {
        botIsThinking = false;
        var botMsg = {
          id: 'msg_b_' + Date.now(),
          scenario: scenario.id,
          sender: 'bot',
          text: reply.kz,
          translation: reply.tr,
          note: reply.tip || (reply.source && reply.source !== 'template' ? reply.source : 'Ответ учителя (7 класс)'),
          createdAt: new Date().toISOString()
        };
        global.TilFlowStore.addChatMessages(currentSession.userId, null, botMsg);
      }).catch(function () {
        botIsThinking = false;
        renderMain();
      });
    }

    container.querySelectorAll('[data-bot-scenario]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeBotScenario = btn.getAttribute('data-bot-scenario');
        renderMain();
      });
    });

    container.querySelectorAll('[data-toggle-tr]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-toggle-tr');
        expandedTranslations[id] = !expandedTranslations[id];
        renderMain();
      });
    });

    container.querySelectorAll('[data-speak-text]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        global.TilFlowAnalyzer.speakKazakh(btn.getAttribute('data-speak-text'));
      });
    });

    var inputEl = document.getElementById('botReplyInput');
    if (inputEl) {
      inputEl.addEventListener('input', function () {
        chatDraft = inputEl.value;
      });
    }

    var chkBotAuto = document.getElementById('chkBotAutoStop');
    if (chkBotAuto) {
      chkBotAuto.addEventListener('change', function () {
        botAutoStop = chkBotAuto.checked;
      });
    }

    container.querySelectorAll('[data-bot-kz]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        insertAtCursor(inputEl, btn.getAttribute('data-bot-kz'));
      });
    });

    container.querySelectorAll('[data-bot-quick]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        chatDraft = btn.getAttribute('data-bot-quick');
        if (inputEl) {
          inputEl.value = chatDraft;
          inputEl.focus();
        }
      });
    });

    var btnBotVoice = document.getElementById('btnBotVoiceToggle');
    if (btnBotVoice) {
      btnBotVoice.addEventListener('click', function () {
        runVoiceWorkflow({
          statusElId: 'botVoiceStatusText',
          getAutoStop: function () { return botAutoStop; },
          setStatus: function (s) { botVoiceStatus = s; },
          setError: function (e) { botVoiceError = e; },
          setTimer: function (t) { botTimerInterval = t; },
          rerender: function () { renderMain(); },
          onTranscript: function (text) {
            sendBotTurn(text);
          }
        });
      });
    }

    var btnBotBrowser = document.getElementById('btnBotBrowserSpeech');
    if (btnBotBrowser) {
      btnBotBrowser.addEventListener('click', function () {
        runDirectSpeechWorkflow({
          statusElId: 'botVoiceStatusText',
          setStatus: function (s) { botVoiceStatus = s; },
          setError: function (e) { botVoiceError = e; },
          rerender: function () { renderMain(); },
          onTranscript: function (text) {
            sendBotTurn(text);
          }
        });
      });
    }

    var btnBotRetry = document.getElementById('btnBotVoiceRetry');
    if (btnBotRetry) {
      btnBotRetry.addEventListener('click', function () {
        runRetryWorkflow({
          setStatus: function (s) { botVoiceStatus = s; },
          setError: function (e) { botVoiceError = e; },
          rerender: function () { renderMain(); },
          onTranscript: function (text) {
            sendBotTurn(text);
          }
        });
      });
    }

    var form = document.getElementById('botReplyForm');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        sendBotTurn(inputEl ? inputEl.value : chatDraft);
      });
    }
  }

  /* ===================================================================== */
  /* TAB 3: TEACHER ASSIGNMENTS (NEW BADGE + VOICE OR TEXT SUBMISSION)     */
  /* ===================================================================== */
  function renderAssignmentsTab(container) {
    var state = global.TilFlowStore.getState();
    var myResponses = global.TilFlowStore.getResponsesForStudent(currentSession.userId);
    var stats = global.TilFlowStore.getStudentStats(currentSession.userId);
    var voiceState = global.TilFlowVoice ? global.TilFlowVoice.getState() : 'idle';
    var isRecording = voiceState === 'recording';
    var isTranscribing = voiceState === 'transcribing';
    var canRetry = Boolean(assignmentVoiceError && global.TilFlowVoice && global.TilFlowVoice.hasLastBlob());

    var kzBar = KZ_CHARS.map(function (ch) {
      return '<button type="button" class="tf-kz-key" data-asg-kz="' + ch + '">' + ch + '</button>';
    }).join('');

    var visibleAssignments = state.assignments.filter(function (a) {
      return !a.targetStudentId || a.targetStudentId === currentSession.userId;
    });

    var cardsHtml = visibleAssignments.map(function (asg) {
      var latestForAsg = myResponses.find(function (r) { return r.assignmentId === asg.id; });
      var isCompleted = Boolean(latestForAsg || (asg.completedBy && asg.completedBy[currentSession.userId]));
      var isWorkOpen = activeAssignmentWorkId === asg.id;
      var asgSkill = global.TilFlowStore.normalizeSkillKey(asg);
      var asgType = asg.type || 'route';
      var isRouteAsg = asgSkill === 'speaking' && asgType !== 'pronunciation';
      var asgDest = global.TilFlowStore.normalizeDestination(asg.destination);
      var draftAnalysis = isWorkOpen && assignmentDraft.trim() ? global.TilFlowAnalyzer.analyze(assignmentDraft, asgDest) : null;

      var skillMeta = global.TilFlowStore.getSkillMeta(asgSkill);
      var typeOrDestBadge = isRouteAsg
        ? '<span class="tf-badge tf-badge-ok font-semibold">' + esc(tr('dest_badge_prefix') + ' ' + formatDestBadgeText(asgDest)) + '</span>' +
          '<span class="tf-badge tf-badge-accent font-medium">' + esc(tr('skill_speaking')) + '</span>'
        : '<span class="tf-badge ' + skillMeta.badgeClass + ' font-semibold">' +
            esc(asgType === 'pronunciation' ? tr('asg_type_pronunciation') : tr('skill_' + asgSkill)) +
          '</span>';

      var ctaLabelMap = {
        listening: tr('asg_open_listening'),
        reading: tr('asg_open_reading'),
        writing: tr('asg_open_writing'),
        grammar: tr('asg_open_grammar'),
        vocabulary: tr('asg_open_vocabulary'),
        communication: tr('asg_open_communication'),
        speaking: tr('asg_open_pronunciation')
      };
      var ctaIconMap = {
        listening: 'headphones',
        reading: 'book-open-text',
        writing: 'pen-line',
        grammar: 'book-check',
        vocabulary: 'book-a',
        communication: 'messages-square',
        speaking: 'mic'
      };

      return (
        '<article class="tf-card p-5 space-y-3.5" data-student-asg-card="' + esc(asg.id) + '">' +
          '<div class="flex flex-wrap items-start justify-between gap-3">' +
            '<div>' +
              '<div class="flex flex-wrap items-center gap-2">' +
                (!isCompleted ? '<span class="tf-badge tf-badge-accent font-semibold">' + esc(tr('st_asg_new')) + '</span>' : '') +
                typeOrDestBadge +
                (asg.targetStudentId === currentSession.userId
                  ? '<span class="tf-badge tf-badge-sov font-medium">' + esc(tr('st_asg_personal')) + '</span>'
                  : (asg.targetLabel ? '<span class="tf-badge">' + esc(asg.targetLabel) + '</span>' : '')) +
                (asg.focus ? '<span class="tf-badge">' + esc(asg.focus) + '</span>' : '') +
                '<span class="text-xs text-[#71717A]">' + esc(asg.curriculumRef) + '</span>' +
              '</div>' +
              '<h2 class="text-[16px] font-semibold text-[#18181B] mt-1.5">' + esc(isKk() && asg.titleKz ? asg.titleKz : asg.title) + '</h2>' +
              (asg.titleKz && !isKk() ? '<div class="text-xs text-[#52525B]">' + esc(asg.titleKz) + '</div>' : '') +
            '</div>' +
            '<div class="flex items-center gap-2 shrink-0">' +
              (isCompleted
                ? '<span class="tf-badge tf-badge-ok font-medium">' + esc(tr('st_asg_done')) + '</span>' +
                  gradePillHtml(global.TilFlowStore.getEffectiveGrade(latestForAsg), false)
                : '<span class="tf-badge">' + esc(tr('st_asg_pending')) + '</span>') +
              '<span class="text-xs text-[#71717A]">' + esc(asg.dueDate) + '</span>' +
            '</div>' +
          '</div>' +

          '<p class="text-[13.5px] text-[#52525B] leading-relaxed">' + esc(asg.description) + '</p>' +

          (asg.keywords && asg.keywords.length
            ? '<div class="flex flex-wrap items-center gap-1.5">' +
                '<span class="text-xs text-[#71717A] mr-1">Опорные слова:</span>' +
                asg.keywords.map(function (kw) {
                  return '<span class="px-2 py-0.5 text-xs rounded bg-[#F7F7F5] border border-[#E4E4E7] text-[#18181B]">' + esc(kw) + '</span>';
                }).join('') +
              '</div>'
            : '') +

          (latestForAsg
            ? '<div class="tf-card-subtle p-3.5 space-y-2">' +
                '<div class="flex items-center justify-between text-xs text-[#71717A]">' +
                  '<span>Ваш сданный ответ (' + formatTime(latestForAsg.createdAt) + ')</span>' +
                  '<span>Ошибок: ' + (latestForAsg.errors ? latestForAsg.errors.length : 0) + '</span>' +
                '</div>' +
                '<div class="text-[13.5px] text-[#18181B] leading-[1.75]">' +
                  global.TilFlowAnalyzer.renderHighlightedText(latestForAsg.text, latestForAsg.errors) +
                '</div>' +
                (latestForAsg.teacherComment
                  ? '<div class="text-xs text-[#0F766E] pt-1.5 border-t border-[#E4E4E7]"><strong>Комментарий учителя:</strong> ' + esc(latestForAsg.teacherComment) + '</div>'
                  : '') +
              '</div>'
            : '') +

          '<div class="flex flex-wrap items-center gap-2 pt-1">' +
            (isRouteAsg
              ? '<button type="button" data-open-in-route="' + esc(asg.id) + '" class="tf-btn-primary !text-xs !py-2 !px-3.5">' +
                  '<i data-lucide="map-pin" class="w-3.5 h-3.5"></i>' +
                  '<span>' + esc(tr('dest_do_on_map')) + '</span>' +
                '</button>'
              : '<button type="button" data-open-in-practice="' + esc(asg.id) + '" class="tf-btn-primary !text-xs !py-2 !px-3.5">' +
                  '<i data-lucide="' + (ctaIconMap[asgSkill] || 'book-check') + '" class="w-3.5 h-3.5"></i>' +
                  '<span>' + esc(ctaLabelMap[asgSkill] || tr('asg_open_grammar')) + '</span>' +
                '</button>') +
            '<button type="button" data-toggle-work="' + esc(asg.id) + '" class="tf-btn-secondary !text-xs !py-2 !px-3.5">' +
              '<i data-lucide="mic" class="w-3.5 h-3.5"></i>' +
              '<span>' + esc(isWorkOpen ? tr('st_asg_hide') : (isCompleted ? tr('st_asg_redo') : tr('st_asg_do'))) + '</span>' +
            '</button>' +
          '</div>' +

          (isWorkOpen
            ? '<div class="pt-3.5 border-t border-[#E4E4E7] space-y-3">' +
                '<div class="flex flex-wrap items-center justify-between gap-2">' +
                  '<button type="button" id="btnAsgVoiceToggle" ' + (isTranscribing ? 'disabled ' : '') +
                  'class="' + (isRecording ? 'tf-btn-secondary !border-[#DC2626] !text-[#DC2626]' : 'tf-btn-secondary') + ' !text-xs !py-1.5 !px-3">' +
                    '<i data-lucide="' + (isRecording ? 'square' : 'mic') + '" class="w-3.5 h-3.5"></i>' +
                    '<span>' + (isRecording ? 'Остановить запись' : (isTranscribing ? 'Расшифровка...' : 'Ответить голосом')) + '</span>' +
                  '</button>' +
                  '<label class="inline-flex items-center gap-1.5 text-xs text-[#52525B] cursor-pointer">' +
                    '<input type="checkbox" id="chkAsgAutoStop" class="rounded border-[#D4D4D8] accent-[#0F766E]"' + (assignmentAutoStop ? ' checked' : '') + ' />' +
                    '<span>Авто-остановка по паузе</span>' +
                  '</label>' +
                '</div>' +
                (assignmentVoiceStatus || assignmentVoiceError
                  ? '<div class="flex flex-wrap items-center justify-between gap-2 text-xs ' + (assignmentVoiceError ? 'text-[#991B1B]' : 'text-[#0F766E]') + '">' +
                      '<span id="asgVoiceStatusText">' + esc(assignmentVoiceError || assignmentVoiceStatus) + '</span>' +
                      '<div class="flex flex-wrap items-center gap-1.5">' +
                        (assignmentVoiceError && global.TilFlowVoice && global.TilFlowVoice.isBrowserSttSupported && global.TilFlowVoice.isBrowserSttSupported()
                          ? '<button type="button" id="btnAsgBrowserSpeech" class="tf-btn-secondary !text-xs !py-1 !px-2 !border-[#0F766E] !text-[#0F766E]">Сказать через браузер</button>'
                          : '') +
                        (canRetry ? '<button type="button" id="btnAsgVoiceRetry" class="tf-btn-secondary !text-xs !py-1 !px-2">' + esc(tr('st_retry_send')) + '</button>' : '') +
                      '</div>' +
                    '</div>'
                  : '') +
                '<div class="flex flex-wrap gap-1">' + kzBar + '</div>' +
                '<textarea id="asgWorkTextarea" rows="3" class="tf-textarea" placeholder="Продиктуйте голосом или введите ответ на казахском языке...">' + esc(assignmentDraft) + '</textarea>' +
                (draftAnalysis
                  ? '<div class="rounded-md bg-[#F0FDFA] border border-[#99F6E4] px-3 py-2 text-xs space-y-1">' +
                      '<div class="flex items-center justify-between">' +
                        '<span class="font-semibold text-[#0F766E]">Чистый казахский (7 класс) · ' + esc(draftAnalysis.speech_mode) + '</span>' +
                        '<span class="font-semibold text-[#18181B]">' + draftAnalysis.score + '/100</span>' +
                      '</div>' +
                      '<div class="text-[#18181B]">' + esc(draftAnalysis.cleanKazakh) + '</div>' +
                    '</div>'
                  : '') +
                '<div class="flex justify-end">' +
                  '<button type="button" data-submit-asg="' + esc(asg.id) + '" class="tf-btn-primary !text-xs !py-2 !px-4">' + esc(tr('st_asg_submit')) + '</button>' +
                '</div>' +
              '</div>'
            : '') +
        '</article>'
      );
    }).join('');

    container.innerHTML =
      '<div class="space-y-5">' +
        '<div class="flex flex-wrap items-start justify-between gap-3">' +
          '<div>' +
            '<div class="text-xs font-medium text-[#0F766E]">' + esc(isKk() ? 'Мұғалім: ' : 'Учитель: ') + esc(state.teacher.name) + '</div>' +
            '<h1 class="text-[22px] font-bold tracking-[-0.02em] text-[#18181B] mt-0.5">' + esc(tr('st_asg_title')) + '</h1>' +
          '</div>' +
          '<span class="tf-badge">' + esc(tr('st_asg_done')) + ': ' + visibleAssignments.filter(function (a) { return stats.completedAssignmentIds[a.id]; }).length + ' / ' + visibleAssignments.length + '</span>' +
        '</div>' +
        '<div class="space-y-4">' + (cardsHtml || '<div class="tf-card p-6 text-sm text-[#52525B]">—</div>') + '</div>' +
      '</div>';

    container.querySelectorAll('[data-open-in-route]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activateAssignmentOnMap(btn.getAttribute('data-open-in-route'));
      });
    });

    container.querySelectorAll('[data-open-in-practice]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var asgId = btn.getAttribute('data-open-in-practice');
        var asgObj = global.TilFlowStore.getAssignmentById(asgId);
        var skill = asgObj ? global.TilFlowStore.normalizeSkillKey(asgObj) : 'grammar';
        if (skill === 'vocabulary') {
          if (global.TilFlowPractice) global.TilFlowPractice.openVocabQuiz(true, asgId);
          activeTab = 'progress';
        } else if (skill === 'communication') {
          activeTab = 'bot';
        } else {
          if (global.TilFlowPractice && asgObj) {
            var targetSection = (asgObj.type === 'pronunciation' || skill === 'speaking') ? 'pronunciation' : skill;
            global.TilFlowPractice.setTarget(targetSection, asgObj.id);
          }
          activeTab = 'practice';
        }
        renderAll();
      });
    });

    container.querySelectorAll('[data-toggle-work]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-toggle-work');
        activeAssignmentWorkId = activeAssignmentWorkId === id ? null : id;
        assignmentDraft = '';
        assignmentVoiceError = '';
        assignmentVoiceStatus = '';
        renderMain();
      });
    });

    var ta = document.getElementById('asgWorkTextarea');
    if (ta) {
      ta.addEventListener('input', function () {
        assignmentDraft = ta.value;
      });
    }

    container.querySelectorAll('[data-asg-kz]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        insertAtCursor(ta, btn.getAttribute('data-asg-kz'));
      });
    });

    var chkAsg = document.getElementById('chkAsgAutoStop');
    if (chkAsg) {
      chkAsg.addEventListener('change', function () {
        assignmentAutoStop = chkAsg.checked;
      });
    }

    var btnAsgVoice = document.getElementById('btnAsgVoiceToggle');
    if (btnAsgVoice) {
      btnAsgVoice.addEventListener('click', function () {
        runVoiceWorkflow({
          statusElId: 'asgVoiceStatusText',
          getAutoStop: function () { return assignmentAutoStop; },
          setStatus: function (s) { assignmentVoiceStatus = s; },
          setError: function (e) { assignmentVoiceError = e; },
          setTimer: function (t) { assignmentTimerInterval = t; },
          rerender: function () { renderMain(); },
          onTranscript: function (text, provider) {
            assignmentDraft = text;
            renderMain();
            global.TilFlowApp.showToast('Речь распознана (' + provider + ').');
          }
        });
      });
    }

    var btnAsgBrowser = document.getElementById('btnAsgBrowserSpeech');
    if (btnAsgBrowser) {
      btnAsgBrowser.addEventListener('click', function () {
        runDirectSpeechWorkflow({
          statusElId: 'asgVoiceStatusText',
          setStatus: function (s) { assignmentVoiceStatus = s; },
          setError: function (e) { assignmentVoiceError = e; },
          rerender: function () { renderMain(); },
          onTranscript: function (text, provider) {
            assignmentDraft = text;
            renderMain();
            global.TilFlowApp.showToast('Речь распознана (' + provider + ').');
          }
        });
      });
    }

    var btnAsgRetry = document.getElementById('btnAsgVoiceRetry');
    if (btnAsgRetry) {
      btnAsgRetry.addEventListener('click', function () {
        runRetryWorkflow({
          setStatus: function (s) { assignmentVoiceStatus = s; },
          setError: function (e) { assignmentVoiceError = e; },
          rerender: function () { renderMain(); },
          onTranscript: function (text) {
            assignmentDraft = text;
            renderMain();
          }
        });
      });
    }

    container.querySelectorAll('[data-submit-asg]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var asgId = btn.getAttribute('data-submit-asg');
        var text = (ta ? ta.value : assignmentDraft).trim();
        if (text.length < 4) {
          global.TilFlowApp.showToast('Введите или продиктуйте ответ перед сдачей.');
          return;
        }
        var asgObj = global.TilFlowStore.getAssignmentById(asgId);
        var asgDest = global.TilFlowStore.normalizeDestination(asgObj && asgObj.destination);
        var analysis = global.TilFlowAnalyzer.analyze(text, asgDest);
        activeAssignmentWorkId = null;
        assignmentDraft = '';
        global.TilFlowStore.addResponse({
          studentId: currentSession.userId,
          assignmentId: asgId,
          responseType: (asgObj && asgObj.type) || 'route',
          skill: asgObj ? global.TilFlowStore.normalizeSkillKey(asgObj) : 'speaking',
          destination: asgDest,
          text: text,
          score: analysis.score,
          auto_grade: analysis.auto_grade,
          speechMode: analysis.speech_mode,
          cleanKazakh: analysis.cleanKazakh,
          errors: analysis.errors,
          xpAward: 25
        });
        global.TilFlowApp.showToast(
          (isKk() ? 'Тапсырма орындалды (' : 'Задание выполнено (') +
          analysis.auto_grade + '/10, +25 XP).'
        );
      });
    });
  }

  /* ===================================================================== */
  /* TAB 4: PROGRESS, TEACHER FEEDBACK, PROFILE EDIT & REFERENCE DICTIONARY */
  /* ===================================================================== */
  function renderProgressTab(container) {
    var state = global.TilFlowStore.getState();
    var student = global.TilFlowStore.getStudentById(currentSession.userId);
    var stats = global.TilFlowStore.getStudentStats(currentSession.userId);
    var myResponses = global.TilFlowStore.getResponsesForStudent(currentSession.userId);
    var metaMap = global.TilFlowAnalyzer.CATEGORY_META;
    var xp = student && typeof student.xp === 'number' ? student.xp : 125;

    var maxErr = Math.max(1, stats.errCounts.case, stats.errCounts.russism, stats.errCounts.sov);
    var errorBarsHtml = ['case', 'russism', 'sov'].map(function (key) {
      var meta = metaMap[key];
      var cnt = stats.errCounts[key];
      var pct = Math.round((cnt / maxErr) * 100);
      return (
        '<div>' +
          '<div class="flex items-center justify-between text-xs mb-1">' +
            '<span class="font-medium text-[#18181B]">' + esc(isKk() ? (meta.kzLabel || meta.label) : meta.label) + '</span>' +
            '<span class="text-[#52525B]">' + cnt + '</span>' +
          '</div>' +
          '<div class="h-2 rounded-full bg-[#F2F2EF] overflow-hidden">' +
            '<div class="h-full rounded-full" style="width: ' + (cnt ? Math.max(10, pct) : 0) + '%; background-color: ' + meta.barColor + ';"></div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var historyHtml = myResponses.map(function (r) {
      var asg = global.TilFlowStore.getAssignmentById(r.assignmentId);
      var modeLabel = r.speechMode || global.TilFlowAnalyzer.analyze(r.text).speech_mode;
      var modeMeta = global.TilFlowAnalyzer.SPEECH_MODE_META[modeLabel] || global.TilFlowAnalyzer.SPEECH_MODE_META['Казахский язык'];
      var effGrade = global.TilFlowStore.getEffectiveGrade(r);
      var isTeacherGraded = r.teacher_grade !== null && r.teacher_grade !== undefined;
      var respSkill = global.TilFlowStore.normalizeSkillKey(r);
      var respSkillMeta = global.TilFlowStore.getSkillMeta(respSkill);
      return (
        '<div class="p-3.5 rounded-lg border border-[#E4E4E7] bg-white space-y-2" data-student-history-resp="' + esc(r.id) + '">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
            '<span class="font-medium text-[#18181B]">' + esc(asg ? (isKk() && asg.titleKz ? asg.titleKz : asg.title) : (r.customTitle || (isKk() ? 'Жауап' : 'Ответ'))) + '</span>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tf-badge ' + respSkillMeta.badgeClass + ' !text-[10.5px] !py-0">' + esc(tr('skill_' + respSkill)) + '</span>' +
              '<span class="tf-badge ' + modeMeta.badgeClass + ' !text-[10.5px] !py-0">' + esc(translateSpeechMode(modeLabel)) + '</span>' +
              '<span class="tf-badge ' + (isTeacherGraded ? 'tf-badge-accent font-semibold' : '') + ' !text-[10.5px] !py-0">' +
                esc(isTeacherGraded ? tr('grade_teacher_badge') : tr('grade_auto_badge')) +
              '</span>' +
              gradePillHtml(effGrade, false) +
              '<span class="text-[#71717A]">' + formatTime(r.createdAt) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="text-[13.5px] leading-[1.75] text-[#18181B]">' +
            global.TilFlowAnalyzer.renderHighlightedText(r.text, r.errors) +
          '</div>' +
          (r.teacherComment
            ? '<div class="text-xs text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4]/80 rounded px-2.5 py-2">' +
                '<strong>' + esc(tr('st_teacher_comment')) + '</strong> ' + esc(r.teacherComment) +
              '</div>'
            : '<div class="text-[11.5px] text-[#71717A]">' +
                esc(isTeacherGraded ? tr('grade_teacher_badge') : tr('grade_auto_badge')) + ': ' + effGrade + '/10 · ' + r.score + '%</div>') +
        '</div>'
      );
    }).join('');

    /* Interactive Reference Dictionary (7th Grade) */
    var fullDict = global.TilFlowAnalyzer.REFERENCE_DICTIONARY || [];
    var categories = ['Все', 'Направление', 'Город и места', 'Транспорт и погода', 'Глаголы и связки'];
    var catKkMap = {
      'Все': 'Барлығы',
      'Направление': 'Бағыт',
      'Город и места': 'Қала және орындар',
      'Транспорт и погода': 'Көлік және ауа райы',
      'Глаголы и связки': 'Етістіктер мен жалғаулар'
    };
    var q = dictSearchQuery.trim().toLowerCase();
    var filteredDict = fullDict.filter(function (entry) {
      var catOk = dictCategoryFilter === 'Все' || entry.category === dictCategoryFilter;
      if (!catOk) return false;
      if (!q) return true;
      return (
        entry.ru.toLowerCase().indexOf(q) !== -1 ||
        entry.kz.toLowerCase().indexOf(q) !== -1 ||
        entry.grammar.toLowerCase().indexOf(q) !== -1
      );
    });

    var dictRowsHtml = filteredDict.slice(0, 35).map(function (item) {
      return (
        '<div class="p-2.5 rounded-lg border border-[#E4E4E7] bg-white flex items-start justify-between gap-2.5">' +
          '<div class="min-w-0">' +
            '<div class="flex flex-wrap items-center gap-1.5 text-xs">' +
              '<span class="text-[#854D0E] line-through decoration-[#CA8A04]/70">' + esc(item.ru) + '</span>' +
              '<span class="text-[#71717A]">→</span>' +
              '<span class="font-semibold text-[13.5px] text-[#0F766E]">' + esc(item.kz) + '</span>' +
            '</div>' +
            '<div class="text-[11px] text-[#71717A] mt-0.5">' + esc(item.category) + ' · ' + esc(item.grammar) + '</div>' +
            '<div class="text-xs text-[#52525B] mt-0.5">«' + esc(item.example) + '»</div>' +
          '</div>' +
          '<button type="button" data-dict-speak="' + esc(item.kz + '. ' + item.example) + '" class="tf-btn-secondary !py-1 !px-2 !text-[11px] shrink-0" title="Озвучить">' +
            '<i data-lucide="volume-2" class="w-3.5 h-3.5 text-[#0F766E]"></i>' +
          '</button>' +
        '</div>'
      );
    }).join('');

    var avgGradeMeta = global.TilFlowAnalyzer.getGrade10Meta(stats.avgGrade10 || 0);
    var skillRows = global.TilFlowStore.getStudentSkillProgress ? global.TilFlowStore.getStudentSkillProgress(currentSession.userId) : [];
    var skillsPanelHtml = skillRows.map(function (sk) {
      var countTxt = sk.count > 0
        ? (sk.count + ' ' + (isKk() ? 'жұмыс' : 'раб.'))
        : tr('prog7_not_started');
      return (
        '<div class="p-3 rounded-lg border border-[#E4E4E7] bg-[#FAFAF9] space-y-2" data-prog-skill-card="' + esc(sk.id) + '">' +
          '<div class="flex items-center justify-between gap-1.5">' +
            '<span class="text-xs font-semibold text-[#18181B]">' + esc(tr('skill_' + sk.id)) + '</span>' +
            (sk.practiced
              ? gradePillHtml(sk.avgGrade10, false)
              : '<span class="tf-badge !text-[10.5px] !py-0">—</span>') +
          '</div>' +
          '<div class="h-1.5 rounded-full bg-[#E4E4E7] overflow-hidden">' +
            '<div class="h-full rounded-full bg-[#0F766E] transition-all" style="width: ' + (sk.practiced ? Math.max(8, sk.avgScore) : 0) + '%;"></div>' +
          '</div>' +
          '<div class="flex items-center justify-between text-[11px] text-[#71717A]">' +
            '<span>' + esc(sk.practiced ? (sk.avgScore + '% · ' + countTxt) : countTxt) + '</span>' +
            '<button type="button" data-jump-skill="' + esc(sk.id) + '" class="text-[#0F766E] font-medium hover:underline">' + esc(tr('prog7_practice_btn')) + ' →</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var isQuizOpen = Boolean(global.TilFlowPractice && global.TilFlowPractice.isVocabQuizOpen && global.TilFlowPractice.isVocabQuizOpen());

    container.innerHTML =
      '<div class="space-y-5">' +
        '<div>' +
          '<div class="text-xs font-medium text-[#0F766E]">' + esc(student ? student.grade + ', ' + student.school : '7 класс') + '</div>' +
          '<h1 class="text-[22px] font-bold tracking-[-0.02em] text-[#18181B] mt-0.5">' + esc(tr('st_prog_title')) + '</h1>' +
        '</div>' +

        /* 4 KPI Cards (including 10-point ФО average) */
        '<div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">' +
          '<div class="tf-card p-4">' +
            '<div class="text-xs text-[#71717A]">' + esc(tr('st_kpi_xp')) + '</div>' +
            '<div class="text-2xl font-bold text-[#0F766E] mt-1">' + xp + '<span class="text-sm font-normal text-[#71717A]"> XP</span></div>' +
          '</div>' +
          '<div class="tf-card p-4" id="studentProgressAvgGradeCard">' +
            '<div class="text-xs text-[#71717A]">' + esc(tr('st_kpi_grade10')) + '</div>' +
            '<div class="mt-1.5 flex items-center gap-2">' +
              (stats.responseCount
                ? '<span class="tf-grade-pill tf-grade-pill-lg ' + avgGradeMeta.className + '" id="studentAvgGrade10Value">' + stats.avgGrade10 + ' / 10</span>'
                : '<span class="text-xl font-bold text-[#71717A]">—</span>') +
            '</div>' +
          '</div>' +
          '<div class="tf-card p-4">' +
            '<div class="text-xs text-[#71717A]">' + esc(tr('st_kpi_accuracy')) + '</div>' +
            '<div class="text-2xl font-bold text-[#18181B] mt-1">' + (stats.responseCount ? stats.avgScore + '%' : '—') + '</div>' +
          '</div>' +
          '<div class="tf-card p-4">' +
            '<div class="text-xs text-[#71717A]">' + esc(tr('st_kpi_done')) + '</div>' +
            '<div class="text-2xl font-bold text-[#18181B] mt-1">' + stats.completedAssignmentCount + '<span class="text-sm font-normal text-[#71717A]"> / ' + state.assignments.length + '</span></div>' +
          '</div>' +
        '</div>' +

        /* Compact 7-Skills Progress Panel */
        '<div class="tf-card p-5 space-y-3" id="studentSevenSkillsPanel">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div>' +
              '<h2 class="text-[15px] font-semibold text-[#18181B]">' + esc(tr('prog7_title')) + '</h2>' +
              '<div class="text-xs text-[#71717A]">' + esc(tr('prog7_sub')) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">' + skillsPanelHtml + '</div>' +
        '</div>' +

        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">' +
          /* Left Column: Profile Edit + Error Profile + History with Teacher Grades & Comments */
          '<div class="lg:col-span-6 space-y-5">' +
            /* Live-Synced Profile Editor */
            '<form id="studentProfileEditForm" class="tf-card p-5 space-y-3">' +
              '<div class="flex items-center justify-between">' +
                '<h2 class="text-[15px] font-semibold text-[#18181B]">' + esc(tr('st_prof_edit')) + '</h2>' +
                '<span class="text-[11px] text-[#0F766E]">' + esc(tr('st_prof_sync')) + '</span>' +
              '</div>' +
              '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
                '<div>' +
                  '<label for="profEditName" class="block text-xs font-medium text-[#52525B] mb-1">' + esc(tr('st_prof_name')) + '</label>' +
                  '<input type="text" id="profEditName" class="tf-input !text-xs" value="' + esc(student ? student.name : currentSession.name) + '" required />' +
                '</div>' +
                '<div>' +
                  '<label for="profEditGrade" class="block text-xs font-medium text-[#52525B] mb-1">' + esc(tr('st_prof_grade')) + '</label>' +
                  '<input type="text" id="profEditGrade" class="tf-input !text-xs" value="' + esc(student ? student.grade : currentSession.grade) + '" required />' +
                '</div>' +
                '<div>' +
                  '<label for="profEditSchool" class="block text-xs font-medium text-[#52525B] mb-1">' + esc(tr('st_prof_school')) + '</label>' +
                  '<input type="text" id="profEditSchool" class="tf-input !text-xs" value="' + esc(student ? student.school : currentSession.school) + '" required />' +
                '</div>' +
                '<div>' +
                  '<label for="profEditCity" class="block text-xs font-medium text-[#52525B] mb-1">' + esc(tr('st_prof_city')) + '</label>' +
                  '<input type="text" id="profEditCity" class="tf-input !text-xs" value="' + esc(student ? student.city : currentSession.city) + '" required />' +
                '</div>' +
              '</div>' +
              '<div class="flex justify-end">' +
                '<button type="submit" class="tf-btn-primary !text-xs !py-1.5 !px-3.5">' +
                  '<i data-lucide="save" class="w-3.5 h-3.5"></i><span>' + esc(tr('st_prof_save')) + '</span>' +
                '</button>' +
              '</div>' +
            '</form>' +

            '<div class="tf-card p-5 space-y-3.5">' +
              '<h2 class="text-[15px] font-semibold text-[#18181B]">' + esc(tr('st_err_profile')) + '</h2>' +
              errorBarsHtml +
            '</div>' +

            '<div class="tf-card p-5 space-y-3">' +
              '<h2 class="text-[15px] font-semibold text-[#18181B]">' + esc(tr('st_history_title')) + ' (' + myResponses.length + ')</h2>' +
              '<div class="space-y-3">' + (historyHtml || '<div class="text-sm text-[#71717A]">—</div>') + '</div>' +
            '</div>' +
          '</div>' +

          /* Right Column: Interactive Reference Dictionary (7th Grade) + Vocab Quiz */
          '<div class="lg:col-span-6 tf-card p-5 space-y-3.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div>' +
                '<h2 class="text-[15px] font-semibold text-[#18181B]">' + esc(tr('st_dict_title')) + '</h2>' +
                '<p class="text-xs text-[#71717A]">' + filteredDict.length + ' / ' + fullDict.length + '</p>' +
              '</div>' +
              '<button type="button" id="btnToggleVocabQuiz" class="tf-btn-primary !text-xs !py-1.5 !px-3">' +
                '<i data-lucide="help-circle" class="w-3.5 h-3.5"></i><span>' + esc(isQuizOpen ? tr('vq_btn_close') : tr('vq_btn_open')) + '</span>' +
              '</button>' +
            '</div>' +

            '<div id="studentVocabQuizSlot"></div>' +

            '<input type="text" id="dictSearchInput" class="tf-input !text-xs" value="' + esc(dictSearchQuery) + '" placeholder="' + esc(tr('st_dict_search')) + '" />' +

            '<div class="flex flex-wrap gap-1.5">' +
              categories.map(function (cat) {
                var act = cat === dictCategoryFilter;
                var label = isKk() ? (catKkMap[cat] || cat) : cat;
                return (
                  '<button type="button" data-dict-cat="' + esc(cat) + '" class="px-2.5 py-1 text-xs rounded-md border ' +
                  (act ? 'bg-[#0F766E] text-white border-[#0F766E] font-medium' : 'bg-white text-[#52525B] border-[#E4E4E7]') +
                  '">' + esc(label) + '</button>'
                );
              }).join('') +
            '</div>' +

            '<div class="space-y-2 overflow-y-auto pr-1" style="max-height: 540px;">' +
              (dictRowsHtml || '<div class="text-xs text-[#71717A] py-4 text-center">По запросу ничего не найдено.</div>') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    if (global.TilFlowPractice && global.TilFlowPractice.renderVocabQuizSection) {
      global.TilFlowPractice.renderVocabQuizSection(document.getElementById('studentVocabQuizSlot'), currentSession);
    }

    var btnToggleVq = document.getElementById('btnToggleVocabQuiz');
    if (btnToggleVq) {
      btnToggleVq.addEventListener('click', function () {
        if (!global.TilFlowPractice) return;
        global.TilFlowPractice.openVocabQuiz(!global.TilFlowPractice.isVocabQuizOpen());
        renderMain();
      });
    }

    container.querySelectorAll('[data-jump-skill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var skId = btn.getAttribute('data-jump-skill');
        if (skId === 'vocabulary') {
          if (global.TilFlowPractice) global.TilFlowPractice.openVocabQuiz(true);
          renderMain();
        } else if (skId === 'communication') {
          activeTab = 'bot';
          renderAll();
        } else if (skId === 'speaking') {
          activeTab = 'route';
          renderAll();
        } else if (global.TilFlowPractice) {
          global.TilFlowPractice.setTarget(skId, '');
          activeTab = 'practice';
          renderAll();
        }
      });
    });

    var profForm = document.getElementById('studentProfileEditForm');
    if (profForm) {
      profForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var updated = global.TilFlowStore.updateStudentProfile(currentSession.userId, {
          name: document.getElementById('profEditName').value,
          grade: document.getElementById('profEditGrade').value,
          school: document.getElementById('profEditSchool').value,
          city: document.getElementById('profEditCity').value
        });
        if (updated) {
          currentSession.name = updated.name;
          currentSession.grade = updated.grade;
          currentSession.school = updated.school;
          currentSession.city = updated.city;
          global.TilFlowApp.showToast('Профиль сохранён и обновлён у учителя.');
        }
      });
    }

    var searchEl = document.getElementById('dictSearchInput');
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        dictSearchQuery = searchEl.value;
        renderMain();
        var nextInput = document.getElementById('dictSearchInput');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
        }
      });
    }

    container.querySelectorAll('[data-dict-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        dictCategoryFilter = btn.getAttribute('data-dict-cat');
        renderMain();
      });
    });

    container.querySelectorAll('[data-dict-speak]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        global.TilFlowAnalyzer.speakKazakh(btn.getAttribute('data-dict-speak'));
      });
    });
  }

  function renderMain() {
    var tabRouteEl = document.getElementById('studentTabRoute');
    var tabDynEl = document.getElementById('studentTabDynamic');
    if (!tabRouteEl || !tabDynEl || !currentSession) return;

    if (activeTab === 'route') {
      tabRouteEl.classList.remove('hidden');
      tabDynEl.classList.add('hidden');
      renderRouteTab();
      refreshIcons(tabRouteEl);
    } else {
      tabRouteEl.classList.add('hidden');
      tabDynEl.classList.remove('hidden');
      if (activeTab === 'bot') {
        renderBotTab(tabDynEl);
      } else if (activeTab === 'assignments') {
        renderAssignmentsTab(tabDynEl);
      } else if (activeTab === 'practice') {
        if (global.TilFlowPractice) {
          global.TilFlowPractice.renderTab(tabDynEl, currentSession);
        }
      } else if (activeTab === 'rating') {
        var curStu = global.TilFlowStore.getStudentById(currentSession.userId);
        if (global.TilFlowLeaderboard) {
          global.TilFlowLeaderboard.render(tabDynEl, {
            role: 'student',
            currentStudentId: currentSession.userId,
            defaultCity: (curStu && curStu.city) || currentSession.city || 'Атырау',
            defaultSchool: (curStu && curStu.school) || currentSession.school || 'Школа-гимназия №17'
          });
        }
      } else {
        renderProgressTab(tabDynEl);
      }
      refreshIcons(tabDynEl);
    }
  }

  function renderAll() {
    if (!currentSession) return;
    renderProfileCard();
    updateSidebarState();
    if (global.TilFlowPractice && typeof global.TilFlowPractice.renderProverbBanner === 'function') {
      global.TilFlowPractice.renderProverbBanner(currentSession);
      refreshIcons(document.getElementById('studentProverbBanner'));
    }
    renderMain();
  }

  function bindSidebarOnce() {
    var screen = document.getElementById('screenStudent');
    if (!screen || screen.dataset.bound === '1') return;
    screen.dataset.bound = '1';

    screen.querySelectorAll('[data-student-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tab = btn.getAttribute('data-student-tab');
        if (tab && tab !== activeTab) {
          activeTab = tab;
          renderAll();
        }
      });
    });
  }

  function mount(session) {
    currentSession = session;
    activeTab = 'route';
    activeDestination = null;
    isCustomAssignmentMode = false;
    bindSidebarOnce();
    renderAll();
  }

  function unmount() {
    clearVoiceTimers();
    if (global.TilFlowVoice && global.TilFlowVoice.getState() === 'recording') {
      global.TilFlowVoice.stopRecording();
    }
    currentSession = null;
    activeDestination = null;
    isCustomAssignmentMode = false;
    if (global.TilFlowMap) global.TilFlowMap.destroy();
  }

  function onStoreUpdate(meta) {
    if (!currentSession) return;
    renderAll();
    if (meta && meta.isRemote) {
      var statusEl = document.getElementById('studentSyncStatus');
      if (statusEl) {
        statusEl.innerHTML =
          '<span class="tf-sync-dot"></span>' +
          '<span class="truncate">Обновлено в ' + formatTime(new Date().toISOString()) + '</span>';
      }
    }
  }

  global.TilFlowStudent = {
    mount: mount,
    unmount: unmount,
    rerender: renderAll,
    onStoreUpdate: onStoreUpdate
  };
})(window);
