// Run after the Jekyll build. Exercise the production ranking code directly.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {index, matches, resultFocus} = require('../assets/js/search.js');

for (const lang of ['en', 'zh']) {
  const root = lang === 'zh' ? '/zh/' : '/';
  const items = JSON.parse(fs.readFileSync(__dirname + '/../_site' + root + 'search.json', 'utf8'));
  const pages = items.filter(item => item.kind === 'page').map(item => item.url);
  assert.deepEqual(pages, [...pages].sort(), 'Page order must not depend on the build filesystem');
  const entries = index(items);
  const results = text => matches(entries, text).map(hit => hit.url);
  assert.equal(new Set(items.map(item => item.url)).size, items.length);
  assert(items.every(x => !/404|popular/.test(x.url) && x.url.startsWith('/zh/') === (lang === 'zh')));
  for (const term of ['计算机网络', 'COMPUTER NETWORKING', 'ＣＳ１４４']) {
    assert.equal(results(term)[0], root + 'projects/#project-computer-networking');
  }
  const current = new URL(root + 'projects/', 'https://example.invalid');
  const match = new URL(results('CS144')[0], current);
  const trigger = {};
  const titleLink = {};
  const page = {getElementById: id => id === 'project-computer-networking'
    ? {querySelector: () => titleLink} : null};
  assert.equal(resultFocus(match, current, page, trigger), titleLink);
  assert.equal(resultFocus(match, new URL(root, current), page, trigger), trigger);
  assert.equal(resultFocus(new URL('#absent', current), current, page, trigger), trigger);
  assert(results('ROS2').includes(root + 'projects/leap-hand-inhand-reorientation/'));
  assert(results('灵巧手').includes(root + 'projects/leap-hand-inhand-rotation/'));
  assert(results('强化学习').includes(root + 'projects/leap-hand-inhand-rotation/'));
  assert(results('数学').includes(root + '2026-09-21-convex-sets-combinations-hulls/'));
  assert(results('skydive linux').includes(root + '2026-12-20-skydive-linux-computer-use/'));
  assert.deepEqual(results('   '), []);
  assert.deepEqual(results('[.*+?'), []);
}
assert.throws(() => index([{url: '//example.invalid'}]));
console.log('Search OK: translations, titles, mixed terms, aliases, empty queries and focus.');
