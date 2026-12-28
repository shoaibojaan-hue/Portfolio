// Lightweight interaction checks; these do not substitute for browser layout tests.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

class Element {
    constructor(dataset = {}) { this.dataset = dataset; this.handlers = {}; this.attributes = {}; this.hidden = false; this.style = { setProperty: (k, v) => { this.style[k] = v; } }; this.classes = new Set(); this.classList = { toggle: (k, on) => on ? this.classes.add(k) : this.classes.delete(k) }; }
    addEventListener(name, fn) { this.handlers[name] = fn; }
    setAttribute(name, value) { this.attributes[name] = value; }
    getBoundingClientRect() { return { width: 200 }; }
    click() { this.handlers.click(); }
}
const desktopRange = new Element(), mobileRange = new Element();
for (const [el, min, max, value] of [[desktopRange, 120, 400, 320], [mobileRange, 180, 360, 240]]) {
    Object.assign(el, { min, max, value, defaultValue: value, step: 10, stepUp() { this.value = Math.min(this.max, Number(this.value) + this.step); }, stepDown() { this.value = Math.max(this.min, Number(this.value) - this.step); } });
}
const grids = [0, 1].map(() => {
    const el = new Element();
    el.cards = [0, 1, 2].map(i => { const card = new Element({ design: String(i) }); card.image = new Element(); if (!i) card.classes.add('is-selected'); return card; });
    el.querySelectorAll = () => el.cards;
    el.querySelector = () => el.cards.find(c => c.classes.has('is-selected')).image;
    el.prepend = card => { el.cards = [card, ...el.cards.filter(c => c !== card)]; };
    return el;
});
const choices = [0, 1, 2].map(i => new Element({ choice: String(i) }));
const modes = ['compare', 'desktop', 'mobile'].map(mode => new Element({ mode }));
const controls = [desktopRange, mobileRange].map(range => {
    const control = new Element();
    control.buttons = [new Element({ step: '-1' }), new Element({ step: '1' })];
    control.reset = new Element();
    control.querySelector = selector => selector.startsWith('input') ? range : control.reset;
    control.querySelectorAll = () => control.buttons;
    return control;
});
const laptop = new Element(), phoneColumn = new Element(), phone = new Element(), devices = new Element();
const desktopOutput = new Element(), mobileOutput = new Element(), scroll = new Element();
const section = new Element();
section.querySelector = selector => ({ '.visibility-devices': devices, '.laptop-column': laptop, '.phone-column': phoneColumn, '.phone': phone, '.phone-feed-scroll': scroll })[selector];
section.querySelectorAll = selector => ({ '.size-control': controls, '.visibility-choice': choices, '[data-mode]': modes })[selector] || [];
const lookup = { 'mobile-readability': section, 'desktop-feed-grid': grids[0], 'mobile-feed-grid': grids[1], 'desktop-size': desktopRange, 'mobile-size': mobileRange, 'desktop-measured': desktopOutput, 'mobile-measured': mobileOutput };
const context = { document: { getElementById: id => lookup[id] }, window: { matchMedia: () => ({ matches: true }), addEventListener() {} }, requestAnimationFrame: fn => fn() };
vm.runInNewContext(fs.readFileSync('visibility.js', 'utf8'), context);
choices[2].click();
assert.equal(grids[0].cards[0].dataset.design, '2');
assert.equal(grids[1].cards[0].dataset.design, '2');
assert.equal(choices[2].attributes['aria-pressed'], 'true');
modes[1].click(); assert.equal(phoneColumn.hidden, true); assert.equal(laptop.hidden, false);
modes[2].click(); assert.equal(laptop.hidden, true); assert.equal(phoneColumn.hidden, false);
modes[0].click(); assert.equal(laptop.hidden, false); assert.equal(phoneColumn.hidden, false);
controls[0].buttons[1].click(); assert.equal(Number(desktopRange.value), 330); assert.equal(grids[0].style['--desktop-thumb'], '330px');
controls[1].buttons[0].click(); assert.equal(Number(mobileRange.value), 230); assert.equal(phone.style['--phone-width'], '230px');
desktopRange.value = 400; desktopRange.handlers.input(); assert.equal(grids[0].style['--desktop-thumb'], '400px');
mobileRange.value = 360; mobileRange.handlers.input(); assert.equal(phone.style['--phone-width'], '360px');
controls[0].reset.click(); controls[1].reset.click();
assert.equal(Number(desktopRange.value), 320); assert.equal(Number(mobileRange.value), 240);
console.log('Visibility selection, modes, slider inputs, step buttons and resets passed.');
