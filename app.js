/* TilFlow — Application Bootstrap, Auth Modal, Strict Screen Isolation & Live Sync */
(function (global) {
  'use strict';

  var THEME_KEY = 'tilflow_theme';
  var authMode = 'login'; // 'login' | 'register'
  var authRole = 'student'; // 'student' | 'teacher'
  var activeRoleScreen = 'landing'; // 'landing' | 'student' | 'teacher'
  var currentTheme = 'light';

  function t(key, vars) {
    return global.TilFlowI18n ? global.TilFlowI18n.t(key, vars) : key;
  }

  function applyTheme(theme, silentStorage) {
    var next = theme === 'dark' ? 'dark' : 'light';
    currentTheme = next;
    var isDark = next === 'dark';

    document.documentElement.classList.toggle('dark', isDark);
    if (document.body) document.body.classList.toggle('dark', isDark);

    if (!silentStorage) {
      try {
        global.localStorage.setItem(THEME_KEY, next);
      } catch (e) {}
    }

    var tooltip = isDark ? t('theme_to_light') : t('theme_to_dark');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('title', tooltip);
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      btn.innerHTML = '<i data-lucide="' + (isDark ? 'sun' : 'moon') + '" class="w-4 h-4"></i>';
    });

    refreshIcons();
  }

  function initTheme() {
    var saved = 'light';
    try {
      saved = global.localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch (e) {}
    applyTheme(saved, true);

    global.addEventListener('storage', function (ev) {
      if (ev.key === THEME_KEY && ev.newValue) {
        applyTheme(ev.newValue, true);
      }
    });
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function refreshIcons() {
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      global.lucide.createIcons();
    }
  }

  function showToast(message) {
    var container = byId('toastContainer');
    if (!container) return;

    var toast = document.createElement('div');
    toast.className = 'tf-toast';
    toast.innerHTML =
      '<span class="tf-sync-dot mt-1.5"></span>' +
      '<div class="flex-1 leading-snug">' + global.TilFlowAnalyzer.escapeHtml(message) + '</div>';

    container.appendChild(toast);
    global.setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3800);
  }

  /* Strict screen isolation: ONLY ONE of #screenLanding, #screenStudent, #screenTeacher is visible */
  function showScreen(target) {
    activeRoleScreen = target;

    var screens = {
      landing: byId('screenLanding'),
      student: byId('screenStudent'),
      teacher: byId('screenTeacher')
    };

    Object.keys(screens).forEach(function (key) {
      var el = screens[key];
      if (!el) return;
      var visible = key === target;
      el.classList.toggle('hidden', !visible);
      el.setAttribute('aria-hidden', visible ? 'false' : 'true');
    });

    global.scrollTo({ top: 0, behavior: 'auto' });
    refreshIcons();
  }

  function enterSession(session) {
    global.TilFlowStore.setSession(session);
    closeAuthModal();

    var kk = Boolean(global.TilFlowI18n && global.TilFlowI18n.getLang() === 'kk');
    if (session.role === 'teacher') {
      global.TilFlowStudent.unmount();
      showScreen('teacher');
      global.TilFlowTeacher.mount(session);
      showToast((kk ? 'Мұғалім ретінде кірдіңіз: ' : 'Вы вошли как учитель: ') + session.name);
    } else {
      global.TilFlowTeacher.unmount();
      showScreen('student');
      global.TilFlowStudent.mount(session);
      showToast((kk ? 'Оқушы ретінде кірдіңіз: ' : 'Вы вошли как ученик: ') + session.name);
    }
  }

  function logoutToLanding() {
    var kk = Boolean(global.TilFlowI18n && global.TilFlowI18n.getLang() === 'kk');
    global.TilFlowStore.clearSession();
    global.TilFlowStudent.unmount();
    global.TilFlowTeacher.unmount();
    showScreen('landing');
    showToast(kk ? 'Басты бетке шықтыңыз.' : 'Вы вышли на главную страницу.');
  }

  /* ===================================================================== */
  /* AUTH MODAL                                                            */
  /* ===================================================================== */
  function updateAuthModalUi() {
    var titleEl = byId('authModalTitle');
    var loginTab = byId('authModeLogin');
    var registerTab = byId('authModeRegister');
    var roleStudentBtn = byId('authRoleStudent');
    var roleTeacherBtn = byId('authRoleTeacher');
    var registerFields = byId('authRegisterFields');
    var gradeWrap = byId('authGradeWrap');
    var hintText = byId('authDemoHintText');
    var submitBtn = byId('authSubmitBtn');
    var errorEl = byId('authError');

    if (errorEl) {
      errorEl.classList.add('hidden');
      errorEl.textContent = '';
    }

    var isRegister = authMode === 'register';
    if (titleEl) titleEl.textContent = isRegister ? t('auth_register_title') : t('auth_login_title');

    if (loginTab && registerTab) {
      loginTab.className = isRegister
        ? 'pb-2.5 px-3 text-[13.5px] font-medium border-b-2 border-transparent text-[#71717A] hover:text-[#18181B] transition-colors'
        : 'pb-2.5 px-3 text-[13.5px] font-semibold border-b-2 border-[#0F766E] text-[#0F766E] transition-colors';
      registerTab.className = isRegister
        ? 'pb-2.5 px-3 text-[13.5px] font-semibold border-b-2 border-[#0F766E] text-[#0F766E] transition-colors'
        : 'pb-2.5 px-3 text-[13.5px] font-medium border-b-2 border-transparent text-[#71717A] hover:text-[#18181B] transition-colors';
    }

    if (roleStudentBtn && roleTeacherBtn) {
      var isStudent = authRole === 'student';
      roleStudentBtn.classList.toggle('is-active', isStudent);
      roleStudentBtn.setAttribute('aria-selected', isStudent ? 'true' : 'false');
      roleTeacherBtn.classList.toggle('is-active', !isStudent);
      roleTeacherBtn.setAttribute('aria-selected', !isStudent ? 'true' : 'false');
    }

    if (registerFields) {
      registerFields.classList.toggle('hidden', !isRegister);
    }

    if (gradeWrap) {
      gradeWrap.classList.toggle('hidden', authRole !== 'student');
    }

    if (hintText) {
      var isKk = global.TilFlowI18n && global.TilFlowI18n.getLang() === 'kk';
      if (authRole === 'student') {
        hintText.innerHTML = isKk
          ? '<strong>admin / admin</strong> арқылы оқушы кабинеті ашылады: <strong>Миржан Сериков</strong> (7 «Б», №17 мектеп-гимназия, Атырау).'
          : 'Логин <strong>admin / admin</strong> откроет кабинет ученика: <strong>Миржан Сериков</strong> (7 «Б», Школа-гимназия №17, Атырау).';
      } else {
        hintText.innerHTML = isKk
          ? '<strong>admin / admin</strong> арқылы мұғалім кабинеті ашылады: <strong>Айгуль Маратовна</strong> (№17 мектеп-гимназия, Атырау).'
          : 'Логин <strong>admin / admin</strong> откроет кабинет учителя: <strong>Айгуль Маратовна</strong> (Школа-гимназия №17, Атырау).';
      }
    }

    if (submitBtn) {
      submitBtn.innerHTML = '<span>' + (isRegister ? t('auth_submit_register') : t('auth_submit_login')) + '</span>';
    }
  }

  function openAuthModal(mode, role) {
    authMode = mode === 'register' ? 'register' : 'login';
    if (role === 'student' || role === 'teacher') {
      authRole = role;
    }

    var form = byId('authForm');
    if (form) form.reset();

    var gradeInput = byId('authGrade');
    if (gradeInput) gradeInput.value = '7 «Б»';

    updateAuthModalUi();

    var modal = byId('authModal');
    if (modal) {
      modal.classList.remove('hidden');
      refreshIcons();
      var loginInput = byId('authLogin');
      if (loginInput) loginInput.focus();
    }
  }

  function closeAuthModal() {
    var modal = byId('authModal');
    if (modal) modal.classList.add('hidden');
  }

  function showAuthError(msg) {
    var errorEl = byId('authError');
    if (!errorEl) return;
    errorEl.textContent = msg;
    errorEl.classList.remove('hidden');
  }

  function handleAuthSubmit(ev) {
    ev.preventDefault();
    var login = (byId('authLogin') ? byId('authLogin').value : '').trim();
    var password = byId('authPassword') ? byId('authPassword').value : '';

    var result;
    if (authMode === 'register') {
      result = global.TilFlowStore.registerUser({
        role: authRole,
        login: login,
        password: password,
        name: byId('authFullName') ? byId('authFullName').value : '',
        school: byId('authSchool') ? byId('authSchool').value : '',
        grade: byId('authGrade') ? byId('authGrade').value : '7 «Б»'
      });
    } else {
      result = global.TilFlowStore.authenticate(authRole, login, password);
    }

    if (!result.ok) {
      showAuthError(result.error);
      return;
    }

    enterSession(result.session);
  }

  /* ===================================================================== */
  /* EVENT BINDINGS & INIT                                                 */
  /* ===================================================================== */
  function bindEvents() {
    var btnLogin = byId('btnOpenLogin');
    var btnRegister = byId('btnOpenRegister');
    var btnQuickStudent = byId('btnQuickStudent');
    var btnQuickTeacher = byId('btnQuickTeacher');
    var btnCloseModal = byId('btnCloseAuthModal');
    var modalBackdrop = byId('authModal');
    var modeLogin = byId('authModeLogin');
    var modeRegister = byId('authModeRegister');
    var roleStudent = byId('authRoleStudent');
    var roleTeacher = byId('authRoleTeacher');
    var btnFillDemo = byId('btnFillDemo');
    var authForm = byId('authForm');
    var btnStudentLogout = byId('btnStudentLogout');
    var btnTeacherLogout = byId('btnTeacherLogout');

    if (btnLogin) {
      btnLogin.addEventListener('click', function () {
        openAuthModal('login', 'student');
      });
    }

    if (btnRegister) {
      btnRegister.addEventListener('click', function () {
        openAuthModal('register', 'student');
      });
    }

    if (btnQuickStudent) {
      btnQuickStudent.addEventListener('click', function () {
        var res = global.TilFlowStore.authenticate('student', 'admin', 'admin');
        if (res.ok) enterSession(res.session);
      });
    }

    if (btnQuickTeacher) {
      btnQuickTeacher.addEventListener('click', function () {
        var res = global.TilFlowStore.authenticate('teacher', 'admin', 'admin');
        if (res.ok) enterSession(res.session);
      });
    }

    if (btnCloseModal) {
      btnCloseModal.addEventListener('click', closeAuthModal);
    }

    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', function (ev) {
        if (ev.target === modalBackdrop) closeAuthModal();
      });
    }

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && modalBackdrop && !modalBackdrop.classList.contains('hidden')) {
        closeAuthModal();
      }
    });

    if (modeLogin) {
      modeLogin.addEventListener('click', function () {
        authMode = 'login';
        updateAuthModalUi();
      });
    }

    if (modeRegister) {
      modeRegister.addEventListener('click', function () {
        authMode = 'register';
        updateAuthModalUi();
      });
    }

    if (roleStudent) {
      roleStudent.addEventListener('click', function () {
        authRole = 'student';
        updateAuthModalUi();
      });
    }

    if (roleTeacher) {
      roleTeacher.addEventListener('click', function () {
        authRole = 'teacher';
        updateAuthModalUi();
      });
    }

    if (btnFillDemo) {
      btnFillDemo.addEventListener('click', function () {
        var loginEl = byId('authLogin');
        var passEl = byId('authPassword');
        if (loginEl) loginEl.value = 'admin';
        if (passEl) passEl.value = 'admin';
        var errEl = byId('authError');
        if (errEl) errEl.classList.add('hidden');
        var submit = byId('authSubmitBtn');
        if (submit) submit.focus();
      });
    }

    if (authForm) {
      authForm.addEventListener('submit', handleAuthSubmit);
    }

    if (btnStudentLogout) {
      btnStudentLogout.addEventListener('click', logoutToLanding);
    }

    if (btnTeacherLogout) {
      btnTeacherLogout.addEventListener('click', logoutToLanding);
    }

    /* Synchronized Theme Toggles (Landing + Student + Teacher) */
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTheme(currentTheme === 'dark' ? 'light' : 'dark', false);
      });
    });

    /* Synchronized Language Switchers (ҚАЗ | РУС) */
    document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextLang = btn.getAttribute('data-lang-btn');
        if (global.TilFlowI18n && nextLang) {
          global.TilFlowI18n.setLang(nextLang, false);
        }
      });
    });

    if (global.TilFlowI18n) {
      global.TilFlowI18n.onLangChange(function () {
        updateAuthModalUi();
        applyTheme(currentTheme, true);
        if (global.TilFlowMap && typeof global.TilFlowMap.applyLanguage === 'function') {
          global.TilFlowMap.applyLanguage();
        }
        if (activeRoleScreen === 'student' && global.TilFlowStudent && typeof global.TilFlowStudent.rerender === 'function') {
          global.TilFlowStudent.rerender();
        } else if (activeRoleScreen === 'teacher' && global.TilFlowTeacher && typeof global.TilFlowTeacher.rerender === 'function') {
          global.TilFlowTeacher.rerender();
        }
        refreshIcons();
      });
    }

    /* Live synchronization listener across tabs */
    global.TilFlowStore.subscribe(function (db, meta) {
      if (activeRoleScreen === 'student') {
        global.TilFlowStudent.onStoreUpdate(meta);
      } else if (activeRoleScreen === 'teacher') {
        global.TilFlowTeacher.onStoreUpdate(meta);
      }

      if (meta && meta.isRemote && meta.event && meta.event.message && activeRoleScreen !== 'landing') {
        showToast('Синхронизация: ' + meta.event.message);
      }
    });
  }

  function init() {
    bindEvents();
    initTheme();
    if (global.TilFlowI18n) {
      global.TilFlowI18n.applyDomTranslations(document);
    }

    var existingSession = global.TilFlowStore.getSession();
    if (existingSession && existingSession.role === 'teacher') {
      showScreen('teacher');
      global.TilFlowTeacher.mount(existingSession);
    } else if (existingSession && existingSession.role === 'student') {
      showScreen('student');
      global.TilFlowStudent.mount(existingSession);
    } else {
      showScreen('landing');
    }

    refreshIcons();
  }

  global.TilFlowApp = {
    init: init,
    showToast: showToast,
    openAuthModal: openAuthModal,
    closeAuthModal: closeAuthModal,
    logoutToLanding: logoutToLanding,
    applyTheme: applyTheme,
    getTheme: function () { return currentTheme; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
