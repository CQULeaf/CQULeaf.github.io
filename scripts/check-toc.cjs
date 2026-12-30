// Run with: node scripts/check-toc.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(`${__dirname}/../assets/js/toc.js`, 'utf8');

function element(tagName) {
  const classes = new Set();
  return {
    classList: {
      add: token => classes.add(token),
      remove: token => classes.delete(token),
      contains: token => classes.has(token),
      toggle: (token, on) => on ? classes.add(token) : classes.delete(token)
    },
    attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    removeAttribute(name) { delete this.attributes[name]; },
    tagName, children: [], dataset: {}, style: {},
    appendChild(child) { this.children.push(child); },
    querySelector(tag) { return this.children.find(child => child.tagName === tag); },
    querySelectorAll() { return []; },
    addEventListener() {},
    getBoundingClientRect() { return { top: 1000, bottom: 1030 }; }
  };
}

for (const [levels, expected] of [
  [[2, 3, 3, 2, 3, 4, 3, 2], [null, 0, 0, null, 3, 4, 3, null]],
  [[3, 4, 2, 4, 3], [null, 0, null, 2, 2]],
  [[2, 2], [null, null]],
  [[], []]
]) {
  const headings = levels.map((level, i) => ({
    ...element(`H${level}`), id: `heading-${i}`, textContent: `Heading ${i}`
  }));
  const toc = element('div');
  const sidebar = element('details');
  sidebar.hidden = true;
  const listeners = {};
  let left = 228;
  const article = {
    querySelectorAll: () => headings,
    getBoundingClientRect: () => ({ left, bottom: 1800 })
  };
  vm.runInNewContext(source, {
    document: {
      addEventListener(event, handler) { handler(); },
      getElementById(id) { return id === 'toc-content' ? toc : sidebar; },
      querySelector(selector) {
        return selector === '.blog-post' ? article : null;
      },
      createElement: element
    },
    getComputedStyle: () => ({ fontSize: '16px', scrollMarginTop: '80px' }),
    window: { addEventListener(event, callback) { listeners[event] = callback; } }
  });
  if (!levels.length) {
    assert.equal(sidebar.hidden, true);
    continue;
  }
  assert.equal(sidebar.hidden, false);
  assert.equal(sidebar.classList.contains('toc-fixed'), false);
  left = 310;
  listeners.resize();
  assert.equal(sidebar.open, true);
  assert.equal(sidebar.classList.contains('toc-fixed'), true);
  assert.equal(sidebar.style.left, '38px');
  left = 15;
  listeners.resize();
  assert.equal(sidebar.open, false);
  const actual = [];
  const links = [];
  function walk(list, parent = null) {
    for (const li of list.children) {
      const index = Number(li.children[0].dataset.target.replace('heading-', ''));
      links[index] = li.children[0];
      actual[index] = parent;
      assert.equal(li.className, `toc-level-${levels[index]}`);
      const nested = li.querySelector('ul');
      if (nested) walk(nested, index);
    }
  }
  walk(toc.children[0]);
  assert.deepEqual(actual, expected, `Heading levels: ${levels}`);
  // The heading has scrolled off screen, but the reader is still in its section.
  headings[0].getBoundingClientRect = () => ({ top: -350, bottom: -320 });
  listeners.scroll();
  assert.equal(links[0].attributes['aria-current'], 'location');
  headings[1].getBoundingClientRect = () => ({ top: 64, bottom: 94 });
  listeners.hashchange();
  assert.equal(links[0].classList.contains('active'), false);
  assert.equal(links[0].attributes['aria-current'], undefined);
  assert.equal(links[1].attributes['aria-current'], 'location');
}
console.log('TOC OK: hierarchy, empty articles, responsive layout and active sections.');
