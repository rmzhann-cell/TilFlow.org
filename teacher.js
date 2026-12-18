/* TilFlow — Complete 4-Tab Teacher Cabinet (#screenTeacher only, 100% Teacher UI) */
(function (global) {
  'use strict';

  var DASH_CATEGORIES = [
    {
      key: 'case',
      label: 'Падежи',
      kzLabel: 'Септіктер мен изафет',
      barColor: '#DC2626',
      badgeClass: 'tf-badge-case',
      drillTitle: 'Падежи маршрута (Шығыс, Барыс, Жатыс)',
      drillTask: 'Разобрать 3 частые ошибки окончания (-тен, -ға, -да) и изафета («бағдаршамның жанында»).'
    },
    {
      key: 'russism',
      label: 'Русские заимствования в речи',
      kzLabel: 'Орыс тілінен енген сөздер',
      barColor: '#CA8A04',
      badgeClass: 'tf-badge-russism',
      drillTitle: 'Замена русских заимствований на грамотный казахский 7 класса',
      drillTask: 'Быстрая замена: «прямо → түзу», «светофор → бағдаршам», «направо → оңға», «остановка → аялдама», «гололёд → көктайғақ».'
    },
    {
      key: 'sov',
      label: 'Порядок слов SOV',
      kzLabel: 'Сөз тәртібі (SOV)',
      barColor: '#2563EB',
      badgeClass: 'tf-badge-sov',
      drillTitle: 'Глагол-сказуемое в конце предложения (SOV)',
      drillTask: 'Перестроить 3 фразы с нарушенным порядком («барамын кітапханаға» → «кітапханаға барамын»).'
    },
    {
      key: 'landmarks',
      label: 'Пропуск ориентиров',
      kzLabel: 'Бағыттың толықтығы',
      barColor: '#0F766E',
      badgeClass: 'tf-badge-accent',
      drillTitle: 'Полнота маршрута: Старт → Ориентиры → Цель',
      drillTask: 'Проверить наличие 3 опорных точек в ответе: откуда выходим (мектептен), ориентиры (көше, бағдаршам, саябақ), цель (кітапханаға).'
    }
  ];

  var BOT_SCENARIO_LABELS = {
    route: 'Дорога до библиотеки',
    library: 'В библиотеке',
    weather: 'Погода и транспорт',
    free: 'Свободная тема'
  };

  var currentSession = null;
  var activeTab = 'dashboard';
  var selectedSchool = 'all';
  var selectedGrade = 'all';
  var activeDashCategory = 'all'; // 'all' | 'case' | 'russism' | 'sov' | 'landmarks'
  var studentSearch = '';
  var selectedStudentId = null;
  var showAddStudentForm = false;
  var showApiKeyPlain = false;
  var confirmResetArmed = false;
  var asgDestPresetKey = 'library';
  var asgDestRuVal = 'Библиотека';
  var asgDestKkVal = 'Кітапхана';
  var newAsgSkill = 'speaking'; // 7 skills: listening | speaking | reading | writing | grammar | vocabulary | communication
  var newAsgSpeakMode = 'route'; // 'route' | 'pronunciation'
  var detailSkillFilter = 'all';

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

  function catLabel(cat) {
    if (!cat) return '';
    return isKk() ? (cat.kzLabel || cat.label) : cat.label;
  }

  function translateSpeechMode(mode) {
    if (!isKk()) return mode;
    if (mode === 'Казахский язык') return 'Қазақ тілі';
    if (mode === 'Смешанная речь (KZ / RU)') return 'Аралас сөйлеу (KZ / RU)';
    if (mode === 'Русский язык') return 'Орыс тілі';
    return mode;
  }

  function gradePillHtml(grade10, isLarge) {
    if (grade10 === null || grade10 === undefined || isNaN(Number(grade10))) {
      return '<span class="text-xs text-[#71717A]">—</span>';
    }
    var g = Number(grade10);
    var meta = global.TilFlowAnalyzer && global.TilFlowAnalyzer.getGrade10Meta
      ? global.TilFlowAnalyzer.getGrade10Meta(g)
      : { className: g >= 8 ? 'tf-grade-high' : (g >= 5 ? 'tf-grade-mid' : 'tf-grade-low') };
    return '<span class="tf-grade-pill ' + (isLarge ? 'tf-grade-pill-lg ' : '') + meta.className + '">' + g + ' / 10</span>';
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

  function refreshIcons(rootEl) {
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      global.lucide.createIcons(rootEl ? { nodes: [rootEl] } : undefined);
    }
  }

  /* ===================================================================== */
  /* GLOBAL SCOPE FILTERING & ANALYTICS                                    */
  /* ===================================================================== */
  function getEnrichedResponse(resp) {
    var analyzed = global.TilFlowAnalyzer.analyze(resp.text || '');
    var speechMode = resp.speechMode || analyzed.speech_mode;
    var errors = Array.isArray(resp.errors) && resp.errors.length ? resp.errors : analyzed.errors;
    var completeness = analyzed.completeness;
    var missingLandmarks = !completeness.hasStart || !completeness.hasLandmarks || !completeness.hasGoal;

    var hasCase = errors.some(function (e) { return e.type === 'case'; });
    var hasRussism = errors.some(function (e) { return e.type === 'russism'; });
    var hasSov = errors.some(function (e) { return e.type === 'sov'; });
    var isMixed = speechMode === 'Смешанная речь (KZ / RU)' || hasRussism;

    return {
      resp: resp,
      errors: errors,
      speechMode: speechMode,
      completeness: completeness,
      missingLandmarks: missingLandmarks,
      hasCase: hasCase,
      hasRussism: hasRussism,
      hasSov: hasSov,
      isMixed: isMixed
    };
  }

  function getScopedData() {
    var state = global.TilFlowStore.getState();

    var scopedStudents = state.students.filter(function (stu) {
      var schoolOk = selectedSchool === 'all' || stu.school === selectedSchool;
      var gradeOk = selectedGrade === 'all' || stu.grade === selectedGrade;
      return schoolOk && gradeOk;
    });

    var allowedIds = {};
    scopedStudents.forEach(function (s) { allowedIds[s.id] = s; });

    var scopedResponses = global.TilFlowStore.getAllResponsesSorted()
      .filter(function (r) { return Boolean(allowedIds[r.studentId]); })
      .map(getEnrichedResponse);

    var catCounts = { case: 0, russism: 0, sov: 0, landmarks: 0 };
    var mixedCount = 0;
    var scoreSum = 0;

    scopedResponses.forEach(function (item) {
      scoreSum += Number(item.resp.score || 0);
      if (item.isMixed) mixedCount += 1;
      item.errors.forEach(function (e) {
        if (catCounts[e.type] !== undefined) catCounts[e.type] += 1;
      });
      if (item.missingLandmarks) {
        catCounts.landmarks += 1;
      }
    });

    var avgAccuracy = scopedResponses.length ? Math.round(scoreSum / scopedResponses.length) : 0;
    var savedMinutes = scopedResponses.length * 3;
    var mixedPercent = scopedResponses.length ? Math.round((mixedCount / scopedResponses.length) * 100) : 0;

    var rankedCategories = DASH_CATEGORIES.map(function (c) {
      return Object.assign({}, c, { count: catCounts[c.key] || 0 });
    }).sort(function (a, b) { return b.count - a.count; });

    return {
      state: state,
      students: scopedStudents,
      studentMap: allowedIds,
      responses: scopedResponses,
      catCounts: catCounts,
      rankedCategories: rankedCategories,
      avgAccuracy: avgAccuracy,
      savedMinutes: savedMinutes,
      mixedPercent: mixedPercent
    };
  }

  function renderProfileCard() {
    var el = document.getElementById('teacherProfileCard');
    if (!el || !currentSession) return;

    var initials = currentSession.name
      .split(' ')
      .slice(0, 2)
      .map(function (w) { return w.charAt(0).toUpperCase(); })
      .join('');

    el.innerHTML =
      '<div class="flex items-start gap-2.5">' +
        '<div class="w-9 h-9 rounded-lg bg-[#F2F2EF] border border-[#E4E4E7] text-[#18181B] text-xs font-semibold flex items-center justify-center shrink-0">' +
          esc(initials) +
        '</div>' +
        '<div class="min-w-0 flex-1">' +
          '<div class="text-[13.5px] font-semibold text-[#18181B] truncate">' + esc(currentSession.name) + '</div>' +
          '<div class="text-[11.5px] text-[#52525B] truncate">' + esc(currentSession.subject || 'Казахский язык · 7 классы') + '</div>' +
          '<div class="text-[11px] text-[#71717A] truncate">' + esc(currentSession.school) + ', ' + esc(currentSession.city) + '</div>' +
        '</div>' +
      '</div>';
  }

  function renderTopFilters(scoped) {
    var state = scoped.state;
    var schoolSel = document.getElementById('teacherFilterSchool');
    var gradeSel = document.getElementById('teacherFilterGrade');
    var summaryEl = document.getElementById('teacherScopeSummary');

    /* Dynamic list of schools collected live from store.js */
    var schoolsMap = {};
    state.students.forEach(function (stu) {
      if (stu.school && !schoolsMap[stu.school]) {
        schoolsMap[stu.school] = stu.city || '';
      }
    });
    var schoolNames = Object.keys(schoolsMap).sort();

    if (selectedSchool !== 'all' && !schoolsMap[selectedSchool]) {
      selectedSchool = 'all';
    }

    if (schoolSel) {
      schoolSel.innerHTML =
        '<option value="all"' + (selectedSchool === 'all' ? ' selected' : '') + '>' + esc(tr('tc_all_schools')) + '</option>' +
        schoolNames.map(function (name) {
          var citySuffix = schoolsMap[name] ? ' (' + schoolsMap[name] + ')' : '';
          return '<option value="' + esc(name) + '"' + (selectedSchool === name ? ' selected' : '') + '>' + esc(name + citySuffix) + '</option>';
        }).join('');
    }

    var baseGrades = ['7 «А»', '7 «Б»', '7 «В»', '7 «Г»'];
    state.students.forEach(function (stu) {
      if (stu.grade && baseGrades.indexOf(stu.grade) === -1) {
        baseGrades.push(stu.grade);
      }
    });

    if (gradeSel) {
      gradeSel.innerHTML =
        '<option value="all"' + (selectedGrade === 'all' ? ' selected' : '') + '>' + esc(tr('tc_all_grades')) + '</option>' +
        baseGrades.map(function (g) {
          return '<option value="' + esc(g) + '"' + (selectedGrade === g ? ' selected' : '') + '>' + esc(g) + '</option>';
        }).join('');
    }

    if (summaryEl) {
      summaryEl.textContent = isKk()
        ? (scoped.students.length + ' оқ. · ' + scoped.responses.length + ' жауап')
        : (scoped.students.length + ' уч. · ' + scoped.responses.length + ' отв.');
    }
  }

  function updateSidebarState(scoped) {
    var respBadge = document.getElementById('teacherResponseCountBadge');
    var stuBadge = document.getElementById('teacherStudentCountBadge');
    if (respBadge) respBadge.textContent = String(scoped.responses.length);
    if (stuBadge) stuBadge.textContent = String(scoped.students.length);

    document.querySelectorAll('[data-teacher-tab]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-teacher-tab') === activeTab);
    });
  }

  /* ===================================================================== */
  /* TAB 1: DASHBOARD, LIVE EVENT FEED & 4-CATEGORY INTERACTIVE QUOTES     */
  /* ===================================================================== */
  function renderDashboardTab(container, scoped) {
    var topDifficulty = scoped.rankedCategories[0];
    var totalCatHits = Math.max(
      1,
      scoped.catCounts.case + scoped.catCounts.russism + scoped.catCounts.sov + scoped.catCounts.landmarks
    );

    /* Live activity feed (from store.events) */
    var allEvents = (scoped.state.events || []).slice(0, 6);
    var eventsHtml = allEvents.map(function (ev) {
      var ageMs = Date.now() - new Date(ev.timestamp).getTime();
      var showJustNow = Boolean(ev.isFresh) || ageMs < 5 * 60000;
      return (
        '<div class="flex flex-wrap items-center justify-between gap-2 py-2 px-3 rounded-md bg-[#FAFAF9] border border-[#E4E4E7] text-xs">' +
          '<div class="flex flex-wrap items-center gap-2 min-w-0">' +
            (showJustNow
              ? '<span class="tf-badge tf-badge-accent !text-[10.5px] !py-0 font-semibold">' + esc(tr('tc_just_now')) + '</span>'
              : '<span class="text-[11px] text-[#71717A] shrink-0">' + formatTime(ev.timestamp) + '</span>') +
            '<span class="font-medium text-[#18181B]">' + esc(ev.title) + '</span>' +
            (ev.detail ? '<span class="text-[#52525B]">· ' + esc(ev.detail) + '</span>' : '') +
          '</div>' +
          (ev.studentId
            ? '<button type="button" data-jump-student="' + esc(ev.studentId) + '" class="text-[#0F766E] hover:underline font-medium shrink-0">' + esc(tr('tc_card_link')) + '</button>'
            : '') +
        '</div>'
      );
    }).join('');

    /* Interactive 4-Category Bars */
    var barsHtml = DASH_CATEGORIES.map(function (cat) {
      var cnt = scoped.catCounts[cat.key] || 0;
      var pct = Math.round((cnt / totalCatHits) * 100);
      var isSelected = activeDashCategory === cat.key;
      return (
        '<button type="button" data-dash-cat="' + (isSelected ? 'all' : cat.key) + '" ' +
        'class="w-full text-left p-3.5 rounded-lg border transition-colors ' +
        (isSelected ? 'bg-[#F0FDFA] border-[#0F766E]' : 'bg-white border-[#E4E4E7] hover:border-[#D4D4D8]') +
        '">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<span class="text-[13.5px] font-semibold text-[#18181B]">' + esc(catLabel(cat)) + '</span>' +
            '<span class="tf-badge ' + cat.badgeClass + ' !text-[11px] !py-0 font-semibold">' + cnt + ' · ' + pct + '%</span>' +
          '</div>' +
          '<div class="text-[11.5px] text-[#71717A] mt-0.5">' + esc(isKk() ? cat.label : cat.kzLabel) + '</div>' +
          '<div class="mt-2 h-2 rounded-full bg-[#F2F2EF] overflow-hidden">' +
            '<div class="h-full rounded-full transition-all" style="width: ' + (cnt ? Math.max(8, pct) : 0) + '%; background-color: ' + cat.barColor + ';"></div>' +
          '</div>' +
        '</button>'
      );
    }).join('');

    /* Right-side Filtered Highlighted Quotes */
    var matchingQuotes = scoped.responses.filter(function (item) {
      if (activeDashCategory === 'all') return true;
      if (activeDashCategory === 'case') return item.hasCase;
      if (activeDashCategory === 'russism') return item.hasRussism;
      if (activeDashCategory === 'sov') return item.hasSov;
      if (activeDashCategory === 'landmarks') return item.missingLandmarks;
      return true;
    });

    var activeCatObj = DASH_CATEGORIES.find(function (c) { return c.key === activeDashCategory; });
    var metaMap = global.TilFlowAnalyzer.CATEGORY_META;

    var quotesHtml = matchingQuotes.map(function (item) {
      var r = item.resp;
      var stu = scoped.studentMap[r.studentId] || global.TilFlowStore.getStudentById(r.studentId);
      var modeMeta = global.TilFlowAnalyzer.SPEECH_MODE_META[item.speechMode] || global.TilFlowAnalyzer.SPEECH_MODE_META['Казахский язык'];

      var issueChips = item.errors.map(function (e) {
        var m = metaMap[e.type] || metaMap.case;
        return '<span class="tf-badge ' + m.badgeClass + ' !text-[11px]">' + esc(m.shortLabel) + ': «' + esc(e.fragment) + '» → ' + esc(e.suggestion) + '</span>';
      });

      if (item.missingLandmarks) {
        var missingParts = [];
        if (!item.completeness.hasStart) missingParts.push('нет старта');
        if (!item.completeness.hasLandmarks) missingParts.push('нет ориентиров');
        if (!item.completeness.hasGoal) missingParts.push('нет цели');
        issueChips.push('<span class="tf-badge tf-badge-accent !text-[11px]">Ориентиры: ' + esc(missingParts.join(', ')) + '</span>');
      }

      if (!issueChips.length) {
        issueChips.push('<span class="tf-badge tf-badge-ok !text-[11px]">Эталон · 0 ошибок</span>');
      }

      return (
        '<article class="p-4 rounded-lg border border-[#E4E4E7] bg-white space-y-2.5">' +
          '<div class="flex flex-wrap items-start justify-between gap-2">' +
            '<div>' +
              '<div class="flex flex-wrap items-center gap-2">' +
                '<span class="text-[14px] font-semibold text-[#18181B]">' + esc(stu ? stu.name : 'Ученик') + '</span>' +
                '<span class="text-xs text-[#52525B]">' + esc(stu ? stu.grade + ' · ' + stu.school + ', ' + stu.city : '') + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tf-badge ' + modeMeta.badgeClass + ' !text-[10.5px] !py-0">' + esc(translateSpeechMode(item.speechMode)) + '</span>' +
              gradePillHtml(global.TilFlowStore.getEffectiveGrade(r), false) +
              (r.teacher_grade !== null && r.teacher_grade !== undefined
                ? '<span class="tf-badge tf-badge-accent !text-[10px] !py-0">' + esc(tr('grade_teacher_badge')) + '</span>'
                : '') +
              '<span class="text-[11px] text-[#71717A]">' + r.score + '%</span>' +
            '</div>' +
          '</div>' +

          '<blockquote class="p-3 rounded-md bg-[#FAFAF9] border border-[#E4E4E7] text-[13.5px] leading-[1.8] text-[#18181B] m-0">' +
            global.TilFlowAnalyzer.renderHighlightedText(r.text, item.errors) +
          '</blockquote>' +

          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div class="flex flex-wrap gap-1.5">' + issueChips.join('') + '</div>' +
            '<button type="button" data-jump-student="' + esc(r.studentId) + '" class="tf-btn-secondary !text-[11.5px] !py-1 !px-2.5 shrink-0 hover:!border-[#0F766E] hover:!text-[#0F766E]">' +
              esc(tr('tc_rate_in_journal')) +
            '</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    container.innerHTML =
      '<div class="space-y-5">' +
        '<div>' +
          '<div class="text-xs font-medium text-[#0F766E]">' + esc(tr('tc_dash_eyebrow')) + '</div>' +
          '<h1 class="text-[22px] font-bold tracking-[-0.02em] text-[#18181B] mt-0.5">' + esc(tr('tc_dash_title')) + '</h1>' +
        '</div>' +

        /* 4 KPI Cards */
        '<div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">' +
          '<div class="tf-card p-4">' +
            '<div class="text-xs text-[#71717A]">' + esc(tr('tc_kpi_checked')) + '</div>' +
            '<div class="text-2xl font-bold text-[#18181B] mt-1" id="kpiResponseCount">' + scoped.responses.length + '</div>' +
            '<div class="text-[11px] text-[#71717A] mt-0.5">' + esc(tr('tc_kpi_checked_sub')) + '</div>' +
          '</div>' +
          '<div class="tf-card p-4">' +
            '<div class="text-xs text-[#71717A]">' + esc(tr('tc_kpi_acc')) + '</div>' +
            '<div class="text-2xl font-bold text-[#0F766E] mt-1">' + scoped.avgAccuracy + '%</div>' +
            '<div class="text-[11px] text-[#71717A] mt-0.5">' + esc(tr('tc_kpi_acc_sub')) + '</div>' +
          '</div>' +
          '<div class="tf-card p-4">' +
            '<div class="text-xs text-[#71717A]">' + esc(tr('tc_kpi_time')) + '</div>' +
            '<div class="text-2xl font-bold text-[#18181B] mt-1">' + scoped.savedMinutes + ' мин</div>' +
            '<div class="text-[11px] text-[#71717A] mt-0.5">' + scoped.responses.length + ' × 3 мин</div>' +
          '</div>' +
          '<div class="tf-card p-4">' +
            '<div class="text-xs text-[#71717A]">' + esc(tr('tc_kpi_diff')) + '</div>' +
            '<div class="text-[14.5px] font-semibold text-[#18181B] mt-1.5 truncate">' +
              (topDifficulty && topDifficulty.count > 0 ? esc(catLabel(topDifficulty)) : '—') +
            '</div>' +
            '<div class="text-[11.5px] text-[#854D0E] font-medium mt-0.5">' + esc(tr('tc_mixed_share')) + ': ' + scoped.mixedPercent + '%</div>' +
          '</div>' +
        '</div>' +

        /* Live Activity Events Feed */
        '<div class="tf-card p-4 space-y-2.5" id="teacherLiveEventsCard">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<h2 class="text-[14.5px] font-semibold text-[#18181B]">' + esc(tr('tc_events_title')) + '</h2>' +
            '<span class="text-xs text-[#71717A]">' + esc(tr('tc_events_sub')) + '</span>' +
          '</div>' +
          '<div class="space-y-1.5">' +
            (eventsHtml || '<div class="text-xs text-[#71717A]">—</div>') +
          '</div>' +
        '</div>' +

        /* 4 Interactive Error Bars (Left) + Filtered Highlighted Student Quotes (Right) */
        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">' +
          '<div class="lg:col-span-5 tf-card p-5 space-y-3">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<h2 class="text-[15px] font-semibold text-[#18181B]">' + esc(tr('tc_cats_title')) + '</h2>' +
              (activeDashCategory !== 'all'
                ? '<button type="button" data-dash-cat="all" class="text-xs text-[#0F766E] hover:underline font-medium">' + esc(tr('tc_show_all')) + '</button>'
                : '<span class="text-[11px] text-[#71717A]">' + esc(tr('tc_cats_hint')) + '</span>') +
            '</div>' +
            '<div class="space-y-2.5">' + barsHtml + '</div>' +
          '</div>' +

          '<div class="lg:col-span-7 tf-card p-5 space-y-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div>' +
                '<h2 class="text-[15px] font-semibold text-[#18181B]">' +
                  (activeCatObj ? esc(tr('tc_quotes_title')) + ' · ' + esc(catLabel(activeCatObj)) : esc(tr('tc_quotes_title'))) +
                '</h2>' +
                '<p class="text-xs text-[#71717A]">' + matchingQuotes.length + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="space-y-3">' +
              (quotesHtml || '<div class="text-sm text-[#71717A] py-4 text-center">—</div>') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    container.querySelectorAll('[data-dash-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeDashCategory = btn.getAttribute('data-dash-cat');
        renderMain();
      });
    });

    container.querySelectorAll('[data-jump-student]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedStudentId = btn.getAttribute('data-jump-student');
        activeTab = 'students';
        renderAll();
      });
    });
  }

  /* ===================================================================== */
  /* TAB 2: STUDENTS & JOURNAL (WITH MIRZHAN + BOT CHATS + COMMENT FORM)   */
  /* ===================================================================== */
  function renderStudentsTab(container, scoped) {
    var filteredStudents = scoped.students.filter(function (stu) {
      if (!studentSearch) return true;
      var q = studentSearch.toLowerCase();
      return (
        stu.name.toLowerCase().indexOf(q) !== -1 ||
        stu.city.toLowerCase().indexOf(q) !== -1 ||
        stu.school.toLowerCase().indexOf(q) !== -1 ||
        stu.grade.toLowerCase().indexOf(q) !== -1
      );
    });

    /* Keep Миржан prominently at top of the table when present in scope */
    filteredStudents.sort(function (a, b) {
      if (a.id === 'stu_mirzhan') return -1;
      if (b.id === 'stu_mirzhan') return 1;
      return 0;
    });

    var rowsHtml = filteredStudents.map(function (stu) {
      var stats = global.TilFlowStore.getStudentStats(stu.id);
      var stuResps = global.TilFlowStore.getResponsesForStudent(stu.id);
      var latest = stuResps[0] || null;
      var isSelected = selectedStudentId === stu.id;
      var xp = typeof stu.xp === 'number' ? stu.xp : 90;

      return (
        '<tr class="cursor-pointer ' + (isSelected ? 'bg-[#F0FDFA]' : '') + '" data-row-student="' + esc(stu.id) + '">' +
          '<td>' +
            '<div class="flex items-center gap-2">' +
              '<span class="font-medium text-[#18181B]">' + esc(stu.name) + '</span>' +
              (stu.id === 'stu_mirzhan' ? '<span class="tf-badge tf-badge-accent !text-[10px] !py-0">Демо</span>' : '') +
            '</div>' +
            '<div class="text-[11px] text-[#71717A]">' + esc(stu.focusLabel || '') + '</div>' +
          '</td>' +
          '<td>' +
            '<div class="text-[#18181B]">' + esc(stu.school) + '</div>' +
            '<div class="text-[11.5px] text-[#71717A]">' + esc(stu.grade) + ' · ' + esc(stu.city) + '</div>' +
          '</td>' +
          '<td><span class="font-semibold text-[#0F766E]">' + xp + ' XP</span></td>' +
          '<td>' +
            (stats.responseCount
              ? gradePillHtml(stats.avgGrade10, false)
              : '<span class="text-xs text-[#71717A]">—</span>') +
          '</td>' +
          '<td>' +
            (stats.latestGrade10 !== null
              ? '<div class="flex flex-col items-start gap-0.5">' +
                  gradePillHtml(stats.latestGrade10, false) +
                  '<span class="text-[10px] ' + (stats.latestIsTeacherGrade ? 'text-[#0F766E] font-medium' : 'text-[#71717A]') + '">' +
                    esc(stats.latestIsTeacherGrade ? tr('grade_teacher_badge') : tr('grade_auto_badge')) +
                  '</span>' +
                '</div>'
              : '<span class="text-xs text-[#71717A]">—</span>') +
          '</td>' +
          '<td class="max-w-[200px]">' +
            (latest
              ? '<div class="text-xs text-[#18181B] truncate">' + esc(latest.text) + '</div>' +
                '<div class="text-[11px] text-[#71717A]">' + formatTime(latest.createdAt) + ' · ' + latest.score + '%</div>'
              : '<span class="text-xs text-[#71717A]">—</span>') +
          '</td>' +
          '<td class="text-right">' +
            '<button type="button" data-select-student="' + esc(stu.id) + '" class="tf-btn-secondary !text-xs !py-1 !px-2.5">' +
              esc(isSelected ? tr('tc_btn_hide') : tr('tc_btn_open')) +
            '</button>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    /* Expanded Student Card: Responses + 1..10 Grading Picker + Comment + Bot Dialogues */
    var detailHtml = '';
    if (selectedStudentId) {
      var stu = global.TilFlowStore.getStudentById(selectedStudentId);
      var stuResps = global.TilFlowStore.getResponsesForStudent(selectedStudentId);
      var stuStats = global.TilFlowStore.getStudentStats(selectedStudentId);
      var botMessages = global.TilFlowStore.getStudentChat(selectedStudentId);

      if (stu) {
        var stuSkills = global.TilFlowStore.getStudentSkillProgress ? global.TilFlowStore.getStudentSkillProgress(selectedStudentId) : [];
        var filteredResps = detailSkillFilter === 'all'
          ? stuResps
          : stuResps.filter(function (r) { return global.TilFlowStore.normalizeSkillKey(r) === detailSkillFilter; });

        var skillsStripHtml =
          '<button type="button" data-detail-skill="all" class="px-2.5 py-1.5 rounded-md border text-xs transition-colors ' +
          (detailSkillFilter === 'all' ? 'bg-[#0F766E] text-white border-[#0F766E] font-semibold' : 'bg-[#FAFAF9] text-[#52525B] border-[#E4E4E7] hover:border-[#0F766E]') +
          '">' + esc(tr('tc_show_all')) + ' (' + stuResps.length + ')</button>' +
          stuSkills.map(function (sk) {
            var isAct = detailSkillFilter === sk.id;
            return (
              '<button type="button" data-detail-skill="' + esc(sk.id) + '" class="px-2.5 py-1.5 rounded-md border text-xs transition-colors flex items-center gap-1.5 ' +
              (isAct ? 'bg-[#0F766E] text-white border-[#0F766E] font-semibold' : 'bg-[#FAFAF9] text-[#18181B] border-[#E4E4E7] hover:border-[#0F766E]') +
              '">' +
                '<span>' + esc(tr('skill_' + sk.id)) + '</span>' +
                '<span class="' + (isAct ? 'text-white/90' : 'text-[#71717A]') + ' text-[11px]">' +
                  (sk.practiced ? (sk.avgGrade10 + '/10') : '—') +
                '</span>' +
              '</button>'
            );
          }).join('');

        var respsHtml = filteredResps.length
          ? filteredResps.map(function (r) {
              var asg = global.TilFlowStore.getAssignmentById(r.assignmentId);
              var enriched = getEnrichedResponse(r);
              var effGrade = global.TilFlowStore.getEffectiveGrade(r);
              var autoGrade = r.auto_grade != null ? r.auto_grade : global.TilFlowStore.scoreToGrade10(r.score);
              var hasTeacherGrade = r.teacher_grade !== null && r.teacher_grade !== undefined;
              var rSkill = global.TilFlowStore.normalizeSkillKey(r);
              var rSkillMeta = global.TilFlowStore.getSkillMeta(rSkill);

              var pickerBtns = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (num) {
                var sel = num === effGrade;
                return (
                  '<button type="button" class="tf-grade-num-btn' + (sel ? ' is-selected' : '') + '" ' +
                  'data-grade-pick="' + num + '" aria-pressed="' + (sel ? 'true' : 'false') + '">' + num + '</button>'
                );
              }).join('');

              return (
                '<div class="p-4 rounded-lg border border-[#E4E4E7] bg-[#FAFAF9] space-y-2.5" data-teacher-resp-card="' + esc(r.id) + '">' +
                  '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
                    '<div class="flex flex-wrap items-center gap-1.5">' +
                      '<span class="tf-badge ' + rSkillMeta.badgeClass + ' !text-[10.5px] !py-0 font-semibold">' + esc(tr('skill_' + rSkill)) + '</span>' +
                      '<span class="font-semibold text-[#18181B]">' + esc(asg ? (isKk() && asg.titleKz ? asg.titleKz : asg.title) : (r.customTitle || (isKk() ? 'Оқушы жауабы' : 'Ответ ученика'))) + '</span>' +
                      '<span class="tf-badge !text-[10.5px] !py-0">' + esc(translateSpeechMode(enriched.speechMode)) + '</span>' +
                    '</div>' +
                    '<div class="flex flex-wrap items-center gap-1.5">' +
                      '<span class="tf-badge ' + (hasTeacherGrade ? 'tf-badge-accent font-semibold' : '') + ' !text-[10.5px] !py-0">' +
                        esc(hasTeacherGrade ? tr('grade_teacher_badge') : tr('grade_auto_badge')) +
                      '</span>' +
                      gradePillHtml(effGrade, false) +
                      '<span class="text-[#71717A] text-[11px]">(' + (isKk() ? 'Авто' : 'Авто') + ': ' + autoGrade + '/10 · ' + r.score + '%)</span>' +
                    '</div>' +
                  '</div>' +
                  '<div class="p-3 rounded-md bg-white border border-[#E4E4E7] text-[13.5px] leading-[1.8] text-[#18181B]">' +
                    global.TilFlowAnalyzer.renderHighlightedText(r.text, enriched.errors) +
                  '</div>' +
                  '<form class="space-y-2 pt-1" data-student-feedback-form="' + esc(r.id) + '">' +
                    '<div class="flex flex-wrap items-center gap-2">' +
                      '<span class="text-[11.5px] font-medium text-[#52525B]">' + esc(tr('grade_fo_label')) + ' (1–10):</span>' +
                      '<div class="tf-grade-picker">' + pickerBtns + '</div>' +
                      '<input type="hidden" name="grade10" value="' + effGrade + '" />' +
                    '</div>' +
                    '<div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">' +
                      '<input type="text" name="comment" class="tf-input !text-xs !py-1.5 sm:col-span-8" value="' + esc(r.teacherComment || '') + '" placeholder="' + esc(tr('tc_comment_placeholder')) + '" />' +
                      '<button type="submit" class="tf-btn-primary !text-xs !py-1.5 !px-3 sm:col-span-4">' +
                        '<i data-lucide="check" class="w-3.5 h-3.5"></i><span>' + esc(tr('tc_btn_set_grade')) + '</span>' +
                      '</button>' +
                    '</div>' +
                  '</form>' +
                '</div>'
              );
            }).join('')
          : '<div class="text-xs text-[#71717A]">—</div>';

        var chatHtml = botMessages.length
          ? botMessages.slice(-8).map(function (m) {
              var isStu = m.sender === 'student';
              var scLabel = BOT_SCENARIO_LABELS[m.scenario || 'route'] || 'Диалог';
              return (
                '<div class="p-2.5 rounded-md border ' + (isStu ? 'bg-[#F0FDFA] border-[#99F6E4]/80' : 'bg-white border-[#E4E4E7]') + ' text-xs space-y-1">' +
                  '<div class="flex items-center justify-between text-[11px] text-[#71717A]">' +
                    '<span class="font-medium ' + (isStu ? 'text-[#0F766E]' : 'text-[#52525B]') + '">' +
                      (isStu ? esc(stu.name) : 'Бот-собеседник') + ' · ' + esc(scLabel) +
                    '</span>' +
                    '<span>' + formatTime(m.createdAt) + '</span>' +
                  '</div>' +
                  '<div class="text-[#18181B] leading-relaxed">' +
                    (isStu ? global.TilFlowAnalyzer.renderHighlightedText(m.text, m.errors || []) : esc(m.text)) +
                  '</div>' +
                '</div>'
              );
            }).join('')
          : '<div class="text-xs text-[#71717A]">Диалогов с ботом пока нет.</div>';

        detailHtml =
          '<div class="tf-card p-5 space-y-4" id="teacherStudentDetailCard">' +
            '<div class="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#E4E4E7]">' +
              '<div>' +
                '<div class="text-xs text-[#0F766E] font-medium">Карточка ученика · ' + esc(stu.grade) + ' · ' + (stu.xp || 0) + ' XP</div>' +
                '<h2 class="text-[18px] font-semibold text-[#18181B]">' + esc(stu.name) + '</h2>' +
                '<div class="text-xs text-[#52525B]">' + esc(stu.school) + ', ' + esc(stu.city) + '</div>' +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-2">' +
                (stuStats.responseCount ? gradePillHtml(stuStats.avgGrade10, false) : '') +
                '<span class="tf-badge tf-badge-case">' + esc(isKk() ? 'Септік: ' : 'Падежи: ') + stuStats.errCounts.case + '</span>' +
                '<span class="tf-badge tf-badge-russism">' + esc(isKk() ? 'Кірме сөз: ' : 'Заимствования: ') + stuStats.errCounts.russism + '</span>' +
                '<span class="tf-badge tf-badge-sov">SOV: ' + stuStats.errCounts.sov + '</span>' +
                '<button type="button" id="btnCloseStudentDetail" class="p-1.5 rounded-md hover:bg-[#F2F2EF] text-[#71717A]" aria-label="Close">' +
                  '<i data-lucide="x" class="w-4 h-4"></i>' +
                '</button>' +
              '</div>' +
            '</div>' +

            '<div class="space-y-2">' +
              '<div class="text-xs font-medium text-[#52525B]">' + esc(isKk() ? '7 дағды бойынша нәтижелер (сүзгі):' : 'Результаты по всем 7 навыкам (клик — фильтр):') + '</div>' +
              '<div class="flex flex-wrap gap-1.5" id="teacherDetailSkillsStrip">' + skillsStripHtml + '</div>' +
            '</div>' +

            '<div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">' +
              '<div class="lg:col-span-8 space-y-3">' +
                '<h3 class="text-[14px] font-semibold text-[#18181B]">' + esc(tr('tc_detail_resps')) + ' (' + filteredResps.length + ')</h3>' +
                respsHtml +
              '</div>' +
              '<div class="lg:col-span-4 space-y-2.5">' +
                '<h3 class="text-[14px] font-semibold text-[#18181B]">' + esc(tr('tc_detail_bots')) + ' (' + botMessages.length + ')</h3>' +
                '<div class="space-y-2 overflow-y-auto pr-1" style="max-height: 420px;">' + chatHtml + '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
      }
    }

    container.innerHTML =
      '<div class="space-y-5">' +
        '<div class="flex flex-wrap items-start justify-between gap-3">' +
          '<div>' +
            '<div class="text-xs font-medium text-[#0F766E]">' + esc(tr('tc_journal_eyebrow')) + '</div>' +
            '<h1 class="text-[22px] font-bold tracking-[-0.02em] text-[#18181B] mt-0.5">' + esc(tr('tc_journal_title')) + '</h1>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-2">' +
            '<input type="text" id="studentSearchInput" class="tf-input !text-xs !py-1.5 !w-[230px]" value="' + esc(studentSearch) + '" placeholder="' + esc(isKk() ? 'Аты-жөні, мектеп, қала бойынша іздеу...' : 'Поиск по ФИО, школе, городу...') + '" />' +
            '<button type="button" id="btnToggleAddStudent" class="tf-btn-primary !text-xs !py-2 !px-3.5 shrink-0">' +
              '<i data-lucide="user-plus" class="w-3.5 h-3.5"></i><span>' + esc(tr('tc_add_student')) + '</span>' +
            '</button>' +
          '</div>' +
        '</div>' +

        (showAddStudentForm
          ? '<form id="addStudentForm" class="tf-card p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">' +
              '<div>' +
                '<label class="block text-xs font-medium text-[#52525B] mb-1">' + esc(tr('st_prof_name')) + '</label>' +
                '<input type="text" id="newStuName" class="tf-input !text-xs" placeholder="Айдана Серикова" required />' +
              '</div>' +
              '<div>' +
                '<label class="block text-xs font-medium text-[#52525B] mb-1">' + esc(tr('st_prof_grade')) + '</label>' +
                '<input type="text" id="newStuGrade" class="tf-input !text-xs" value="7 «Б»" required />' +
              '</div>' +
              '<div>' +
                '<label class="block text-xs font-medium text-[#52525B] mb-1">' + esc(tr('st_prof_school')) + '</label>' +
                '<input type="text" id="newStuSchool" class="tf-input !text-xs" value="Школа-гимназия №17" required />' +
              '</div>' +
              '<div class="flex gap-2">' +
                '<input type="text" id="newStuCity" class="tf-input !text-xs flex-1" value="Атырау" placeholder="' + esc(tr('st_prof_city')) + '" required />' +
                '<button type="submit" class="tf-btn-primary !text-xs !py-2 !px-3 shrink-0">' + esc(tr('tc_save_settings')) + '</button>' +
              '</div>' +
            '</form>'
          : '') +

        detailHtml +

        '<div class="tf-card overflow-hidden">' +
          '<div class="tf-table-wrap">' +
            '<table class="tf-table">' +
              '<thead>' +
                '<tr>' +
                  '<th>' + esc(tr('tc_col_student')) + '</th>' +
                  '<th>' + esc(tr('tc_col_school')) + '</th>' +
                  '<th>' + esc(tr('tc_col_xp')) + '</th>' +
                  '<th>' + esc(tr('tc_col_avg10')) + '</th>' +
                  '<th>' + esc(tr('tc_col_last_grade')) + '</th>' +
                  '<th>' + esc(tr('tc_col_last_resp')) + '</th>' +
                  '<th class="text-right">' + esc(tr('tc_col_card')) + '</th>' +
                '</tr>' +
              '</thead>' +
              '<tbody>' +
                (rowsHtml || '<tr><td colspan="7" class="text-center text-[#71717A] py-6">—</td></tr>') +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +
      '</div>';

    var toggleAdd = document.getElementById('btnToggleAddStudent');
    if (toggleAdd) {
      toggleAdd.addEventListener('click', function () {
        showAddStudentForm = !showAddStudentForm;
        renderMain();
      });
    }

    var addStuForm = document.getElementById('addStudentForm');
    if (addStuForm) {
      addStuForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var name = document.getElementById('newStuName').value.trim();
        if (!name) return;
        showAddStudentForm = false;
        global.TilFlowStore.addStudent({
          name: name,
          grade: document.getElementById('newStuGrade').value.trim(),
          school: document.getElementById('newStuSchool').value.trim(),
          city: document.getElementById('newStuCity').value.trim()
        });
        global.TilFlowApp.showToast('Ученик добавлен в журнал.');
      });
    }

    var searchEl = document.getElementById('studentSearchInput');
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        studentSearch = searchEl.value;
        renderMain();
        var next = document.getElementById('studentSearchInput');
        if (next) {
          next.focus();
          next.setSelectionRange(next.value.length, next.value.length);
        }
      });
    }

    container.querySelectorAll('[data-row-student]').forEach(function (row) {
      row.addEventListener('click', function (ev) {
        if (ev.target && ev.target.closest('button')) return;
        var id = row.getAttribute('data-row-student');
        selectedStudentId = selectedStudentId === id ? null : id;
        detailSkillFilter = 'all';
        renderMain();
      });
    });

    container.querySelectorAll('[data-select-student]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-select-student');
        selectedStudentId = selectedStudentId === id ? null : id;
        detailSkillFilter = 'all';
        renderMain();
      });
    });

    container.querySelectorAll('[data-detail-skill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sk = btn.getAttribute('data-detail-skill') || 'all';
        detailSkillFilter = (sk !== 'all' && detailSkillFilter === sk) ? 'all' : sk;
        renderMain();
      });
    });

    var closeDetail = document.getElementById('btnCloseStudentDetail');
    if (closeDetail) {
      closeDetail.addEventListener('click', function () {
        selectedStudentId = null;
        detailSkillFilter = 'all';
        renderMain();
      });
    }

    container.querySelectorAll('[data-student-feedback-form]').forEach(function (form) {
      var hiddenGrade = form.querySelector('[name="grade10"]');
      form.querySelectorAll('[data-grade-pick]').forEach(function (numBtn) {
        numBtn.addEventListener('click', function () {
          var val = numBtn.getAttribute('data-grade-pick');
          if (hiddenGrade) hiddenGrade.value = val;
          form.querySelectorAll('[data-grade-pick]').forEach(function (other) {
            var active = other === numBtn;
            other.classList.toggle('is-selected', active);
            other.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
        });
      });

      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var respId = form.getAttribute('data-student-feedback-form');
        var comment = form.querySelector('[name="comment"]').value;
        var grade10Val = Number(hiddenGrade ? hiddenGrade.value : 7);
        global.TilFlowStore.updateResponseFeedback(respId, comment, grade10Val);
        global.TilFlowApp.showToast(
          isKk()
            ? ('Мұғалім бағасы (' + grade10Val + '/10) сақталды және оқушыға бірден көрінді.')
            : ('Оценка учителя (' + grade10Val + '/10) сохранена и мгновенно видна ученику.')
        );
      });
    });
  }

  /* ===================================================================== */
  /* TAB 3: ASSIGNMENTS & DYNAMIC TOP-2 5-MINUTE WARM-UP GENERATOR         */
  /* ===================================================================== */
  function buildFiveMinutePlan(scoped) {
    var top1 = scoped.rankedCategories[0] || DASH_CATEGORIES[0];
    var top2 = scoped.rankedCategories[1] || DASH_CATEGORIES[1];
    var scopeLabel =
      (selectedSchool === 'all' ? 'Все школы РК' : selectedSchool) +
      ' · ' +
      (selectedGrade === 'all' ? 'Все 7-е классы' : selectedGrade);

    var planText =
      'TilFlow · План 5-минутной разминки (' + scopeLabel + ')\n' +
      'Приказ №399 · Приложение 47 · Топ-2 ошибки выборки:\n' +
      '1) Минуты 1–2 — ' + top1.label + ' (' + top1.count + ' сл.): ' + top1.drillTask + '\n' +
      '2) Минуты 3–4 — ' + top2.label + ' (' + top2.count + ' сл.): ' + top2.drillTask + '\n' +
      '3) Минута 5 — Мини-контроль: каждый ученик произносит 1 чистую фразу маршрута от школы до библиотеки без русизмов и с глаголом в конце (SOV).';

    return {
      top1: top1,
      top2: top2,
      scopeLabel: scopeLabel,
      plainText: planText
    };
  }

  function renderAssignmentsTab(container, scoped) {
    var state = scoped.state;
    var plan = buildFiveMinutePlan(scoped);
    var mirzhan = global.TilFlowStore.getStudentById('stu_mirzhan');

    var studentTargetOptions = state.students
      .filter(function (s) { return s.id !== 'stu_mirzhan'; })
      .map(function (s) {
        return '<option value="student:' + esc(s.id) + '">Лично: ' + esc(s.name) + ' (' + esc(s.grade) + ')</option>';
      }).join('');

    var activeListHtml = state.assignments.map(function (asg) {
      var doneMap = {};
      state.responses.forEach(function (r) {
        if (r.assignmentId === asg.id) doneMap[r.studentId] = r;
      });
      var dest = global.TilFlowStore.normalizeDestination(asg.destination);
      var destBadgeText = dest.ru && dest.kk && dest.ru.toLowerCase() !== dest.kk.toLowerCase()
        ? (isKk() ? (dest.kk + ' / ' + dest.ru) : (dest.ru + ' / ' + dest.kk))
        : (dest.ru || dest.kk);
      var asgSkill = global.TilFlowStore.normalizeSkillKey(asg);
      var asgSkillMeta = global.TilFlowStore.getSkillMeta(asgSkill);
      var isRouteAsg = asgSkill === 'speaking' && asg.type !== 'pronunciation';
      var typeBadgeHtml = isRouteAsg
        ? '<span class="tf-badge tf-badge-ok !text-[11px] font-semibold">' + esc(tr('dest_badge_prefix') + ' ' + destBadgeText) + '</span>' +
          '<span class="tf-badge tf-badge-accent !text-[11px] font-medium">' + esc(tr('skill_speaking')) + '</span>'
        : '<span class="tf-badge ' + asgSkillMeta.badgeClass + ' !text-[11px] font-semibold">' +
            esc(asg.type === 'pronunciation' ? tr('asg_type_pronunciation') : tr('skill_' + asgSkill)) +
          '</span>';

      var statusBadge;
      if (asg.targetStudentId) {
        var stuResp = doneMap[asg.targetStudentId];
        statusBadge = (stuResp || asg.status === 'completed')
          ? '<span class="tf-badge tf-badge-ok font-medium">' + esc(tr('st_asg_done')) + '</span>' + (stuResp ? gradePillHtml(global.TilFlowStore.getEffectiveGrade(stuResp), false) : '')
          : '<span class="tf-badge tf-badge-russism">' + esc(tr('st_asg_pending')) + '</span>';
      } else {
        var doneCount = Object.keys(doneMap).length;
        statusBadge = asg.status === 'completed' && doneCount > 0
          ? '<span class="tf-badge tf-badge-ok font-medium">' + esc(tr('st_asg_done')) + ' · ' + doneCount + '/' + state.students.length + '</span>'
          : '<span class="tf-badge">' + doneCount + ' / ' + state.students.length + ' ' + esc(isKk() ? 'орындады' : 'выполнили') + '</span>';
      }

      return (
        '<div class="tf-card p-4 flex flex-wrap items-start justify-between gap-3" data-teacher-asg-card="' + esc(asg.id) + '">' +
          '<div class="min-w-0 flex-1">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              typeBadgeHtml +
              '<span class="tf-badge ' + (asg.targetStudentId ? 'tf-badge-sov' : 'tf-badge-accent') + ' !text-[11px]">' +
                esc(asg.targetLabel || 'Весь класс') +
              '</span>' +
              (asg.focus ? '<span class="tf-badge !text-[11px]">' + esc(asg.focus) + '</span>' : '') +
              '<span class="text-xs text-[#71717A]">' + esc(asg.dueDate) + '</span>' +
            '</div>' +
            '<div class="text-[15px] font-semibold text-[#18181B] mt-1.5">' + esc(isKk() && asg.titleKz ? asg.titleKz : asg.title) + '</div>' +
            '<p class="text-xs text-[#52525B] mt-1 leading-relaxed">' + esc(asg.description) + '</p>' +
          '</div>' +
          '<div class="flex items-center gap-2 shrink-0">' +
            statusBadge +
            '<button type="button" data-del-asg="' + esc(asg.id) + '" class="p-1.5 rounded-md border border-[#E4E4E7] text-[#71717A] hover:text-[#DC2626] hover:border-[#FCA5A5]" title="Удалить задание">' +
              '<i data-lucide="trash-2" class="w-3.5 h-3.5"></i>' +
            '</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var presets = global.TilFlowStore.DESTINATION_PRESETS || [];
    var presetBtnsHtml = presets.map(function (p) {
      var act = asgDestPresetKey === p.key;
      var label = isKk() ? p.kk : p.ru;
      return (
        '<button type="button" data-dest-preset="' + esc(p.key) + '" ' +
        'class="px-2 py-1 text-[11.5px] rounded-md border transition-colors ' +
        (act ? 'bg-[#0F766E] text-white border-[#0F766E] font-medium' : 'bg-white text-[#52525B] border-[#E4E4E7] hover:border-[#0F766E] hover:text-[#18181B]') +
        '">' + esc(label) + '</button>'
      );
    }).join('') +
      '<button type="button" data-dest-preset="custom" ' +
      'class="px-2 py-1 text-[11.5px] rounded-md border transition-colors ' +
      (asgDestPresetKey === 'custom' ? 'bg-[#0F766E] text-white border-[#0F766E] font-medium' : 'bg-white text-[#52525B] border-[#E4E4E7] hover:border-[#0F766E] hover:text-[#18181B]') +
      '">' + esc(tr('dest_custom_btn')) + '</button>';

    container.innerHTML =
      '<div class="space-y-5">' +
        '<div>' +
          '<div class="text-xs font-medium text-[#0F766E]">' + esc(tr('tc_asg_eyebrow')) + '</div>' +
          '<h1 class="text-[22px] font-bold tracking-[-0.02em] text-[#18181B] mt-0.5">' + esc(tr('tc_asg_title')) + '</h1>' +
        '</div>' +

        /* Dynamic Top-2 5-Minute Warm-up Generator */
        '<div class="tf-card p-5 space-y-3.5" id="teacherFiveMinGenerator">' +
          '<div class="flex flex-wrap items-start justify-between gap-3">' +
            '<div>' +
              '<div class="text-xs font-semibold text-[#0F766E]">' + esc(isKk() ? '5-минуттық жаттығу генераторы · ' : 'Генератор 5-минутной разминки · ') + esc(plan.scopeLabel) + '</div>' +
              '<h2 class="text-[16px] font-semibold text-[#18181B] mt-0.5">' + esc(isKk() ? 'Негізгі 2 қате: ' : 'Топ-2 текущие ошибки: ') + esc(catLabel(plan.top1)) + ' + ' + esc(catLabel(plan.top2)) + '</h2>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<button type="button" id="btnCopyFiveMinPlan" class="tf-btn-secondary !text-xs !py-1.5 !px-3">' +
                '<i data-lucide="copy" class="w-3.5 h-3.5"></i><span>' + esc(tr('tc_fivemin_copy')) + '</span>' +
              '</button>' +
              '<button type="button" id="btnPublishFiveMinPlan" class="tf-btn-primary !text-xs !py-1.5 !px-3">' +
                '<i data-lucide="send" class="w-3.5 h-3.5"></i><span>' + esc(tr('tc_fivemin_publish')) + '</span>' +
              '</button>' +
            '</div>' +
          '</div>' +

          '<div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">' +
            '<div class="tf-card-subtle p-3 space-y-1">' +
              '<div class="flex items-center justify-between"><span class="font-semibold text-[#18181B]">1–2 мин · #1</span><span class="tf-badge ' + plan.top1.badgeClass + ' !text-[10.5px] !py-0">' + plan.top1.count + '</span></div>' +
              '<div class="font-medium text-[#0F766E]">' + esc(plan.top1.drillTitle) + '</div>' +
              '<div class="text-[#52525B] leading-relaxed">' + esc(plan.top1.drillTask) + '</div>' +
            '</div>' +
            '<div class="tf-card-subtle p-3 space-y-1">' +
              '<div class="flex items-center justify-between"><span class="font-semibold text-[#18181B]">3–4 мин · #2</span><span class="tf-badge ' + plan.top2.badgeClass + ' !text-[10.5px] !py-0">' + plan.top2.count + '</span></div>' +
              '<div class="font-medium text-[#0F766E]">' + esc(plan.top2.drillTitle) + '</div>' +
              '<div class="text-[#52525B] leading-relaxed">' + esc(plan.top2.drillTask) + '</div>' +
            '</div>' +
            '<div class="tf-card-subtle p-3 space-y-1">' +
              '<div class="font-semibold text-[#18181B]">5 мин · ' + esc(isKk() ? 'Бекіту' : 'Закрепление') + '</div>' +
              '<div class="font-medium text-[#0F766E]">' + esc(isKk() ? 'Ауызша тексеру (47-қосымша)' : 'Устная проверка (Приложение 47)') + '</div>' +
              '<div class="text-[#52525B] leading-relaxed">' + esc(isKk() ? 'Оқушы мектептен кітапханаға дейінгі 1 таза сөйлемді SOV тәртібімен айтады.' : 'Ученик произносит 1 фразу маршрута от школы до библиотеки без русизмов и с глаголом в конце (SOV).') + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        /* Create Targeted Assignment Form + Issued Assignments List */
        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">' +
          '<form id="createAssignmentForm" class="lg:col-span-5 tf-card p-5 space-y-3.5">' +
            '<h2 class="text-[15px] font-semibold text-[#18181B]">' + esc(tr('tc_asg_form_title')) + '</h2>' +

            '<div>' +
              '<span class="block text-xs font-medium text-[#52525B] mb-1.5">' + esc(tr('asg_type_label')) + '</span>' +
              '<div class="flex flex-wrap gap-1.5" id="teacherSkillSelectorBar">' +
                (global.TilFlowStore.SKILLS_7 || []).map(function (sk) {
                  var active = newAsgSkill === sk.id;
                  return (
                    '<button type="button" data-new-asg-skill="' + sk.id + '" ' +
                    'class="px-2.5 py-1 text-[11.5px] rounded-md border transition-colors ' +
                    (active ? 'bg-[#0F766E] text-white border-[#0F766E] font-medium' : 'bg-white text-[#52525B] border-[#E4E4E7] hover:border-[#0F766E] hover:text-[#18181B]') +
                    '">' + esc(tr('skill_' + sk.id)) + '</button>'
                  );
                }).join('') +
              '</div>' +
              '<div id="asgSpeakingSubMode" class="mt-2 grid grid-cols-2 gap-1.5' + (newAsgSkill === 'speaking' ? '' : ' hidden') + '">' +
                '<button type="button" data-speak-submode="route" class="px-2 py-1 text-[11px] rounded border transition-colors text-center ' + (newAsgSpeakMode === 'route' ? 'bg-[#F0FDFA] text-[#0F766E] border-[#0F766E] font-semibold' : 'bg-white text-[#52525B] border-[#E4E4E7]') + '">' + esc(tr('asg_type_route')) + '</button>' +
                '<button type="button" data-speak-submode="pronunciation" class="px-2 py-1 text-[11px] rounded border transition-colors text-center ' + (newAsgSpeakMode === 'pronunciation' ? 'bg-[#F0FDFA] text-[#0F766E] border-[#0F766E] font-semibold' : 'bg-white text-[#52525B] border-[#E4E4E7]') + '">' + esc(tr('asg_type_pronunciation')) + '</button>' +
              '</div>' +
            '</div>' +

            '<div>' +
              '<label for="asgTitle" class="block text-xs font-medium text-[#52525B] mb-1">' + esc(tr('tc_asg_name')) + '</label>' +
              '<input type="text" id="asgTitle" class="tf-input !text-xs" placeholder="' + esc(isKk() ? 'Мысалы: Мектептен базарға дейінгі бағыт' : 'Например: Маршрут от школы до рынка') + '" required />' +
            '</div>' +

            /* Universal Route Destination Picker (Presets + Any Custom Object) */
            '<div class="tf-card-subtle p-3 space-y-2.5' + (newAsgSkill === 'speaking' && newAsgSpeakMode === 'route' ? '' : ' hidden') + '" id="asgDestinationBuilder">' +
              '<div class="flex items-center justify-between gap-2">' +
                '<span class="text-xs font-semibold text-[#18181B]">' + esc(tr('dest_section_title')) + '</span>' +
                '<span class="text-[11px] text-[#0F766E] font-medium">' + esc(asgDestRuVal || '—') + '</span>' +
              '</div>' +
              '<div class="flex flex-wrap gap-1.5">' + presetBtnsHtml + '</div>' +
              '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
                '<div>' +
                  '<label for="asgDestRu" class="block text-[11px] font-medium text-[#52525B] mb-1">' + esc(tr('dest_input_ru')) + '</label>' +
                  '<input type="text" id="asgDestRu" class="tf-input !text-xs !py-1.5" value="' + esc(asgDestRuVal) + '" placeholder="' + esc(tr('dest_input_ru_ph')) + '"' + (newAsgSkill === 'speaking' && newAsgSpeakMode === 'route' ? ' required' : '') + ' />' +
                '</div>' +
                '<div>' +
                  '<label for="asgDestKk" class="block text-[11px] font-medium text-[#52525B] mb-1">' + esc(tr('dest_input_kk')) + '</label>' +
                  '<input type="text" id="asgDestKk" class="tf-input !text-xs !py-1.5" value="' + esc(asgDestKkVal) + '" placeholder="' + esc(tr('dest_input_kk_ph')) + '" />' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' +
              '<div>' +
                '<label for="asgFocus" class="block text-xs font-medium text-[#52525B] mb-1">' + esc(tr('tc_asg_focus')) + '</label>' +
                '<select id="asgFocus" class="tf-select !text-xs">' +
                  '<option value="Падежи (Барыс / Шығыс / Жатыс)">' + esc(isKk() ? 'Септіктер (Барыс / Шығыс)' : 'Падежи (Барыс / Шығыс)') + '</option>' +
                  '<option value="Русские заимствования в речи">' + esc(isKk() ? 'Орыс тілінен енген сөздер' : 'Русские заимствования в речи') + '</option>' +
                  '<option value="Порядок слов SOV">' + esc(isKk() ? 'Сөз тәртібі (SOV)' : 'Порядок слов SOV') + '</option>' +
                  '<option value="Пропуск ориентиров (полнота)">' + esc(isKk() ? 'Бағыттың толықтығы' : 'Полнота маршрута') + '</option>' +
                '</select>' +
              '</div>' +
              '<div>' +
                '<label for="asgTarget" class="block text-xs font-medium text-[#52525B] mb-1">' + esc(tr('tc_asg_target')) + '</label>' +
                '<select id="asgTarget" class="tf-select !text-xs">' +
                  '<option value="class:7b">' + esc(isKk() ? 'Бүкіл 7 «Б» сыныбы' : 'Весь класс 7 «Б»') + '</option>' +
                  '<option value="student:stu_mirzhan">' + esc((isKk() ? 'Жеке: ' : 'Лично: ') + (mirzhan ? mirzhan.name : 'Миржан Сериков')) + '</option>' +
                  '<option value="class:all">' + esc(tr('tc_all_grades')) + '</option>' +
                  '<optgroup label="' + esc(isKk() ? 'Басқа оқушылар' : 'Другие ученики') + '">' + studentTargetOptions + '</optgroup>' +
                '</select>' +
              '</div>' +
            '</div>' +

            '<div>' +
              '<label for="asgDesc" class="block text-xs font-medium text-[#52525B] mb-1">' + esc(tr('tc_asg_desc')) + '</label>' +
              '<textarea id="asgDesc" rows="3" class="tf-textarea !text-xs" placeholder="' + esc(isKk() ? '7-сыныпқа арналған тапсырма нұсқаулығын жазыңыз...' : 'Опишите задание для 7 класса по Приложению 47...') + '" required></textarea>' +
            '</div>' +

            '<button type="submit" class="tf-btn-primary w-full !text-xs !py-2">' +
              '<i data-lucide="send" class="w-3.5 h-3.5"></i><span>' + esc(tr('tc_asg_send')) + '</span>' +
            '</button>' +
          '</form>' +

          '<div class="lg:col-span-7 space-y-3">' +
            '<h2 class="text-[15px] font-semibold text-[#18181B]">' + esc(tr('tc_asg_issued')) + ' (' + state.assignments.length + ')</h2>' +
            (activeListHtml || '<div class="tf-card p-5 text-sm text-[#71717A]">—</div>') +
          '</div>' +
        '</div>' +
      '</div>';

    var btnCopy = document.getElementById('btnCopyFiveMinPlan');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(plan.plainText).then(function () {
            global.TilFlowApp.showToast('План 5-минутки скопирован в буфер обмена.');
          }).catch(function () {
            global.TilFlowApp.showToast('План готов к использованию.');
          });
        } else {
          global.TilFlowApp.showToast('План 5-минутки сформирован.');
        }
      });
    }

    var btnPubPlan = document.getElementById('btnPublishFiveMinPlan');
    if (btnPubPlan) {
      btnPubPlan.addEventListener('click', function () {
        global.TilFlowStore.addAssignment({
          title: '5-минутка: ' + plan.top1.label + ' и ' + plan.top2.label,
          titleKz: plan.top1.kzLabel,
          type: 'drill',
          focus: plan.top1.label,
          targetStudentId: null,
          targetLabel: selectedGrade === 'all' ? 'Весь класс 7 «Б»' : 'Класс ' + selectedGrade,
          dueDate: 'На уроке (5 мин)',
          description: plan.top1.drillTask + ' ' + plan.top2.drillTask,
          keywords: ['мектептен', 'бағдаршамнан кейін', 'оңға бұрыламын', 'кітапханаға']
        });
        global.TilFlowApp.showToast('5-минутка отправлена ученикам.');
      });
    }

    var destRuInput = document.getElementById('asgDestRu');
    var destKkInput = document.getElementById('asgDestKk');

    container.querySelectorAll('[data-dest-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-dest-preset');
        asgDestPresetKey = key;
        if (key === 'custom') {
          asgDestRuVal = '';
          asgDestKkVal = '';
        } else {
          var found = (global.TilFlowStore.DESTINATION_PRESETS || []).find(function (p) { return p.key === key; });
          if (found) {
            asgDestRuVal = found.ru;
            asgDestKkVal = found.kk;
          }
        }
        /* Update inputs & button active highlights without wiping typed title/description */
        if (destRuInput) destRuInput.value = asgDestRuVal;
        if (destKkInput) destKkInput.value = asgDestKkVal;
        container.querySelectorAll('[data-dest-preset]').forEach(function (b) {
          var isAct = b.getAttribute('data-dest-preset') === key;
          b.className = 'px-2 py-1 text-[11.5px] rounded-md border transition-colors ' +
            (isAct ? 'bg-[#0F766E] text-white border-[#0F766E] font-medium' : 'bg-white text-[#52525B] border-[#E4E4E7] hover:border-[#0F766E] hover:text-[#18181B]');
        });
        var previewSpan = container.querySelector('#asgDestinationBuilder .text-\\[\\#0F766E\\]');
        if (previewSpan) previewSpan.textContent = asgDestRuVal || (isKk() ? 'Өз нұсқам' : 'Свой вариант');
        if (key === 'custom' && destRuInput) destRuInput.focus();
      });
    });

    if (destRuInput) {
      destRuInput.addEventListener('input', function () {
        asgDestRuVal = destRuInput.value;
        var matched = (global.TilFlowStore.DESTINATION_PRESETS || []).find(function (p) {
          return p.ru.toLowerCase() === asgDestRuVal.trim().toLowerCase();
        });
        asgDestPresetKey = matched ? matched.key : 'custom';
        if (matched && destKkInput && !destKkInput.value.trim()) {
          asgDestKkVal = matched.kk;
          destKkInput.value = matched.kk;
        }
        var previewSpan = container.querySelector('#asgDestinationBuilder .text-\\[\\#0F766E\\]');
        if (previewSpan) previewSpan.textContent = asgDestRuVal.trim() || '—';
      });
    }

    if (destKkInput) {
      destKkInput.addEventListener('input', function () {
        asgDestKkVal = destKkInput.value;
      });
    }

    var destBuilderEl = document.getElementById('asgDestinationBuilder');
    var speakSubEl = document.getElementById('asgSpeakingSubMode');
    function syncSkillBuilderVisibility() {
      var showDest = (newAsgSkill === 'speaking' && newAsgSpeakMode === 'route');
      if (speakSubEl) speakSubEl.classList.toggle('hidden', newAsgSkill !== 'speaking');
      if (destBuilderEl) destBuilderEl.classList.toggle('hidden', !showDest);
      if (destRuInput) destRuInput.required = showDest;
    }

    container.querySelectorAll('[data-new-asg-skill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        newAsgSkill = btn.getAttribute('data-new-asg-skill') || 'speaking';
        container.querySelectorAll('[data-new-asg-skill]').forEach(function (b) {
          var isAct = b.getAttribute('data-new-asg-skill') === newAsgSkill;
          b.className = 'px-2.5 py-1 text-[11.5px] rounded-md border transition-colors ' +
            (isAct ? 'bg-[#0F766E] text-white border-[#0F766E] font-medium' : 'bg-white text-[#52525B] border-[#E4E4E7] hover:border-[#0F766E] hover:text-[#18181B]');
        });
        syncSkillBuilderVisibility();
      });
    });

    container.querySelectorAll('[data-speak-submode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        newAsgSpeakMode = btn.getAttribute('data-speak-submode') || 'route';
        container.querySelectorAll('[data-speak-submode]').forEach(function (b) {
          var isAct = b.getAttribute('data-speak-submode') === newAsgSpeakMode;
          b.className = 'px-2 py-1 text-[11px] rounded border transition-colors text-center ' +
            (isAct ? 'bg-[#F0FDFA] text-[#0F766E] border-[#0F766E] font-semibold' : 'bg-white text-[#52525B] border-[#E4E4E7]');
        });
        syncSkillBuilderVisibility();
      });
    });

    var form = document.getElementById('createAssignmentForm');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var title = document.getElementById('asgTitle').value.trim();
        var desc = document.getElementById('asgDesc').value.trim();
        var focus = document.getElementById('asgFocus').value;
        var targetVal = document.getElementById('asgTarget').value;
        var rawDestRu = (destRuInput ? destRuInput.value : asgDestRuVal).trim() || 'Библиотека';
        var rawDestKk = (destKkInput ? destKkInput.value : asgDestKkVal).trim();
        if (!title || !desc) return;

        var resolvedType = newAsgSkill === 'speaking' ? newAsgSpeakMode : newAsgSkill;
        var isRouteMode = resolvedType === 'route';

        var destObj = isRouteMode
          ? global.TilFlowStore.normalizeDestination({
              key: asgDestPresetKey,
              ru: rawDestRu,
              kk: rawDestKk,
              osmQuery: rawDestRu,
              custom: asgDestPresetKey === 'custom'
            })
          : null;

        var targetStudentId = null;
        var targetLabel = 'Весь класс 7 «Б»';

        if (targetVal.indexOf('student:') === 0) {
          targetStudentId = targetVal.slice('student:'.length);
          var stu = global.TilFlowStore.getStudentById(targetStudentId);
          targetLabel = 'Лично: ' + (stu ? stu.name : 'Ученик');
        } else if (targetVal === 'class:all') {
          targetLabel = 'Все 7-е классы';
        }

        var dynamicKeywords = isRouteMode
          ? ['мектептен', 'түзу жүремін', 'бағдаршамнан кейін', destObj.kkTo || destObj.kk]
          : (newAsgSkill === 'grammar'
            ? ['мектептен', 'базарға', 'бағдаршамның жанында']
            : (newAsgSkill === 'speaking'
              ? ['ә', 'і', 'ң', 'ғ', 'ү', 'ұ', 'қ', 'ө', 'һ']
              : ['мектеп', 'кітапхана', 'бағыт']));

        global.TilFlowStore.addAssignment({
          title: title,
          titleKz: isRouteMode && destObj && destObj.kk
            ? ('Мектептен «' + destObj.kk + '» бағыты')
            : title,
          type: resolvedType,
          skill: newAsgSkill,
          focus: focus,
          targetStudentId: targetStudentId,
          targetLabel: targetLabel,
          destination: destObj,
          dueDate: 'Сегодня, 18:00',
          description: desc,
          keywords: dynamicKeywords
        });
        newAsgSkill = 'speaking';
        newAsgSpeakMode = 'route';
        asgDestPresetKey = 'library';
        asgDestRuVal = 'Библиотека';
        asgDestKkVal = 'Кітапхана';
        global.TilFlowApp.showToast(
          (isKk() ? 'Тапсырма жіберілді: «' : 'Задание «') + title + '» (' + targetLabel + ').'
        );
      });
    }

    container.querySelectorAll('[data-del-asg]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        global.TilFlowStore.deleteAssignment(btn.getAttribute('data-del-asg'));
        global.TilFlowApp.showToast('Задание удалено.');
      });
    });
  }

  /* ===================================================================== */
  /* TAB 4: API SETTINGS, CSV EXPORT & DEMO DATA MANAGEMENT                */
  /* ===================================================================== */
  function exportJournalToCsv(scoped) {
    var headers = [
      'ФИО',
      'Класс',
      'Школа',
      'Город',
      'XP',
      'Ответов',
      'Средний балл (из 10)',
      'Последняя оценка (из 10)',
      'Точность (%)',
      'Падежи (ош.)',
      'Заимствования (ош.)',
      'SOV (ош.)',
      'Последний ответ',
      'Комментарий учителя'
    ];

    function csvCell(val) {
      var s = String(val === undefined || val === null ? '' : val).replace(/"/g, '""');
      return '"' + s + '"';
    }

    var rows = scoped.students.map(function (stu) {
      var stats = global.TilFlowStore.getStudentStats(stu.id);
      var resps = global.TilFlowStore.getResponsesForStudent(stu.id);
      var latest = resps[0] || null;
      return [
        stu.name,
        stu.grade,
        stu.school,
        stu.city,
        stu.xp || 0,
        stats.responseCount,
        stats.responseCount ? stats.avgGrade10 : '',
        stats.latestGrade10 !== null ? stats.latestGrade10 : '',
        stats.avgScore,
        stats.errCounts.case,
        stats.errCounts.russism,
        stats.errCounts.sov,
        latest ? latest.text : '',
        latest ? (latest.teacherComment || '') : ''
      ].map(csvCell).join(';');
    });

    var csvContent = '\uFEFF' + headers.map(csvCell).join(';') + '\r\n' + rows.join('\r\n');
    var blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    var dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = 'tilflow-journal-' + dateStamp + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    global.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    global.TilFlowApp.showToast('Журнал экспортирован в CSV (' + scoped.students.length + ' учеников).');
  }

  function renderSettingsTab(container, scoped) {
    var state = scoped.state;
    var cfg = state.apiSettings || {};
    var activeMode = (cfg.mode === 'gladia' || cfg.mode === 'groq' || cfg.mode === 'browser') ? cfg.mode : 'gemini';
    var diag = global.TilFlowStore.getSyncDiagnostics();

    var providers = [
      { id: 'gemini', title: 'Gemini API', sub: '3.5-flash-lite → 3.5-flash → 4-hydrogen (по умолчанию)' },
      { id: 'browser', title: 'Браузер (Web Speech)', sub: 'kk-KZ / ru-RU без API-ключей и CORS' },
      { id: 'groq', title: 'Groq Whisper', sub: 'whisper-large-v3-turbo (резерв с ключом)' },
      { id: 'gladia', title: 'Gladia API v2', sub: 'CORS может блокировать в браузере' }
    ];

    container.innerHTML =
      '<div class="space-y-5">' +
        '<div>' +
          '<div class="text-xs font-medium text-[#0F766E]">' + esc(tr('tc_set_eyebrow')) + '</div>' +
          '<h1 class="text-[22px] font-bold tracking-[-0.02em] text-[#18181B] mt-0.5">' + esc(tr('tc_set_title')) + '</h1>' +
        '</div>' +

        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">' +
          '<form id="apiSettingsForm" class="lg:col-span-7 tf-card p-5 space-y-4">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<h2 class="text-[15px] font-semibold text-[#18181B]">' + esc(tr('tc_set_providers')) + '</h2>' +
              '<button type="button" id="btnToggleApiKey" class="tf-btn-secondary !px-2.5 !py-1 !text-xs">' +
                '<i data-lucide="' + (showApiKeyPlain ? 'eye-off' : 'eye') + '" class="w-3.5 h-3.5"></i>' +
                '<span>' + esc(showApiKeyPlain ? tr('tc_hide_keys') : tr('tc_show_keys')) + '</span>' +
              '</button>' +
            '</div>' +

            /* 4-way Voice Provider Selector */
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' +
              providers.map(function (p) {
                var act = activeMode === p.id;
                return (
                  '<label class="p-3 rounded-lg border cursor-pointer transition-colors ' +
                  (act ? 'bg-[#F0FDFA] border-[#0F766E]' : 'bg-white border-[#E4E4E7] hover:border-[#D4D4D8]') +
                  '">' +
                    '<div class="flex items-center gap-2">' +
                      '<input type="radio" name="voiceProvider" value="' + p.id + '" class="accent-[#0F766E]"' + (act ? ' checked' : '') + ' />' +
                      '<span class="text-xs font-semibold text-[#18181B]">' + esc(p.title) + '</span>' +
                    '</div>' +
                    '<div class="text-[11px] text-[#71717A] mt-1">' + esc(p.sub) + '</div>' +
                  '</label>'
                );
              }).join('') +
            '</div>' +

            '<div>' +
              '<div class="flex items-center justify-between mb-1">' +
                '<label for="cfgGeminiKey" class="text-xs font-medium text-[#52525B]">Gemini API Key (основной · голос, разбор и бот)</label>' +
                '<span class="text-[11px] text-[#0F766E]">Основной по умолчанию</span>' +
              '</div>' +
              '<input type="' + (showApiKeyPlain ? 'text' : 'password') + '" id="cfgGeminiKey" class="tf-input !text-xs" value="' + esc(cfg.geminiApiKey || '') + '" placeholder="Gemini API Key" />' +
            '</div>' +

            '<div>' +
              '<div class="flex items-center justify-between mb-1">' +
                '<label for="cfgGladiaKey" class="text-xs font-medium text-[#52525B]">Gladia API Key (резерв 1)</label>' +
                '<span class="text-[11px] text-[#71717A]">Ключ из app.gladia.io</span>' +
              '</div>' +
              '<input type="' + (showApiKeyPlain ? 'text' : 'password') + '" id="cfgGladiaKey" class="tf-input !text-xs" value="' + esc(cfg.gladiaApiKey || '') + '" placeholder="Gladia API v2 key (app.gladia.io)" />' +
            '</div>' +

            '<div>' +
              '<div class="flex items-center justify-between mb-1">' +
                '<label for="cfgGroqKey" class="text-xs font-medium text-[#52525B]">Groq API Key (резерв 2 · Whisper)</label>' +
                '<span class="text-[11px] text-[#71717A]">console.groq.com</span>' +
              '</div>' +
              '<input type="' + (showApiKeyPlain ? 'text' : 'password') + '" id="cfgGroqKey" class="tf-input !text-xs" value="' + esc(cfg.groqApiKey || '') + '" placeholder="gsk_... (необязательно)" />' +
            '</div>' +

            '<div>' +
              '<div class="flex items-center justify-between mb-1">' +
                '<label for="cfgTwoGisKey" class="text-xs font-medium text-[#52525B]">2ГИС API Key (для точного поиска всех школ РК)</label>' +
                '<span class="text-[11px] text-[#0F766E]">platform.2gis.ru · Catalog API 3.0</span>' +
              '</div>' +
              '<input type="' + (showApiKeyPlain ? 'text' : 'password') + '" id="cfgTwoGisKey" class="tf-input !text-xs" value="' + esc(cfg.twogisApiKey || (global.TilFlowStore.getTwoGisKey ? global.TilFlowStore.getTwoGisKey() : '')) + '" placeholder="Ключ 2ГИС (f6000069-c849-4938-b7a5-2d34edea54ff)" />' +
            '</div>' +

            '<div class="pt-1 flex justify-end">' +
              '<button type="submit" class="tf-btn-primary !text-xs !py-2 !px-4">' +
                '<i data-lucide="save" class="w-3.5 h-3.5"></i><span>' + esc(tr('tc_save_settings')) + '</span>' +
              '</button>' +
            '</div>' +
          '</form>' +

          '<div class="lg:col-span-5 space-y-4">' +
            /* CSV Export & Demo Reset Card */
            '<div class="tf-card p-5 space-y-3.5">' +
              '<h2 class="text-[15px] font-semibold text-[#18181B]">' + esc(tr('tc_export_title')) + '</h2>' +
              '<p class="text-xs text-[#52525B] leading-relaxed">' + esc(isKk() ? 'Таңдалған сынып журналын (10 балдық ҚБ бағалары, XP, қателер мен пікірлер) CSV форматында жүктеңіз немесе демо-базаны қалпына келтіріңіз.' : 'Выгрузите журнал текущей выборки (ученики, 10-балльные оценки ФО, XP, ошибки и комментарии) в CSV для Excel или сбросьте демо-данные перед защитой.') + '</p>' +
              '<div class="space-y-2">' +
                '<button type="button" id="btnExportJournalCsv" class="tf-btn-primary w-full !text-xs !py-2">' +
                  '<i data-lucide="download" class="w-3.5 h-3.5"></i><span>' + esc(tr('tc_export_csv')) + ' (' + scoped.students.length + ')</span>' +
                '</button>' +
                '<button type="button" id="btnResetDemoData" class="tf-btn-secondary w-full !text-xs !py-2 ' + (confirmResetArmed ? '!border-[#DC2626] !text-[#DC2626]' : '') + '">' +
                  '<i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>' +
                  '<span>' + esc(confirmResetArmed ? tr('tc_reset_confirm') : tr('tc_reset_demo')) + '</span>' +
                '</button>' +
              '</div>' +
            '</div>' +

            /* Sync Diagnostics */
            '<div class="tf-card p-5 space-y-2.5">' +
              '<h2 class="text-[15px] font-semibold text-[#18181B]">' + esc(tr('tc_diag_title')) + '</h2>' +
              '<dl class="space-y-1.5 text-xs">' +
                '<div class="flex justify-between py-1 border-b border-[#E4E4E7]">' +
                  '<dt class="text-[#71717A]">BroadcastChannel</dt>' +
                  '<dd class="font-medium text-[#0F766E]">' + esc(diag.channelName) + ' (' + (diag.broadcastSupported ? 'активен' : 'storage') + ')</dd>' +
                '</div>' +
                '<div class="flex justify-between py-1 border-b border-[#E4E4E7]">' +
                  '<dt class="text-[#71717A]">Хранилище</dt>' +
                  '<dd class="font-medium text-[#18181B]">' + esc(diag.storageKey) + ' · ' + diag.approxKb + ' КБ</dd>' +
                '</div>' +
                '<div class="flex justify-between py-1">' +
                  '<dt class="text-[#71717A]">В базе</dt>' +
                  '<dd class="font-medium text-[#18181B]">' + state.students.length + ' уч. · ' + state.responses.length + ' отв. · ' + state.assignments.length + ' зад.</dd>' +
                '</div>' +
              '</dl>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var toggleKeyBtn = document.getElementById('btnToggleApiKey');
    if (toggleKeyBtn) {
      toggleKeyBtn.addEventListener('click', function () {
        showApiKeyPlain = !showApiKeyPlain;
        renderMain();
      });
    }

    var twoGisInput = document.getElementById('cfgTwoGisKey');
    if (twoGisInput) {
      twoGisInput.addEventListener('input', function () {
        global.TilFlowStore.saveApiSettings(
          { twogisApiKey: twoGisInput.value.trim() },
          { silentLocalRender: true }
        );
      });
      twoGisInput.addEventListener('change', function () {
        global.TilFlowStore.saveApiSettings({ twogisApiKey: twoGisInput.value.trim() });
      });
    }

    var form = document.getElementById('apiSettingsForm');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var checkedRadio = form.querySelector('input[name="voiceProvider"]:checked');
        var providerMode = checkedRadio ? checkedRadio.value : 'gemini';
        var gladiaKey = document.getElementById('cfgGladiaKey').value.trim();
        var geminiKey = document.getElementById('cfgGeminiKey').value.trim();
        var groqKey = document.getElementById('cfgGroqKey').value.trim();
        var twogisKey = document.getElementById('cfgTwoGisKey').value.trim();
        global.TilFlowStore.saveApiSettings({
          mode: providerMode,
          gladiaApiKey: gladiaKey,
          geminiApiKey: geminiKey,
          groqApiKey: groqKey,
          twogisApiKey: twogisKey,
          apiKey: geminiKey
        });
        global.TilFlowApp.showToast('Настройки API (Gladia, Gemini, Groq, 2ГИС) сохранены.');
      });
    }

    var exportBtn = document.getElementById('btnExportJournalCsv');
    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        exportJournalToCsv(scoped);
      });
    }

    var resetBtn = document.getElementById('btnResetDemoData');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!confirmResetArmed) {
          confirmResetArmed = true;
          renderMain();
          return;
        }
        confirmResetArmed = false;
        selectedSchool = 'all';
        selectedGrade = 'all';
        activeDashCategory = 'all';
        selectedStudentId = null;
        global.TilFlowStore.resetDemoData();
        global.TilFlowApp.showToast('Демо-данные восстановлены.');
      });
    }
  }

  /* ===================================================================== */
  /* MAIN RENDER & LIFECYCLE                                               */
  /* ===================================================================== */
  function renderMain() {
    var main = document.getElementById('teacherMainContent');
    if (!main || !currentSession) return;

    var scoped = getScopedData();
    renderTopFilters(scoped);
    updateSidebarState(scoped);

    if (activeTab === 'dashboard') {
      renderDashboardTab(main, scoped);
    } else if (activeTab === 'students') {
      renderStudentsTab(main, scoped);
    } else if (activeTab === 'assignments') {
      renderAssignmentsTab(main, scoped);
    } else if (activeTab === 'rating') {
      if (global.TilFlowLeaderboard) {
        global.TilFlowLeaderboard.render(main, {
          role: 'teacher',
          currentStudentId: null,
          defaultCity: currentSession.city || 'Атырау',
          defaultSchool: selectedSchool !== 'all' ? selectedSchool : (currentSession.school || 'Школа-гимназия №17'),
          onSelectStudent: function (sid) {
            selectedStudentId = sid;
            activeTab = 'students';
            renderAll();
          }
        });
      }
    } else {
      renderSettingsTab(main, scoped);
    }

    refreshIcons(main);
  }

  function renderAll() {
    if (!currentSession) return;
    renderProfileCard();
    renderMain();
  }

  function bindChromeOnce() {
    var screen = document.getElementById('screenTeacher');
    if (!screen || screen.dataset.bound === '1') return;
    screen.dataset.bound = '1';

    screen.querySelectorAll('[data-teacher-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tab = btn.getAttribute('data-teacher-tab');
        if (tab && tab !== activeTab) {
          activeTab = tab;
          confirmResetArmed = false;
          renderAll();
        }
      });
    });

    var schoolSel = document.getElementById('teacherFilterSchool');
    if (schoolSel) {
      schoolSel.addEventListener('change', function () {
        selectedSchool = schoolSel.value || 'all';
        renderMain();
      });
    }

    var gradeSel = document.getElementById('teacherFilterGrade');
    if (gradeSel) {
      gradeSel.addEventListener('change', function () {
        selectedGrade = gradeSel.value || 'all';
        renderMain();
      });
    }
  }

  function mount(session) {
    currentSession = session;
    activeTab = 'dashboard';
    confirmResetArmed = false;
    bindChromeOnce();
    renderAll();
  }

  function unmount() {
    currentSession = null;
  }

  function onStoreUpdate(meta) {
    if (!currentSession) return;
    renderAll();
    if (meta && meta.isRemote) {
      var t = formatTime(new Date().toISOString());
      var statusEl = document.getElementById('teacherSyncStatus');
      if (statusEl) {
        statusEl.innerHTML =
          '<span class="tf-sync-dot"></span>' +
          '<span class="truncate">Обновлено в ' + t + '</span>';
      }
      var topSyncText = document.getElementById('teacherTopSyncText');
      if (topSyncText) {
        topSyncText.textContent = 'Синхронизировано · ' + t;
      }
    }
  }

  global.TilFlowTeacher = {
    mount: mount,
    unmount: unmount,
    rerender: renderAll,
    onStoreUpdate: onStoreUpdate
  };
})(window);
