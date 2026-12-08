const BOT_USERNAME = 'TokDombot';
const YM_COUNTER_ID = 0; // Укажите ваш ID счётчика Яндекс Метрики (например, 98765432)

(() => {
  'use strict';

  const tgLink = (key) => `https://t.me/${BOT_USERNAME}${key ? `?start=${encodeURIComponent(key)}` : ''}`;
  const UTM_STORAGE_KEY = 'tokdom_utm_v1';
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid', 'gclid'];

  function captureUtm() {
    try {
      const params = new URLSearchParams(window.location.search);
      const fresh = {};
      UTM_KEYS.forEach((k) => {
        const val = params.get(k);
        if (val) fresh[k] = val.trim().slice(0, 120);
      });
      if (Object.keys(fresh).length > 0) {
        fresh.landing = window.location.pathname;
        if (document.referrer) {
          fresh.referrer = document.referrer.slice(0, 200);
        }
        sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const saved = sessionStorage.getItem(UTM_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore storage errors
    }
    return { landing: window.location.pathname };
  }

  function getUtm() {
    try {
      const saved = sessionStorage.getItem(UTM_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore storage errors
    }
    return { landing: window.location.pathname };
  }

  function initAnalytics() {
    if (!YM_COUNTER_ID || Number(YM_COUNTER_ID) <= 0) return;
    if (window.ym) return;

    window.ym = function ymStub() {
      (window.ym.a = window.ym.a || []).push(arguments);
    };
    window.ym.l = Number(new Date());

    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://mc.yandex.ru/metrika/tag.js';
    document.head.appendChild(s);

    window.ym(Number(YM_COUNTER_ID), 'init', {
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true,
      webvisor: true
    });
  }

  function trackGoal(goalName, params = {}) {
    try {
      if (YM_COUNTER_ID && Number(YM_COUNTER_ID) > 0 && typeof window.ym === 'function') {
        window.ym(Number(YM_COUNTER_ID), 'reachGoal', goalName, params);
      }
      if (typeof window.gtag === 'function') {
        window.gtag('event', goalName, params);
      }
    } catch {
      // Ignore analytics errors
    }
  }

  const PICKER_MAP = {
    novostroyka: [
      { key: 'novostroyka', label: 'Разводка под ключ' },
      { key: 'shchit', label: 'Сборка щита' },
      { key: 'led', label: 'LED-подсветка' },
      { key: 'svet', label: 'Освещение' }
    ],
    vtorichka: [
      { key: 'vtorichka', label: 'Полная замена проводки' },
      { key: 'shchit', label: 'Модернизация щита' },
      { key: 'rozetki', label: 'Перенос розеток' },
      { key: 'shtroblenie', label: 'Штробление без пыли' }
    ],
    dom: [
      { key: 'dom', label: 'Электромонтаж дома / ввод 380V' },
      { key: 'shchit', label: 'Щит для дома' },
      { key: 'tehnika', label: 'Подключение техники' },
      { key: 'svet', label: 'Уличное освещение' }
    ],
    tochechno: [
      { key: 'rozetki', label: 'Розетки и выключатели' },
      { key: 'led', label: 'Контурная LED-подсветка' },
      { key: 'tehnika', label: 'Мощная техника' },
      { key: 'svet', label: 'Люстры и светильники' },
      { key: 'shtroblenie', label: 'Штробление без пыли' }
    ],
    avariya: [
      { key: 'avariynyi', label: 'Выбивает автомат / УЗО' },
      { key: 'avariynyi', label: 'Искрит щиток или розетка' },
      { key: 'avariynyi', label: 'Пропал свет' }
    ]
  };

  function syncTelegramLinks() {
    const links = document.querySelectorAll('[data-tg]');
    links.forEach((link) => {
      const key = link.getAttribute('data-tg') || 'calc';
      link.setAttribute('href', tgLink(key));
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');

      link.addEventListener('click', () => {
        const currentKey = link.getAttribute('data-tg') || 'calc';
        trackGoal('tg_click', { key: currentKey, page: window.location.pathname });
        if (currentKey === 'avariynyi') {
          trackGoal('emergency_click', { page: window.location.pathname });
        }
      });
    });
  }

  function initHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function initMobileMenu() {
    const burger = document.getElementById('burger-btn');
    const menu = document.getElementById('mobile-menu');
    if (!burger || !menu) return;

    const closeMenu = (restoreFocus = false) => {
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Открыть меню навигации');
      menu.classList.remove('is-open');
      menu.hidden = true;
      document.body.classList.remove('menu-open');
      if (restoreFocus) burger.focus();
    };

    const openMenu = () => {
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', 'Закрыть меню навигации');
      menu.hidden = false;
      requestAnimationFrame(() => {
        menu.classList.add('is-open');
      });
      document.body.classList.add('menu-open');
    };

    burger.addEventListener('click', () => {
      const isOpen = burger.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMenu(false);
      } else {
        openMenu();
      }
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeMenu(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        closeMenu(true);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 900 && burger.getAttribute('aria-expanded') === 'true') {
        closeMenu(false);
      }
    });
  }

  function initServiceTabs() {
    const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
    const showAllBtn = document.getElementById('show-all-tabs');
    if (!tabs.length || !panels.length) return;

    let activeIndex = 0;

    const activateTab = (index, focusTab = false) => {
      activeIndex = index;
      if (showAllBtn) showAllBtn.setAttribute('aria-pressed', 'false');

      tabs.forEach((tab, idx) => {
        const selected = idx === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.setAttribute('tabindex', selected ? '0' : '-1');
        if (selected && focusTab) tab.focus();
      });

      panels.forEach((panel, idx) => {
        const isCurrent = idx === index;
        panel.hidden = !isCurrent;
        panel.classList.toggle('is-active', isCurrent);
      });
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activateTab(idx, false));

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowRight') nextIndex = (idx + 1) % tabs.length;
        if (event.key === 'ArrowLeft') nextIndex = (idx - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = tabs.length - 1;

        if (nextIndex !== null) {
          event.preventDefault();
          activateTab(nextIndex, true);
        }
      });
    });

    if (showAllBtn) {
      showAllBtn.addEventListener('click', () => {
        const showAll = showAllBtn.getAttribute('aria-pressed') !== 'true';
        showAllBtn.setAttribute('aria-pressed', String(showAll));

        if (showAll) {
          tabs.forEach((tab) => {
            tab.setAttribute('aria-selected', 'false');
            tab.setAttribute('tabindex', '-1');
          });
          panels.forEach((panel) => {
            panel.hidden = false;
            panel.classList.add('is-active');
          });
        } else {
          activateTab(activeIndex, false);
        }
      });
    }
  }

  function initMobileCardToggles() {
    const toggles = document.querySelectorAll('.card-details-toggle');
    toggles.forEach((btn) => {
      const targetId = btn.getAttribute('aria-controls');
      const panel = targetId ? document.getElementById(targetId) : null;
      if (!panel) return;

      btn.addEventListener('click', () => {
        const isExpanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!isExpanded));
        panel.classList.toggle('is-open', !isExpanded);
      });
    });
  }

  const PARAM_CONFIG = {
    complex: {
      label: 'Площадь объекта',
      options: ['до 50 м²', '50–80 м²', '80–120 м²', 'больше 120 м²']
    },
    shchit: {
      label: 'Что нужно сделать со щитом',
      options: ['Собрать новый', 'Перебрать существующий', 'Добавить реле / УЗО', 'Нужна консультация']
    },
    point: {
      label: 'Ориентировочный объём',
      options: ['1–3 точки', '4–10 точек', 'больше 10', 'Нужен замер']
    },
    avariynyi: {
      label: 'Срочность выезда',
      options: ['Нужно сегодня', 'В ближайшие дни']
    }
  };

  function getParamConfigForService(serviceKey) {
    if (serviceKey === 'shchit') return PARAM_CONFIG.shchit;
    if (serviceKey === 'avariynyi') return PARAM_CONFIG.avariynyi;
    if (['rozetki', 'led', 'tehnika', 'svet', 'shtroblenie'].includes(serviceKey)) {
      return PARAM_CONFIG.point;
    }
    return PARAM_CONFIG.complex;
  }

  function initQuickPicker() {
    const form = document.getElementById('picker-form');
    const step1Inputs = document.querySelectorAll('input[name="picker-object"]');
    const step2Fieldset = document.getElementById('picker-step-2-fieldset');
    const step2Container = document.getElementById('picker-step-2');
    const paramLabel = document.getElementById('picker-param-label');
    const paramChips = document.getElementById('picker-param-chips');
    const locationInputs = document.querySelectorAll('input[name="picker-location"]');
    const routeCode = document.getElementById('picker-route-code');
    const summaryText = document.getElementById('picker-summary-text');
    const summaryMeta = document.getElementById('picker-summary-meta');
    const ctaLink = document.getElementById('picker-cta');
    const submitBtn = document.getElementById('picker-submit');
    const errorBox = document.getElementById('picker-error');
    const successBox = document.getElementById('picker-success');
    const successId = document.getElementById('picker-success-id');
    const successTg = document.getElementById('picker-success-tg');
    const resetBtn = document.getElementById('picker-reset');

    if (!step1Inputs.length || !step2Container || !ctaLink) return;

    const current = {
      objectLabel: '',
      serviceKey: 'calc',
      serviceLabel: 'Общий расчёт и консультация по объекту',
      paramLabel: PARAM_CONFIG.complex.label,
      paramValue: PARAM_CONFIG.complex.options[0],
      location: 'Минск'
    };

    const showError = (message) => {
      if (!errorBox) return;
      if (!message) {
        errorBox.hidden = true;
        errorBox.textContent = '';
        return;
      }
      errorBox.textContent = message;
      errorBox.hidden = false;
    };

    const updateSummary = () => {
      if (routeCode) routeCode.textContent = `?start=${current.serviceKey}`;
      if (summaryText) summaryText.textContent = current.serviceLabel;
      if (summaryMeta) {
        const parts = [current.paramValue, current.location].filter(Boolean);
        summaryMeta.textContent = `${parts.join(' · ')} · Заявка сразу приходит мастеру в Telegram`;
      }
      ctaLink.setAttribute('data-tg', current.serviceKey);
      ctaLink.setAttribute('href', tgLink(current.serviceKey));
      if (successTg) {
        successTg.setAttribute('data-tg', current.serviceKey);
        successTg.setAttribute('href', tgLink(current.serviceKey));
      }
    };

    const renderParamStep = (serviceKey) => {
      if (!paramChips || !paramLabel) return;
      const cfg = getParamConfigForService(serviceKey);
      current.paramLabel = cfg.label;
      current.paramValue = cfg.options[0];
      paramLabel.textContent = cfg.label;
      paramChips.innerHTML = '';

      cfg.options.forEach((opt, idx) => {
        const label = document.createElement('label');
        label.className = 'chip-radio';

        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'picker-param';
        input.value = opt;
        if (idx === 0) input.checked = true;

        const span = document.createElement('span');
        span.textContent = opt;

        input.addEventListener('change', () => {
          current.paramValue = opt;
          updateSummary();
        });

        label.appendChild(input);
        label.appendChild(span);
        paramChips.appendChild(label);
      });
    };

    const renderStep2 = (objectType, objectLabelText) => {
      const options = PICKER_MAP[objectType] || [];
      current.objectLabel = objectLabelText || '';
      step2Container.innerHTML = '';
      if (step2Fieldset) step2Fieldset.classList.remove('is-waiting');

      options.forEach((item, index) => {
        const label = document.createElement('label');
        label.className = 'chip-radio';

        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'picker-task';
        input.value = item.key;
        if (index === 0) input.checked = true;

        const span = document.createElement('span');
        span.textContent = item.label;

        input.addEventListener('change', () => {
          current.serviceKey = item.key;
          current.serviceLabel = item.label;
          renderParamStep(item.key);
          updateSummary();
        });

        label.appendChild(input);
        label.appendChild(span);
        step2Container.appendChild(label);
      });

      if (options.length > 0) {
        current.serviceKey = options[0].key;
        current.serviceLabel = options[0].label;
        renderParamStep(options[0].key);
        updateSummary();
      }
    };

    step1Inputs.forEach((input) => {
      input.addEventListener('change', () => {
        if (input.checked) {
          renderStep2(input.value, input.getAttribute('data-label') || '');
        }
      });
    });

    locationInputs.forEach((input) => {
      input.addEventListener('change', () => {
        if (input.checked) {
          current.location = input.value;
          updateSummary();
        }
      });
    });

    const initialParamInputs = document.querySelectorAll('input[name="picker-param"]');
    initialParamInputs.forEach((input) => {
      input.addEventListener('change', () => {
        if (input.checked) {
          current.paramValue = input.value;
          updateSummary();
        }
      });
    });

    if (form && submitBtn) {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        showError('');

        const tgInput = document.getElementById('lead-telegram');
        const phoneInput = document.getElementById('lead-phone');
        const nameInput = document.getElementById('lead-name');
        const commentInput = document.getElementById('lead-comment');
        const hpInput = document.getElementById('lead-website');

        const telegram = tgInput ? tgInput.value.trim() : '';
        const phone = phoneInput ? phoneInput.value.trim() : '';
        const name = nameInput ? nameInput.value.trim() : '';
        const comment = commentInput ? commentInput.value.trim() : '';
        const website = hpInput ? hpInput.value.trim() : '';

        if (!telegram && !phone) {
          showError('Укажите Telegram (@username) или номер телефона, чтобы мастер мог вам ответить.');
          if (tgInput) tgInput.focus();
          return;
        }

        if (phone && (phone.match(/\d/g) || []).length < 7) {
          showError('Проверьте номер телефона — в нём должно быть минимум 7 цифр (или оставьте поле пустым и укажите Telegram).');
          if (phoneInput) phoneInput.focus();
          return;
        }

        const btnSpan = submitBtn.querySelector('span');
        const defaultLabel = btnSpan ? btnSpan.textContent : 'Отправить заявку мастеру';
        submitBtn.disabled = true;
        if (btnSpan) btnSpan.textContent = 'Отправляем…';

        try {
          const response = await fetch('/api/lead', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              service: current.serviceKey,
              objectLabel: current.objectLabel,
              serviceLabel: current.serviceLabel,
              answers: [
                { q: current.paramLabel, a: current.paramValue },
                { q: 'Где находится объект?', a: current.location }
              ],
              name,
              telegram,
              phone,
              comment,
              website,
              utm: getUtm()
            })
          });

          const data = await response.json().catch(() => null);
          if (!response.ok || !data || !data.ok) {
            const errMsg = (data && data.error)
              ? data.error
              : 'Не удалось отправить заявку. Попробуйте ещё раз или перейдите в @TokDombot.';
            showError(errMsg);
            return;
          }

          trackGoal('lead_submit', { service: current.serviceKey, page: window.location.pathname });
          if (successId) successId.textContent = data.leadId || 'Заявка принята';
          form.hidden = true;
          if (successBox) {
            successBox.hidden = false;
            successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        } catch {
          showError('Нет связи с сервером. Проверьте подключение или откройте @TokDombot кнопкой рядом.');
        } finally {
          submitBtn.disabled = false;
          if (btnSpan) btnSpan.textContent = defaultLabel;
        }
      });
    }

    if (resetBtn && form && successBox) {
      resetBtn.addEventListener('click', () => {
        form.reset();
        current.objectLabel = '';
        current.serviceKey = 'calc';
        current.serviceLabel = 'Общий расчёт и консультация по объекту';
        current.location = 'Минск';
        if (step2Fieldset) step2Fieldset.classList.add('is-waiting');
        step2Container.innerHTML = '<span class="picker-placeholder">Сначала выберите тип объекта на шаге 01</span>';
        renderParamStep('calc');
        updateSummary();
        showError('');
        successBox.hidden = true;
        form.hidden = false;
      });
    }

    updateSummary();
  }

  function initFaqAccordion() {
    const triggers = document.querySelectorAll('.faq-trigger');
    triggers.forEach((btn) => {
      const panelId = btn.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      btn.addEventListener('click', () => {
        const isExpanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!isExpanded));

        if (!isExpanded) {
          panel.hidden = false;
          requestAnimationFrame(() => {
            panel.classList.add('is-open');
          });
        } else {
          panel.classList.remove('is-open');
          const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (prefersReduced) {
            panel.hidden = true;
          } else {
            const onEnd = (e) => {
              if (e.target !== panel) return;
              if (btn.getAttribute('aria-expanded') === 'false') {
                panel.hidden = true;
              }
              panel.removeEventListener('transitionend', onEnd);
            };
            panel.addEventListener('transitionend', onEnd);
          }
        }
      });
    });
  }

  function initStickyMobileBar() {
    const hero = document.getElementById('top');
    const bar = document.getElementById('sticky-mobile-bar');
    if (!hero || !bar || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const show = !entry.isIntersecting && entry.boundingClientRect.bottom < 0;
          bar.classList.toggle('is-visible', show);
          bar.setAttribute('aria-hidden', String(!show));
          if (show) {
            bar.removeAttribute('inert');
          } else {
            bar.setAttribute('inert', '');
          }
        });
      },
      { threshold: 0 }
    );

    observer.observe(hero);
  }

  function initSubpageLeadForms() {
    const forms = document.querySelectorAll('[data-sub-lead-form]');
    forms.forEach((form) => {
      const shell = form.closest('.picker-shell');
      const errorBox = form.querySelector('[data-sub-error]');
      const submitBtn = form.querySelector('[data-sub-submit]');
      const successBox = shell ? shell.querySelector('[data-sub-success]') : null;
      const leadIdEl = shell ? shell.querySelector('[data-sub-lead-id]') : null;

      const showError = (msg) => {
        if (!errorBox) return;
        errorBox.textContent = msg || '';
        errorBox.hidden = !msg;
      };

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        showError('');

        const tgInput = form.querySelector('input[name="telegram"]');
        const phoneInput = form.querySelector('input[name="phone"]');
        const nameInput = form.querySelector('input[name="name"]');
        const commentInput = form.querySelector('textarea[name="comment"]');
        const hpInput = form.querySelector('input[name="website"]');
        const paramChecked = form.querySelector('input[name="sub-param"]:checked');
        const locChecked = form.querySelector('input[name="sub-location"]:checked');

        const telegram = tgInput ? tgInput.value.trim() : '';
        const phone = phoneInput ? phoneInput.value.trim() : '';
        const name = nameInput ? nameInput.value.trim() : '';
        const comment = commentInput ? commentInput.value.trim() : '';
        const website = hpInput ? hpInput.value.trim() : '';

        if (!telegram && !phone) {
          showError('Укажите Telegram (@username) или номер телефона, чтобы мастер мог вам ответить.');
          if (tgInput) tgInput.focus();
          return;
        }

        if (phone && (phone.match(/\d/g) || []).length < 7) {
          showError('Проверьте номер телефона — в нём должно быть минимум 7 цифр (или оставьте поле пустым и укажите Telegram).');
          if (phoneInput) phoneInput.focus();
          return;
        }

        const service = form.getAttribute('data-service') || 'calc';
        const objectLabel = form.getAttribute('data-object-label') || '';
        const serviceLabel = form.getAttribute('data-service-label') || '';
        const paramLabel = form.getAttribute('data-param-label') || 'Параметр';
        const btnSpan = submitBtn ? submitBtn.querySelector('span') : null;
        const defaultLabel = btnSpan ? btnSpan.textContent : 'Отправить заявку мастеру';

        if (submitBtn) submitBtn.disabled = true;
        if (btnSpan) btnSpan.textContent = 'Отправляем…';

        try {
          const response = await fetch('/api/lead', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              service,
              objectLabel,
              serviceLabel,
              answers: [
                ...(paramChecked ? [{ q: paramLabel, a: paramChecked.value }] : []),
                ...(locChecked ? [{ q: 'Где находится объект?', a: locChecked.value }] : [])
              ],
              name,
              telegram,
              phone,
              comment,
              website,
              utm: getUtm()
            })
          });

          const data = await response.json().catch(() => null);
          if (!response.ok || !data || !data.ok) {
            showError((data && data.error) || 'Не удалось отправить заявку. Попробуйте ещё раз или перейдите в @TokDombot.');
            return;
          }

          trackGoal('lead_submit', { service, page: window.location.pathname });
          if (leadIdEl) leadIdEl.textContent = data.leadId || 'Заявка принята';
          form.hidden = true;
          if (successBox) {
            successBox.hidden = false;
            successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        } catch {
          showError('Нет связи с сервером. Проверьте подключение или откройте @TokDombot кнопкой рядом.');
        } finally {
          if (submitBtn) submitBtn.disabled = false;
          if (btnSpan) btnSpan.textContent = defaultLabel;
        }
      });
    });
  }

  function setFooterYear() {
    const yearEl = document.getElementById('footer-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    captureUtm();
    initAnalytics();
    syncTelegramLinks();
    initHeader();
    initMobileMenu();
    initServiceTabs();
    initMobileCardToggles();
    initQuickPicker();
    initSubpageLeadForms();
    initFaqAccordion();
    initStickyMobileBar();
    setFooterYear();
  });
})();
