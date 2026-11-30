/* Exercise the actual practice handler: answering locks text, not self-assessment. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const topic = JSON.parse(fs.readFileSync(path.join(root, 'content/themen/rzg-absolutismus-aufklaerung-revolution.json'), 'utf8'));
topic.id = 'rzg-absolutismus-aufklaerung-revolution';
topic.uebungen = topic.uebungen.slice(0, 1);
let criteria = [];
const element = () => ({ hidden: false, disabled: false, textContent: '', handlers: {},
  addEventListener(name, fn) { this.handlers[name] = fn; },
  removeEventListener(name) { delete this.handlers[name]; },
  focus() {}, insertAdjacentHTML() {}, classList: { toggle() {} },
});
const input = element(), check = element(), skip = element(), empty = element();
const feedback = { ...element(), set innerHTML(value) {
  this.html = value;
  criteria = [...value.matchAll(/data-p="([\d.]+)"/g)].map(m => ({
    disabled: false, checked: false, dataset: { p: m[1] },
  }));
}, get innerHTML() { return this.html || ''; },
querySelectorAll(selector) { return criteria.filter(c => !selector.includes(':checked') || c.checked); } };
const task = { querySelector: () => feedback,
  querySelectorAll(selector) { return selector === 'input, select, textarea' ? [input, ...criteria] : []; } };
const body = { ...element(), querySelector: () => task, querySelectorAll: () => [] };
const nodes = { '#check': check, '#skip': skip };
const document = { querySelector: selector => nodes[selector] || empty,
  querySelectorAll: () => [], documentElement: { dataset: {} }, body: empty,
  addEventListener() {} };
const context = { document, localStorage: { getItem: () => null, setItem() {} },
  window: { addEventListener() {} }, Math, console, setInterval, clearInterval };
vm.createContext(context);
const app = fs.readFileSync(path.join(root, 'assets/app.js'), 'utf8').split('/* ---------- Start ---------- */')[0];
vm.runInContext(app + '\nthis.api = { tabUeben, getProgress };', context);
context.api.tabUeben(topic, body);
check.handlers.click({ currentTarget: check });
assert.equal(input.disabled, true, 'Original answer must lock after revealing the solution');
assert.equal(criteria.length, topic.uebungen[0].kriterien.length);
assert(criteria.every(c => !c.disabled), 'Self-assessment checkboxes must remain interactive');
criteria.forEach(c => { c.checked = true; });
check.onclick();
assert(criteria.every(c => c.disabled), 'Criteria lock after accepting the assessment');
assert.equal(context.api.getProgress(topic.id).aufgaben['frage-01'].ok, true);
assert.equal(check.textContent, 'Abschliessen');
console.log('✓ Open answers: solution reveal, editable criteria, full-score recording and final lock verified.');
