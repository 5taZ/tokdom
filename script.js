const BOT_USERNAME = 'TokDombot';

(() => {
  'use strict';

  const tgLink = (key) => `https://t.me/${BOT_USERNAME}${key ? `?start=${encodeURIComponent(key)}` : ''}`;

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

  function initQuickPicker() {
    const step1Inputs = document.querySelectorAll('input[name="picker-object"]');
    const step2Fieldset = document.getElementById('picker-step-2-fieldset');
    const step2Container = document.getElementById('picker-step-2');
    const routeCode = document.getElementById('picker-route-code');
    const summaryText = document.getElementById('picker-summary-text');
    const ctaLink = document.getElementById('picker-cta');

    if (!step1Inputs.length || !step2Container || !ctaLink) return;

    const updateResult = (key, label) => {
      if (routeCode) routeCode.textContent = `?start=${key}`;
      if (summaryText) summaryText.textContent = label;
      ctaLink.setAttribute('data-tg', key);
      ctaLink.setAttribute('href', tgLink(key));
    };

    const renderStep2 = (objectType) => {
      const options = PICKER_MAP[objectType] || [];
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
          updateResult(item.key, item.label);
        });

        label.appendChild(input);
        label.appendChild(span);
        step2Container.appendChild(label);
      });

      if (options.length > 0) {
        updateResult(options[0].key, options[0].label);
      }
    };

    step1Inputs.forEach((input) => {
      input.addEventListener('change', () => {
        if (input.checked) renderStep2(input.value);
      });
    });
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

  function setFooterYear() {
    const yearEl = document.getElementById('footer-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    syncTelegramLinks();
    initHeader();
    initMobileMenu();
    initServiceTabs();
    initMobileCardToggles();
    initQuickPicker();
    initFaqAccordion();
    initStickyMobileBar();
    setFooterYear();
  });
})();
