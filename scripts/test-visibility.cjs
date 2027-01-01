// Exercise real size reporting, synchronised artwork and rapid changes with no DOM dependency.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

let pending = [], resize;
class Artwork {
  decode() { return new Promise(resolve => pending.push(resolve)); }
  cloneNode() { return { src: this.src, remove() {} }; }
}
const shots = [480,256,128].map((width, index) => {
  const label = {};
  return {
    label, width,
    image: { getAttribute: () => 'first.webp', alt: 'No Exit', remove() {} },
    getBoundingClientRect() { return { width: this.width, left: index * 500, right: index * 500 + this.width, top: 0, bottom: 120 }; },
    querySelector() { return this.image; },
    parentElement: { querySelector: () => label },
    append(image) { this.image = image; }
  };
});
const control = () => ({
  addEventListener(type, fn) { this[type] = fn; },
  setAttribute(key, value) { this[key] = value; }
});
const note = { lastChild: { textContent: 'A sign' }, replaceChildren(title, text) { this.text = text; } };
const elements = {
  '.proof-prev': control(), '.proof-next': control(), '.proof-mono': control(),
  '.proof-count': {}, '.proof-note': note, '.proof-guides path': control(),
  '.proof-stage': { getBoundingClientRect: () => ({ left: 0, top: 0 }) }
};
const board = {
  querySelector: key => elements[key],
  querySelectorAll: () => shots,
  classList: { toggle() { return this.state = !this.state; } }
};
class ResizeObserver {
  constructor(listener) { resize = listener; }
  observe() {}
}
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../visibility.js'), 'utf8'), {
  document: { querySelector: () => board, createElement: () => ({}) },
  window: { ResizeObserver }, ResizeObserver, Image: Artwork,
  matchMedia: () => ({ matches: true })
});
assert.deepEqual(shots.map(s => s.label.textContent), ['480 px','256 px','128 px']);
shots[0].width = 310.75;
resize();
assert.equal(shots[0].label.textContent, '311 px');
const mono = elements['.proof-mono'];
mono.click();
assert.equal(mono['aria-pressed'], 'true');
mono.click();
assert.equal(mono['aria-pressed'], 'false');
(async () => {
  const prev = elements['.proof-prev'], next = elements['.proof-next'];
  const last = prev.click();
  pending.pop()();
  await last;
  assert.match(elements['.proof-count'].textContent, /04 \/ 04/);
  const old = next.click(), latest = next.click();
  pending.pop()();
  await latest;
  pending.pop()();
  await old;
  assert(shots.every(shot => shot.image.src.includes('psy Thumbnail')));
  assert.match(elements['.proof-count'].textContent, /02 \/ 04/);
  const first = prev.click();
  pending.pop()();
  await first;
  assert(shots.every(shot => shot.image.src === 'first.webp'));
  assert.equal(note.text, 'A sign');
  console.log('Measured widths, contrast toggle, wraparound and rapid design changes passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
