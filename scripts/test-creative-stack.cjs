// Run with Node. Exercise keyboard and pointer activation independently of layout.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const markup = [...html.matchAll(/<button class="tool-key"[^>]*>/g)].map(m =>
  Object.fromEntries([...m[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(([, attr, value]) => [attr, value]))
);
assert.equal(markup.length, 24);
assert.equal(new Set(markup.map(key => key['aria-label'])).size, markup.length);
let columns = 12, focused;
const keys = markup.map((attrs, i) => ({
  ...attrs,
  dataset: { description: attrs['data-description'] },
  tabIndex: Number(attrs.tabindex),
  get offsetTop() { return Math.floor(i / columns) * 100; },
  setAttribute(k, v) { this[k] = v; },
  getAttribute(k) { return this[k]; },
  addEventListener(name, listener) { this[name] = listener; },
  focus() { focused = this; },
  scrollIntoView() {}
}));
const name = {}, copy = {};
const panel = {
  querySelector(selector) { return selector === 'strong' ? name : copy; }
};
const deck = { querySelectorAll: () => keys, querySelector: () => panel };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../creative-stack.js'), 'utf8'), {
  document: { querySelector: () => deck },
  matchMedia: () => ({ matches: true })
});
function check(i) {
  assert.equal(keys[i]['aria-pressed'], 'true');
  assert.equal(keys.filter(key => key['aria-pressed'] === 'true').length, 1);
  assert.equal(keys[i].tabIndex, 0);
  assert.equal(keys.filter(key => key.tabIndex === 0).length, 1);
  assert.equal(keys[i]['aria-controls'], 'tool-display');
  assert(copy.textContent && name.textContent);
  assert.equal(copy.textContent, markup[i]['data-description']);
  assert.equal(name.textContent, markup[i]['aria-label']);
}
function move(from, key, to) {
  keys[from].keydown({ key, preventDefault() {} });
  assert.equal(focused, keys[to]);
  check(to);
}
keys[0].keydown({ key: 'Tab', preventDefault() { assert.fail('Tab must leave the toolbar'); } });
for (let i = keys.length - 1; i >= 0; i--) {
  keys[i].click();
  check(i);
}
move(0, 'ArrowLeft', 23);
move(23, 'ArrowRight', 0);
for (columns of [12, 6, 3]) {
  move(0, 'ArrowDown', columns);
  move(columns, 'End', 23);
  move(23, 'ArrowUp', 23 - columns);
  move(23 - columns, 'Home', 0);
}
console.log('All tool keys, display updates and keyboard navigation passed.');
