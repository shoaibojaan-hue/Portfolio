// Interaction-level checks with a minimal DOM; visual and touch testing need a browser.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
class Element {
    constructor(dataset = {}) {
        this.dataset = dataset; this.handlers = {}; this.style = {}; this.classes = new Set();
        this.classList = { add: k => this.classes.add(k), remove: k => this.classes.delete(k) };
    }
    addEventListener(name, fn) { this.handlers[name] = fn; }
    closest() { return null; }
    setPointerCapture() {}
    getBoundingClientRect() { return { left: 10, top: 10, right: 110, bottom: 60, width: 100, height: 50 }; }
}
const guideToggle = new Element(), guides = new Element(), aiStatus = new Element(), boardStatus = new Element();
const orbit = new Element({ role: 'Explore ideas.' });
orbit.parentElement = { getBoundingClientRect: () => ({ left: 0, top: 0, right: 400, bottom: 300 }) };
const lanes = ['todo', 'progress', 'review', 'delivered'].map(stage => {
    const lane = new Element({ stage }); lane.title = new Element(); lane.title.textContent = stage;
    lane.list = { appendChild(task) { task.parent = stage; } };
    lane.querySelector = selector => selector === 'h4' ? lane.title : lane.list;
    lane.contains = () => false;
    return lane;
});
const task = new Element(), select = new Element(), text = new Element(); text.textContent = 'Thumbnail design';
task.querySelector = selector => selector === 'select' ? select : text;
const board = new Element();
board.querySelector = selector => lanes.find(l => selector.includes(`"${l.dataset.stage}"`));
board.querySelectorAll = selector => selector === '.board-task' ? [task] : lanes;
const section = new Element();
section.querySelector = selector => selector === '.demo-board' ? board : guides;
section.querySelectorAll = () => [orbit];
const elements = { 'creative-stack': section, 'stack-guides': guideToggle, 'stack-ai-status': aiStatus, 'board-status': boardStatus };
const context = { document: { getElementById: id => elements[id], hidden: false }, window: { matchMedia: () => ({ matches: true }) }, requestAnimationFrame: () => 1, cancelAnimationFrame() {} };
vm.runInNewContext(fs.readFileSync('creative-stack.js', 'utf8'), context);
guideToggle.checked = false; guideToggle.handlers.change(); assert.equal(guides.hidden, true);
guideToggle.checked = true; guideToggle.handlers.change(); assert.equal(guides.hidden, false);
orbit.handlers.click(); assert.equal(aiStatus.textContent, 'Explore ideas.');
orbit.handlers.pointerdown({ button: 0, pointerId: 1, clientX: 20, clientY: 20 });
orbit.handlers.pointermove({ clientX: 55, clientY: 35 }); assert.match(orbit.style.transform, /35px, 15px/);
orbit.handlers.pointerup(); assert.equal(orbit.style.transform, 'translate3d(0px, 0px, 0)');
select.handlers.change({ target: { value: 'review' } }); assert.equal(task.parent, 'review'); assert.equal(select.value, 'review');
task.handlers.dragstart({ target: task, dataTransfer: { setData() {} } });
lanes[3].handlers.drop({ preventDefault() {} }); assert.equal(task.parent, 'delivered');
assert.match(boardStatus.textContent, /delivered/);
console.log('Guides, AI interaction, reduced-motion return, board menu and drag/drop passed.');
