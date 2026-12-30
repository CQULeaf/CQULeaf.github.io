// Use synthetic Giscus settings, never contact the discussion service.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const js = fs.readFileSync(__dirname + '/../assets/js/comments.js', 'utf8');

for (const scenario of ['scroll', 'callback', 'no observer']) {
  const scripts = [];
  const container = {
    dataset: { src: 'https://example.invalid/client.js', repo: 'owner/repo', mapping: 'pathname' },
    after: script => scripts.push(script)
  };
  let visit;
  const document = {
    querySelector: () => container,
    createElement: () => ({dataset: {}}),
    body: {dataset: {theme: 'light'}}
  };
  class IntersectionObserver {
    constructor(fn) { visit = fn; }
    observe(node) { assert.equal(node, container); }
    disconnect() { visit = null; }
  }
  const window = scenario === 'no observer' ? {} : {IntersectionObserver};
  const location = {search: scenario === 'callback' ? '?giscus=return' : ''};
  vm.runInNewContext(js, {window, document, location, URLSearchParams, IntersectionObserver});
  if (scenario === 'scroll') {
    visit([{isIntersecting: false}]);
    assert.equal(scripts.length, 0);
    document.body.dataset.theme = 'dark';
    visit([{isIntersecting: true}]);
    assert.equal(visit, null);
  }
  assert.equal(scripts.length, 1);
  const [script] = scripts;
  assert.equal(script.src, container.dataset.src);
  assert.equal(script.dataset.mapping, 'pathname');
  assert.equal(script.dataset.repo, 'owner/repo');
  assert.equal(script.dataset.theme, document.body.dataset.theme);
}
console.log('Comments OK: deferred loading, active theme, sign-in callback and observer fallback.');
