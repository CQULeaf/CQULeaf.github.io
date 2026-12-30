// Beautiful Jekyll / Dean Attali 2023
// Loaded after the page markup, before optional integrations.
(function () {
  'use strict';

  function remember(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Preferences still apply for this page when storage is unavailable.
    }
  }

  // A translated error must also use the corresponding navigation and search index.
  const translated = document.getElementById('error-zh');
  if (translated) {
    let chinese = location.pathname.startsWith('/zh/');
    try {
      chinese = chinese || localStorage.getItem('language') === 'zh';
    } catch {
      // Keep the language from the path.
    }
    if (chinese) {
      document.documentElement.lang = 'zh-CN';
      document.title = translated.dataset.title;
      document.body.dataset.currentLang = 'zh';
      document.querySelector('.error-copy[lang="en"]').hidden = true;
      document.querySelector('.error-copy[lang="zh"]').hidden = false;
      for (const selector of ['nav.navbar-custom', '#beautifuljekyll-search-overlay', 'footer']) {
        const replacement = translated.content.querySelector(selector);
        if (replacement) document.querySelector(selector).replaceWith(replacement);
      }
    }
    translated.remove();
  } else {
    remember('language', document.body.dataset.currentLang);
  }

  const nav = document.querySelector('.navbar-custom');
  const menu = document.getElementById('main-navbar');
  const toggle = nav.querySelector('.navbar-toggler');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('top-nav-expanded', open);
    menu.classList.toggle('show', open);
  }
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('show')));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('show') && !document.querySelector('dialog[open]')) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (menu.classList.contains('show') && !nav.contains(event.target)) setMenu(false);
  });
  window.matchMedia('(min-width: 1200px)').addEventListener('change', () => setMenu(false));
  toggle.hidden = false;
  menu.classList.add('collapse');
  nav.classList.add('nav-ready');
  const resizeNav = () => nav.classList.toggle('top-nav-short', window.scrollY > 50);
  window.addEventListener('scroll', resizeNav, { passive: true });
  window.addEventListener('hashchange', resizeNav);
  resizeNav();

  const themeButton = document.getElementById('theme-toggle');
  function applyTheme(theme) {
    document.body.dataset.theme = theme;
    nav.dataset.theme = theme;
    nav.classList.toggle('navbar-dark', theme === 'dark');
    nav.classList.toggle('navbar-light', theme === 'light');
    themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
  }
  applyTheme(document.body.dataset.theme || 'light');
  themeButton.addEventListener('click', () => {
    const theme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
    remember('theme', theme);
    document.querySelectorAll('iframe.giscus-frame').forEach(frame => {
      frame.contentWindow.postMessage({ giscus: { setConfig: { theme } } }, 'https://giscus.app');
    });
  });
  themeButton.parentElement.hidden = false;

  const dialog = document.getElementById('beautifuljekyll-search-overlay');
  if (dialog && typeof dialog.showModal === 'function') {
    const searchButton = document.getElementById('nav-search-link');
    const input = document.getElementById('nav-search-input');
    const empty = document.getElementById('search-empty');
    const results = document.getElementById('search-results-container');
    const entries = Array.from(results.querySelectorAll('a'), link => ({
      item: link.parentElement,
      text: [link.textContent, link.dataset.keywords, link.getAttribute('href')].join(' ').toLowerCase()
    }));
    let returnFocus;

    function search() {
      const query = input.value.trim().toLowerCase();
      let count = 0;
      for (const { item, text } of entries) {
        item.hidden = !query || !text.includes(query);
        if (!item.hidden) count++;
      }
      empty.hidden = !query || count > 0;
      results.scrollTop = 0;
    }
    function openSearch(trigger, query) {
      returnFocus = menu.classList.contains('show') ? toggle : trigger;
      setMenu(false);
      input.value = query;
      search();
      dialog.showModal();
      document.body.classList.add('overflow-hidden');
      input.focus();
      input.select();
    }

    input.addEventListener('input', search);
    searchButton.addEventListener('click', () => openSearch(searchButton, ''));
    searchButton.parentElement.hidden = false;
    document.getElementById('nav-search-exit').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      document.body.classList.remove('overflow-hidden');
      returnFocus.focus({ preventScroll: true });
    });
    const errorForm = document.querySelector('.error-copy:not([hidden]) .search-box');
    if (errorForm) {
      const field = errorForm.elements.q;
      errorForm.addEventListener('submit', event => {
        event.preventDefault();
        openSearch(field, field.value);
      });
      errorForm.parentElement.hidden = false;
    }
  }

  // The first photograph and caption are already in the HTML.
  const images = document.getElementById('header-big-imgs');
  if (!images || images.dataset.numImg < 2) return;
  const count = Number(images.dataset.numImg);
  const header = document.querySelector('.intro-header.big-img');
  const caption = header.querySelector('.img-desc');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const visible = () => !document.hidden && !reducedMotion.matches && header.getBoundingClientRect().bottom > 0;
  let current = 1;
  let loading = false;

  function rotate() {
    if (loading || !visible()) return;
    loading = true;
    const next = (current + Math.floor(Math.random() * (count - 1))) % count + 1;
    const photo = new Image();
    photo.onerror = () => { loading = false; };
    photo.onload = () => {
      if (!visible()) {
        loading = false;
        return;
      }
      const layer = document.createElement('div');
      layer.className = 'big-img-transition';
      layer.style.backgroundImage = 'url("' + photo.src + '")';
      function finish() {
        clearTimeout(fallback);
        layer.removeEventListener('transitionend', finish);
        header.style.backgroundImage = layer.style.backgroundImage;
        caption.textContent = images.getAttribute('data-img-desc-' + next) || '';
        layer.remove();
        current = next;
        loading = false;
      }
      // Match the caption to the CSS fade, even when transitions are disabled.
      const fallback = setTimeout(finish, 1050);
      layer.addEventListener('transitionend', finish);
      header.prepend(layer);
      requestAnimationFrame(() => requestAnimationFrame(() => { layer.style.opacity = '1'; }));
    };
    photo.src = images.getAttribute('data-img-src-' + next);
  }
  setInterval(rotate, 7000);
})();
