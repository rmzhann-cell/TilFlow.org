/* TilFlow — Live Kazakhstan / City / School Rating & Leaderboard Module (Student + Teacher) */
(function (global) {
  'use strict';

  var CORE_CITIES = ['Атырау', 'Астана', 'Алматы', 'Шымкент', 'Караганда', 'Актобе'];

  var CITY_KK_MAP = {
    'Атырау': 'Атырау',
    'Астана': 'Астана',
    'Алматы': 'Алматы',
    'Шымкент': 'Шымкент',
    'Караганда': 'Қарағанды',
    'Актобе': 'Ақтөбе',
    'Павлодар': 'Павлодар',
    'Усть-Каменогорск': 'Өскемен',
    'Костанай': 'Қостанай',
    'Семей': 'Семей',
    'Актау': 'Ақтау',
    'Кызылорда': 'Қызылорда',
    'Тараз': 'Тараз',
    'Уральск': 'Орал',
    'Петропавловск': 'Петропавл',
    'Кокшетау': 'Көкшетау',
    'Туркестан': 'Түркістан'
  };

  var stateByRole = {
    student: { scope: 'kz', city: '', boardType: 'students', lastTrackedCity: '' },
    teacher: { scope: 'kz', city: '', boardType: 'students', lastTrackedCity: '' }
  };

  function esc(str) {
    return global.TilFlowAnalyzer ? global.TilFlowAnalyzer.escapeHtml(str) : String(str || '');
  }

  function isKk() {
    return Boolean(global.TilFlowI18n && global.TilFlowI18n.getLang() === 'kk');
  }

  function tr(key, vars) {
    return global.TilFlowI18n && typeof global.TilFlowI18n.t === 'function'
      ? global.TilFlowI18n.t(key, vars)
      : key;
  }

  function localizeCity(cityName) {
    var clean = String(cityName || '').trim();
    if (!clean) return '';
    return isKk() ? (CITY_KK_MAP[clean] || clean) : clean;
  }

  function gradePillHtml(grade10) {
    if (grade10 === null || grade10 === undefined || isNaN(Number(grade10)) || Number(grade10) <= 0) {
      return '<span class="text-xs text-[#71717A]">—</span>';
    }
    var g = Number(grade10);
    var meta = global.TilFlowAnalyzer && global.TilFlowAnalyzer.getGrade10Meta
      ? global.TilFlowAnalyzer.getGrade10Meta(g)
      : { className: g >= 8 ? 'tf-grade-high' : (g >= 5 ? 'tf-grade-mid' : 'tf-grade-low') };
    return '<span class="tf-grade-pill ' + meta.className + '">' + g + ' / 10</span>';
  }

  function collectCityList(defaultCity) {
    var state = global.TilFlowStore.getState();
    var seen = {};
    var cities = [];
    function add(c) {
      var clean = String(c || '').trim();
      if (!clean) return;
      var k = clean.toLowerCase();
      if (!seen[k]) {
        seen[k] = true;
        cities.push(clean);
      }
    }
    CORE_CITIES.forEach(add);
    if (defaultCity) add(defaultCity);
    (state.students || []).forEach(function (s) { add(s.city); });
    return cities;
  }

  function render(container, opts) {
    if (!container || !global.TilFlowStore) return;
    var options = opts || {};
    var role = options.role === 'teacher' ? 'teacher' : 'student';
    var view = stateByRole[role];

    var currentStudent = options.currentStudentId
      ? global.TilFlowStore.getStudentById(options.currentStudentId)
      : null;

    var userCity = (currentStudent && currentStudent.city) || options.defaultCity || 'Атырау';
    var userSchool = (currentStudent && currentStudent.school) || options.defaultSchool || 'Школа-гимназия №17';

    /* Auto-follow profile city changes immediately */
    if (!view.city || (view.lastTrackedCity && view.lastTrackedCity !== userCity)) {
      view.city = userCity;
    }
    view.lastTrackedCity = userCity;

    var cities = collectCityList(userCity);
    var cityExists = cities.some(function (c) { return c.toLowerCase() === String(view.city).toLowerCase(); });
    if (!cityExists) view.city = userCity;

    /* Personal or School Banner */
    var bannerHtml = '';
    if (role === 'student' && currentStudent) {
      var myRanks = global.TilFlowStore.getStudentRanks(currentStudent.id);
      bannerHtml =
        '<div class="tf-lb-banner" id="leaderboardPersonalBanner">' +
          '<div class="flex flex-wrap items-center gap-2 text-[13.5px] font-semibold text-[#18181B]">' +
            '<i data-lucide="trophy" class="w-4 h-4 text-[#0F766E] shrink-0"></i>' +
            '<span id="leaderboardPersonalRankText">' +
              esc(tr('lb_your_rank_banner', {
                cityRank: myRanks.cityRank,
                city: localizeCity(myRanks.city),
                kzRank: myRanks.kzRank
              })) +
            '</span>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-2 text-xs">' +
            '<span class="tf-badge tf-badge-accent font-semibold">' +
              esc(tr('lb_your_school_rank', {
                schoolRank: myRanks.schoolRank,
                pts: myRanks.rating_points
              })) +
            '</span>' +
            gradePillHtml(myRanks.avgGrade10) +
          '</div>' +
        '</div>';
    } else if (role === 'teacher') {
      var allSchools = global.TilFlowStore.getSchoolLeaderboard({ scope: 'kz' });
      var mySchoolRow = allSchools.find(function (s) {
        return s.school.toLowerCase() === String(userSchool).toLowerCase();
      });
      if (mySchoolRow) {
        bannerHtml =
          '<div class="tf-lb-banner" id="leaderboardTeacherBanner">' +
            '<div class="flex flex-wrap items-center gap-2 text-[13.5px] font-semibold text-[#18181B]">' +
              '<i data-lucide="trophy" class="w-4 h-4 text-[#0F766E] shrink-0"></i>' +
              '<span>' +
                esc(tr('lb_teacher_school_banner', {
                  school: mySchoolRow.school,
                  city: localizeCity(mySchoolRow.city),
                  kzRank: mySchoolRow.rank
                })) +
              '</span>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-2 text-xs">' +
              gradePillHtml(mySchoolRow.avgGrade10) +
              '<span class="tf-badge font-semibold">' + mySchoolRow.totalXp + ' XP</span>' +
            '</div>' +
          '</div>';
      }
    }

    var scopeParams = {
      scope: view.scope,
      city: view.scope === 'city' ? view.city : '',
      school: view.scope === 'school' ? userSchool : ''
    };

    var contentHtml = '';
    if (view.boardType === 'students') {
      var rows = global.TilFlowStore.getStudentLeaderboard(scopeParams);
      var top3 = rows.slice(0, 3);

      var podiumHtml = top3.length
        ? '<div class="grid grid-cols-1 md:grid-cols-3 gap-3.5" id="leaderboardPodium">' +
            top3.map(function (row) {
              var isMe = Boolean(currentStudent && row.studentId === currentStudent.id);
              var rankCls = row.rank === 1 ? 'rank-1' : (row.rank === 2 ? 'rank-2' : 'rank-3');
              var cardCls = 'tf-podium-card' + (row.rank === 1 ? ' is-first' : '') + (isMe ? ' is-me' : '');
              return (
                '<article class="' + cardCls + '" data-podium-rank="' + row.rank + '">' +
                  '<div class="flex items-center justify-between gap-2">' +
                    '<span class="tf-rank-chip ' + rankCls + '">#' + row.rank + '</span>' +
                    '<div class="flex items-center gap-1.5">' +
                      (isMe ? '<span class="tf-badge tf-badge-accent !text-[10.5px] !py-0 font-semibold">' + esc(tr('lb_badge_you')) + '</span>' : '') +
                      gradePillHtml(row.avgGrade10) +
                    '</div>' +
                  '</div>' +
                  '<div class="min-w-0">' +
                    '<div class="text-[15px] font-semibold text-[#18181B] truncate">' + esc(row.name) + '</div>' +
                    '<div class="text-xs text-[#52525B] truncate mt-0.5">' + esc(row.school) + ' · ' + esc(localizeCity(row.city)) + '</div>' +
                    '<div class="text-[11px] text-[#71717A] mt-0.5">' + esc(row.grade) + '</div>' +
                  '</div>' +
                  '<div class="pt-2.5 border-t border-[#E4E4E7] flex items-center justify-between text-xs">' +
                    '<span class="font-semibold text-[#0F766E]">' + row.xp + ' XP · ' + esc(tr('lb_days_short', { n: row.streakDays })) + '</span>' +
                    '<span class="font-bold text-[#18181B]">' + esc(tr('lb_pts_short', { n: row.rating_points })) + '</span>' +
                  '</div>' +
                '</article>'
              );
            }).join('') +
          '</div>'
        : '';

      var tableRowsHtml = rows.length
        ? rows.map(function (row) {
            var isMe = Boolean(currentStudent && row.studentId === currentStudent.id);
            var rankCls = row.rank === 1 ? 'rank-1' : (row.rank === 2 ? 'rank-2' : (row.rank === 3 ? 'rank-3' : ''));
            var clickable = typeof options.onSelectStudent === 'function';
            return (
              '<tr class="' + (isMe ? 'tf-lb-row-me ' : '') + (clickable ? 'cursor-pointer' : '') + '" data-lb-student="' + esc(row.studentId) + '">' +
                '<td><span class="tf-rank-chip ' + rankCls + '">#' + row.rank + '</span></td>' +
                '<td>' +
                  '<div class="flex flex-wrap items-center gap-1.5">' +
                    '<span class="font-medium text-[#18181B]">' + esc(row.name) + '</span>' +
                    (isMe ? '<span class="tf-badge tf-badge-accent !text-[10.5px] !py-0 font-semibold">' + esc(tr('lb_badge_you')) + '</span>' : '') +
                  '</div>' +
                '</td>' +
                '<td>' +
                  '<div class="text-[#18181B]">' + esc(row.school) + '</div>' +
                  '<div class="text-[11.5px] text-[#71717A]">' + esc(localizeCity(row.city)) + '</div>' +
                '</td>' +
                '<td><span class="text-xs text-[#52525B] whitespace-nowrap">' + esc(row.grade) + '</span></td>' +
                '<td>' + gradePillHtml(row.avgGrade10) + '</td>' +
                '<td><span class="text-xs text-[#52525B] whitespace-nowrap">' + esc(tr('lb_days_short', { n: row.streakDays })) + '</span></td>' +
                '<td><span class="font-semibold text-[#0F766E] whitespace-nowrap">' + row.xp + ' XP</span></td>' +
                '<td class="text-right"><span class="font-bold text-[#18181B] whitespace-nowrap">' + row.rating_points + '</span></td>' +
              '</tr>'
            );
          }).join('')
        : '<tr><td colspan="8" class="text-center text-[#71717A] py-6">' + esc(tr('lb_empty')) + '</td></tr>';

      contentHtml =
        podiumHtml +
        '<div class="tf-card overflow-hidden">' +
          '<div class="tf-table-wrap">' +
            '<table class="tf-table" id="leaderboardStudentsTable">' +
              '<thead>' +
                '<tr>' +
                  '<th>' + esc(tr('lb_col_rank')) + '</th>' +
                  '<th>' + esc(tr('lb_col_student')) + '</th>' +
                  '<th>' + esc(tr('lb_col_school_city')) + '</th>' +
                  '<th>' + esc(tr('lb_col_grade')) + '</th>' +
                  '<th>' + esc(tr('lb_col_avg10')) + '</th>' +
                  '<th>' + esc(tr('lb_col_streak')) + '</th>' +
                  '<th>' + esc(tr('lb_col_xp')) + '</th>' +
                  '<th class="text-right">' + esc(tr('lb_col_points')) + '</th>' +
                '</tr>' +
              '</thead>' +
              '<tbody>' + tableRowsHtml + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +
        '<div class="text-[11.5px] text-[#71717A]">' + esc(tr('lb_formula_note')) + '</div>';
    } else {
      var schoolRows = global.TilFlowStore.getSchoolLeaderboard(scopeParams);
      var schoolTableHtml = schoolRows.length
        ? schoolRows.map(function (item) {
            var isMySchool = item.school.toLowerCase() === String(userSchool).toLowerCase() &&
              item.city.toLowerCase() === String(userCity).toLowerCase();
            var rankCls = item.rank === 1 ? 'rank-1' : (item.rank === 2 ? 'rank-2' : (item.rank === 3 ? 'rank-3' : ''));
            return (
              '<tr class="' + (isMySchool ? 'tf-lb-row-me' : '') + '">' +
                '<td><span class="tf-rank-chip ' + rankCls + '">#' + item.rank + '</span></td>' +
                '<td>' +
                  '<div class="flex flex-wrap items-center gap-1.5">' +
                    '<span class="font-medium text-[#18181B]">' + esc(item.school) + '</span>' +
                    (isMySchool ? '<span class="tf-badge tf-badge-accent !text-[10.5px] !py-0 font-semibold">' + esc(tr('lb_badge_your_school')) + '</span>' : '') +
                  '</div>' +
                '</td>' +
                '<td><span class="text-[#52525B]">' + esc(localizeCity(item.city)) + '</span></td>' +
                '<td><span class="font-medium text-[#18181B]">' + item.studentCount + '</span></td>' +
                '<td>' + gradePillHtml(item.avgGrade10) + '</td>' +
                '<td class="text-right"><span class="font-semibold text-[#0F766E]">' + item.totalXp + ' XP</span></td>' +
              '</tr>'
            );
          }).join('')
        : '<tr><td colspan="6" class="text-center text-[#71717A] py-6">' + esc(tr('lb_empty')) + '</td></tr>';

      contentHtml =
        '<div class="tf-card overflow-hidden">' +
          '<div class="tf-table-wrap">' +
            '<table class="tf-table" id="leaderboardSchoolsTable">' +
              '<thead>' +
                '<tr>' +
                  '<th>' + esc(tr('lb_col_rank')) + '</th>' +
                  '<th>' + esc(tr('lb_col_school_name')) + '</th>' +
                  '<th>' + esc(tr('lb_col_city')) + '</th>' +
                  '<th>' + esc(tr('lb_col_active_students')) + '</th>' +
                  '<th>' + esc(tr('lb_col_school_avg10')) + '</th>' +
                  '<th class="text-right">' + esc(tr('lb_col_total_xp')) + '</th>' +
                '</tr>' +
              '</thead>' +
              '<tbody>' + schoolTableHtml + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>';
    }

    var cityOptionsHtml = cities.map(function (c) {
      var sel = c.toLowerCase() === String(view.city).toLowerCase() ? ' selected' : '';
      return '<option value="' + esc(c) + '"' + sel + '>' + esc(localizeCity(c)) + '</option>';
    }).join('');

    container.innerHTML =
      '<div class="space-y-4" id="leaderboardScreenRoot">' +
        '<div class="flex flex-wrap items-start justify-between gap-3">' +
          '<div>' +
            '<div class="text-xs font-medium text-[#0F766E]">' + esc(tr('lb_eyebrow')) + '</div>' +
            '<h1 class="text-[22px] font-bold tracking-[-0.02em] text-[#18181B] mt-0.5">' + esc(tr('lb_title')) + '</h1>' +
          '</div>' +

          /* 3-Button Scope Switcher + City Dropdown */
          '<div class="flex flex-wrap items-center gap-2">' +
            '<div class="tf-lb-scope-group" role="group" aria-label="Масштаб рейтинга">' +
              '<button type="button" class="tf-lb-scope-btn ' + (view.scope === 'kz' ? 'is-active' : '') + '" data-lb-scope="kz">' + esc(tr('lb_scope_kz')) + '</button>' +
              '<button type="button" class="tf-lb-scope-btn ' + (view.scope === 'city' ? 'is-active' : '') + '" data-lb-scope="city">' + esc(tr('lb_scope_city')) + '</button>' +
              '<button type="button" class="tf-lb-scope-btn ' + (view.scope === 'school' ? 'is-active' : '') + '" data-lb-scope="school">' + esc(tr('lb_scope_school')) + '</button>' +
            '</div>' +
            (view.scope === 'city'
              ? '<select id="lbCitySelect" class="tf-select !w-auto !min-w-[150px] !text-xs !py-1.5" aria-label="' + esc(tr('lb_select_city')) + '">' + cityOptionsHtml + '</select>'
              : (view.scope === 'school'
                  ? '<span class="tf-badge !text-xs">' + esc(userSchool) + ' · ' + esc(localizeCity(userCity)) + '</span>'
                  : '')) +
          '</div>' +
        '</div>' +

        bannerHtml +

        /* 2-Tab Type Switcher (Top Students | Top Schools) */
        '<div class="tf-lb-subtab-bar" role="tablist">' +
          '<button type="button" role="tab" class="tf-lb-subtab ' + (view.boardType === 'students' ? 'is-active' : '') + '" data-lb-type="students">' +
            esc(tr('lb_type_students')) +
          '</button>' +
          '<button type="button" role="tab" class="tf-lb-subtab ' + (view.boardType === 'schools' ? 'is-active' : '') + '" data-lb-type="schools">' +
            esc(tr('lb_type_schools')) +
          '</button>' +
        '</div>' +

        contentHtml +
      '</div>';

    /* Bind controls */
    container.querySelectorAll('[data-lb-scope]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextScope = btn.getAttribute('data-lb-scope');
        if (nextScope && nextScope !== view.scope) {
          view.scope = nextScope;
          if (nextScope === 'city' && !view.city) view.city = userCity;
          render(container, options);
        }
      });
    });

    var citySel = container.querySelector('#lbCitySelect');
    if (citySel) {
      citySel.addEventListener('change', function () {
        view.city = citySel.value || userCity;
        render(container, options);
      });
    }

    container.querySelectorAll('[data-lb-type]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextType = btn.getAttribute('data-lb-type');
        if (nextType && nextType !== view.boardType) {
          view.boardType = nextType;
          render(container, options);
        }
      });
    });

    if (typeof options.onSelectStudent === 'function') {
      container.querySelectorAll('[data-lb-student]').forEach(function (rowEl) {
        rowEl.addEventListener('click', function () {
          var sid = rowEl.getAttribute('data-lb-student');
          if (sid) options.onSelectStudent(sid);
        });
      });
    }

    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      global.lucide.createIcons({ nodes: [container] });
    }
  }

  global.TilFlowLeaderboard = {
    render: render
  };
})(window);
