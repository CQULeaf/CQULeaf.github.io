(function () {
  const button = document.getElementById('theme-toggle');
  if (!button) return;
  const nav = document.querySelector('.navbar-custom');

  function apply(theme) {
    document.body.dataset.theme = theme;
    button.setAttribute('aria-pressed', String(theme === 'dark'));
    if (nav) {
      nav.classList.toggle('navbar-dark', theme === 'dark');
      nav.classList.toggle('navbar-light', theme === 'light');
    }
    document.querySelectorAll('iframe.giscus-frame').forEach(frame => {
      frame.contentWindow.postMessage({ giscus: { setConfig: { theme } } }, 'https://giscus.app');
    });
  }

  apply(document.body.dataset.theme || 'light');
  button.addEventListener('click', () => {
    const theme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(theme);
    try { localStorage.setItem('theme', theme); } catch { /* session only */ }
  });
  button.hidden = false;
  window.addEventListener('storage', event => {
    if (event.key === 'theme') apply(event.newValue === 'dark' ? 'dark' : 'light');
  });
})();
