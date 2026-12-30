// Exercise the real timer, including the last-to-first photo transition, without network or browser APIs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(__dirname + '/../assets/js/beautifuljekyll.js', 'utf8');

const idle = () => {};
const stub = { addEventListener: idle, classList: { add: idle, toggle: idle }, setAttribute: idle };
const listeners = {};
const control = { ...stub, dataset: { play: 'Play', pause: 'Pause' },
  addEventListener: (key, action) => { listeners[key] = action; },
  setAttribute: (key, value) => { control[key] = value; } };
const caption = {};
let active, incoming, timer, observer, step = 0;
function photo(n) {
  const image = {};
  return { ...stub, style: {}, dataset: { caption: String(n) },
    querySelector: () => image, cloneNode: () => photo(n), remove: idle,
    removeEventListener: idle, classList: { add: idle, remove: idle },
    after(layer) { incoming = layer; },
    addEventListener(name, callback) { this.finish = callback; } };
}
active = photo(0);
const header = {
  getBoundingClientRect: () => ({bottom: 200}),
  querySelector: selector => ({'.cover-control':control, '.cover-photo':active, '.img-desc':caption})[selector]
};
const gallery = { parentElement: header, content: { children: [photo(1), photo(2)] } };
const document = {
  body: {dataset: {}}, hidden: false,
  addEventListener: (key, action) => { listeners[key] = action; },
  getElementById: id => ({'main-navbar':stub, 'header-big-imgs':gallery})[id],
  querySelector: () => ({ ...stub, querySelector: () => stub })
};
const motion = { matches:false, addEventListener: (_, action) => { listeners.motion = action; }};
const matchMedia = () => motion;
class IntersectionObserver {
  constructor(action) { observer = action; }
  observe() {}
}
vm.runInNewContext(source, {
  document, localStorage: {setItem:idle}, navigator: {},
  matchMedia, IntersectionObserver, window: {addEventListener:idle, matchMedia, IntersectionObserver},
  requestAnimationFrame: callback => callback(),
  setTimeout: callback => { timer = callback; }, clearTimeout: () => { timer = null; },
  Math: {floor: Math.floor, random: () => step}
});
function advance(expected) {
  incoming = null;
  timer();
  assert(incoming);
  incoming.querySelector().onload();
  incoming.finish();
  assert.equal(caption.textContent, String(expected));
}
assert.equal(control['aria-label'], 'Pause');
advance(1); advance(2); advance(0);
step = 0.9999;
advance(2); advance(1); advance(0);
listeners.click();
assert.equal(timer, null);
assert.equal(control['aria-label'], 'Play');
listeners.click();
observer([{isIntersecting:false}]);
assert.equal(timer, null);
observer([{isIntersecting:true}]);
document.hidden = true;
listeners.visibilitychange();
assert.equal(timer, null);
document.hidden = false;
listeners.visibilitychange();
timer();
incoming.querySelector().onerror();
advance(2);
motion.matches = true;
listeners.motion();
assert.equal(timer, null);
console.log('Cover OK: wrap, pause, visibility, errors and reduced motion.');
