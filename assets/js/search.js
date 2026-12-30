(function () {
  'use strict';

  function normalize(value) {
    return value.normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ');
  }

  function index(items) {
    return items.map(item => {
      if (!/^\/(?!\/)/.test(item.url) || item.url.includes('\\')) throw new Error('Invalid result URL');
      const fields = [item.title, item.terms, item.summary, item.text, item.url].map(normalize);
      return { item, fields };
    });
  }

  function matches(entries, query) {
    const phrase = normalize(query);
    if (!phrase) return [];
    const words = [...new Set(phrase.split(' '))];
    const results = [];
    for (const { item, fields } of entries) {
      const positions = words.map(word => fields.findIndex(value => value.includes(word)));
      if (positions.includes(-1)) continue;
      const title = fields[0];
      const rank = title === phrase ? 0 : title.startsWith(phrase) ? 1 : title.includes(phrase) ? 2 : 3;
      // Break ties by the best matching field, keeping the original order within a rank.
      const score = rank + positions.reduce((sum, n) => sum + n, 0) / (5 * words.length);
      results.push({ item, score });
    }
    return results.sort((a, b) => a.score - b.score).map(result => result.item);
  }

  function highlight(node, text, words) {
    // No regex or HTML interpretation of a search query or an indexed title.
    const lower = text.toLowerCase();
    let start = 0;
    while (start < text.length) {
      let end = text.length;
      let length = 0;
      for (const word of words) {
        const at = lower.indexOf(word, start);
        if (at >= 0 && (at < end || (at === end && word.length > length))) {
          end = at;
          length = word.length;
        }
      }
      node.append(text.slice(start, end));
      if (!length) break;
      const mark = document.createElement('mark');
      mark.textContent = text.slice(end, end + length);
      node.append(mark);
      start = end + length;
    }
  }

  function resultFocus(link, current, page, fallback) {
    if (!link.hash || link.origin !== current.origin || link.pathname !== current.pathname ||
        link.search !== current.search) return fallback;
    // Same-document navigation does not replace the dialog. Keep Tab at the match.
    const target = page.getElementById(link.hash.slice(1));
    return target?.querySelector('a[href]') || fallback;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { index, matches, resultFocus };
    return;
  }
  const dialog = document.getElementById('beautifuljekyll-search-overlay');
  if (!dialog || !dialog.showModal || !window.fetch) return;

  const trigger = document.getElementById('nav-search-link');
  const input = document.getElementById('nav-search-input');
  const results = document.getElementById('search-results-container');
  const count = document.getElementById('search-count');
  const empty = document.getElementById('search-empty');
  const failed = document.getElementById('search-failed');
  const close = document.getElementById('nav-search-exit');
  const menuButton = document.querySelector('.navbar-toggler');
  let entries;
  let pending;
  let returnFocus;

  function render() {
    results.replaceChildren();
    count.textContent = '';
    empty.hidden = true;
    const query = normalize(input.value);
    if (!entries || !query) return;
    const hits = matches(entries, query);
    const words = query.split(' ');
    if (!hits.length) {
      empty.hidden = false;
      return;
    }
    count.textContent = count.dataset.label.replace('{count}', hits.length);
    for (const hit of hits) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.href = hit.url;
      const title = document.createElement('strong');
      highlight(title, hit.title, words);
      link.append(title);
      if (hit.kind !== 'page') {
        const kind = document.createElement('small');
        kind.textContent = dialog.dataset[hit.kind];
        link.append(kind);
      }
      if (hit.summary) {
        const summary = document.createElement('span');
        highlight(summary, hit.summary, words);
        link.append(summary);
      }
      row.append(link);
      results.append(row);
    }
    results.scrollTop = 0;
  }

  async function loadIndex() {
    if (entries || pending) return;
    pending = true;
    failed.hidden = true;
    results.setAttribute('aria-busy', 'true');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(dialog.dataset.index, { signal: controller.signal });
      if (!response.ok) throw new Error('Index unavailable');
      entries = index(await response.json());
      render();
    } catch {
      failed.hidden = false;
    } finally {
      clearTimeout(timeout);
      pending = false;
      results.removeAttribute('aria-busy');
    }
  }

  function openSearch(origin, query) {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    returnFocus = expanded ? menuButton : origin;
    if (expanded) menuButton.click();
    input.value = query;
    dialog.showModal();
    document.body.classList.add('overflow-hidden');
    input.focus();
    input.select();
    render();
    loadIndex();
  }

  trigger.addEventListener('click', () => openSearch(trigger, ''));
  trigger.parentElement.hidden = false;
  input.addEventListener('input', render);
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.body.classList.remove('overflow-hidden');
    returnFocus?.focus({ preventScroll: true });
  });
  dialog.addEventListener('keydown', event => {
    if (event.isComposing || event.keyCode === 229) return;
    const links = Array.from(results.querySelectorAll('a'));
    if (!links.length) return;
    if (event.key === 'Enter' && event.target === input) {
      event.preventDefault();
      links[0].click();
      return;
    }
    const i = links.indexOf(event.target);
    if (i < 0 && event.target !== input) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = event.key === 'ArrowDown' ? i + 1 : i < 0 ? links.length - 1 : i - 1;
      (links[next] || input).focus();
    }
  });
  results.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    returnFocus = resultFocus(link, location, document, returnFocus);
    dialog.close();
  });

  const form = document.querySelector('.error-copy:not([hidden]) .search-box');
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      openSearch(form.elements.q, form.elements.q.value);
    });
    form.parentElement.hidden = false;
  }
})();
