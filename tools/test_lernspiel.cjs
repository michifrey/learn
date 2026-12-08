/* Five-station game through real rendering, grading, feedback and restart handlers. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const topic = JSON.parse(fs.readFileSync(path.join(root, 'content/themen/rzg-sonnensystem-erde-9.json'), 'utf8'));
const rounds = topic.lernspiel.aufgaben;
assert.equal(rounds.length, 5);
assert.equal(new Set(rounds.map(a => a.lernziel)).size, 5);
for (const task of rounds) assert(fs.existsSync(path.join(root, task.bild)));
class Element {
  constructor() { this.value = ''; this.disabled = false; this.hidden = false; this.innerHTML = ''; this.textContent = ''; this.handlers = {}; this.classList = { toggle() {} }; }
  addEventListener(name, callback) { this.handlers[name] = callback; }
  setAttribute() {}
  click() { if (!this.disabled && !this.hidden) this.handlers.click?.(); }
}
class Task extends Element {
  constructor(task) {
    super(); this.data = task; this.feedback = new Element(); this.selected = [];
    this.fields = task.typ === 'reihenfolge' ? task.items.map((_, i) => Object.assign(new Element(), { dataset: { ord: String(i) } })) : [new Element()];
  }
  querySelector(selector) { return selector === '.task__fb' ? this.feedback : this.fields[0]; }
  querySelectorAll(selector) {
    if (selector === 'input:checked') return this.selected.map(value => ({ value: String(value) }));
    return this.fields;
  }
  answer(value) {
    if (this.data.typ === 'mc') this.selected = [value];
    else if (this.data.typ === 'reihenfolge') this.fields.forEach((input, i) => { input.value = String(i); });
    else this.fields[0].value = String(value);
  }
}
class Body {
  set innerHTML(html) {
    this.html = html; this.controls = new Map();
    for (const id of ['game-check', 'game-next', 'game-restart', 'game-message']) this.controls.set('#' + id, new Element());
    this.controls.get('#game-next').hidden = true;
    const match = html.match(/data-task="([^"]+)"/);
    this.task = match ? new Task(rounds.find(a => a.id === match[1])) : null;
  }
  get innerHTML() { return this.html; }
  querySelector(selector) { return selector === '[data-task]' ? this.task : this.controls.get(selector); }
}
const empty = new Element();
const context = { document: { querySelector: () => empty, querySelectorAll: () => [], documentElement: { dataset: {} }, body: empty, addEventListener() {} }, window: { addEventListener() {} }, localStorage: { getItem: () => null, setItem() {} }, console, Math, setInterval, clearInterval };
vm.createContext(context);
const code = fs.readFileSync(path.join(root, 'assets/app.js'), 'utf8').split('/* ---------- Start ---------- */')[0];
vm.runInContext(code + '\nthis.gameApi = {tabLernspiel};', context);
const body = new Body();
context.gameApi.tabLernspiel(topic, body);
assert(body.innerHTML.includes('Mission Erde'));
body.querySelector('#game-check').click();
assert(!body.querySelector('#game-check').disabled, 'Missing answers must not count as attempts');
assert(body.querySelector('#game-message').textContent.includes('jedem Planeten'));
for (let i = 0; i < rounds.length; i++) {
  const task = rounds[i];
  assert.equal(body.task.data.id, task.id);
  if (task.typ === 'zahl') {
    body.task.answer('abc'); body.querySelector('#game-check').click();
    assert(!body.querySelector('#game-check').disabled, 'Invalid numeric input must not consume the round');
  }
  body.task.answer(i === 1 ? 0 : task.typ === 'mc' ? task.richtig : task.antwort);
  body.querySelector('#game-check').click();
  assert(body.task.feedback.innerHTML.includes(task.erklaerung));
  assert(body.querySelector('#game-check').disabled);
  assert(!body.querySelector('#game-next').hidden);
  body.querySelector('#game-check').handlers.click(); // Duplicate submission cannot score twice.
  body.querySelector('#game-next').click();
}
assert(body.innerHTML.includes('4 von 5 Stationen'));
assert(body.innerHTML.includes('/lernen/ziel-2'), 'Wrong answer links to its learning chapter');
body.querySelector('#game-restart').click();
assert.equal(body.task.data.id, rounds[0].id);
assert(!body.querySelector('#game-check').disabled);
console.log('✓ Mission Erde: five goals, empty/invalid input, grading, explanations, duplicate-submit guard, final score and restart.');
