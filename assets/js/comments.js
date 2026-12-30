(function () {
  const container = document.querySelector('.giscus[data-src]');
  if (!container) return;

  function load() {
    const script = document.createElement('script');
    script.src = container.dataset.src;
    for (const [name, value] of Object.entries(container.dataset)) {
      if (name !== 'src') script.dataset[name] = value;
    }
    script.dataset.theme = document.body.dataset.theme || 'light';
    script.crossOrigin = 'anonymous';
    script.async = true;
    container.after(script);
  }

  // Load immediately on return from sign-in, otherwise just before the discussion.
  if (!('IntersectionObserver' in window) || new URLSearchParams(location.search).has('giscus')) {
    load();
  } else {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        load();
      }
    }, { rootMargin: '600px 0px' });
    observer.observe(container);
  }
})();
