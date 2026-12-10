/* Independent calculations, accepted inputs, content coverage and route integration. */
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict'), path = require('node:path');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'assets/mathe-tricks.js'), 'utf8');
const ctx = vm.createContext({});
vm.runInContext(source.replace(/export /g, '') + '\nthis.api = { readMathNumber, percentSwap };', ctx);
const { readMathNumber, percentSwap } = ctx.api;
for (const [text, n] of [['0',0],['3,5',3.5],[' 12.25 ',12.25],['.5',.5],['-2',-2]]) assert.equal(readMathNumber(text), n);
for (const text of ['', ' ', '3abc', '4/5', 'NaN', 'Infinity', '1,2,3', '4 5', '2+2']) assert.equal(readMathNumber(text), null);
for (let a=0; a<=1000; a+=5) for (let b=0; b<=1000; b+=25) {
  const left=percentSwap(a,b), right=percentSwap(b,a);
  assert.equal(left.result, right.result);
  assert(Math.abs(left.result-(a/100)*b)<1e-8);
}
for (const [a,b] of [[-1,8],[8,-1],[1001,3],[3,1000001],[null,8],[NaN,8],[8,Infinity]]) assert.equal(percentSwap(a,b),null);
assert.equal(percentSwap(0,50).result,0);
assert.equal(percentSwap(12.5,80).result,10);
const data = JSON.parse(fs.readFileSync(path.join(root,'content/mathe-tricks.json'),'utf8'));
// Arithmetic written independently of the shortcut, including carries and reduced fractions.
const expected = {
 'prozent-tauschen':[.04*75,.16*25,.12*50],
 'zehner-freund':[27+8,56+7,78+6],
 'runden-ausgleichen':[64-19,48+29,152-98],
 'mal-neun':[9*6,9*14,9*23],
 'halbieren-verdoppeln':[14*5,24*25,32*125],
 'mal-fuenf':[18*5,28*25,7*25],
 'mal-elf':[34*11,67*11,99*11],
 'quadrat-fuenf':[25**2,65**2,105**2],
 'prozent-bausteine':[.15*60,.21*200,.35*80],
 'bruch-prozent':[.25*84,.75*32,.2*65],
 'kuerzen':[[2*9,3*4],[5*3,6*10],[7*6,12*7]].map(([a,b])=>{const gcd=(x,y)=>y?gcd(y,x%y):x;return b/gcd(a,b);}),
 'bruch-dividieren':[(3/4)/(1/4),(2/3)/(1/6),(5/6)/(5/12)]
};
assert.equal(data.tricks.length,12);
const ids = new Set();
for(const t of data.tricks) {
  assert(!ids.has(t.id));ids.add(t.id);
  for(const field of ['titel','merksatz','beispiel','warum','achtung']) assert(t[field]?.trim(),`${t.id}: ${field}`);
  assert(['Kopfrechnen','Brüche','Prozente'].includes(t.kategorie));
  assert(['Start','Aufbau','Knobel'].includes(t.niveau));
  assert(t.schritte.length>=2);
  assert.equal(t.aufgaben.length,3);
  t.aufgaben.forEach((q,i)=>{assert(q.frage&&q.weg); assert(Math.abs(q.antwort-expected[t.id][i])<1e-9,`${t.id} ${i}`);});
}
const app=fs.readFileSync(path.join(root,'assets/app.js'),'utf8');
assert(app.includes('a === "mathe-tricks"'));
assert(app.includes('renderMathTricks(view'));
assert.equal((app.match(/\$\{mathTricksEntry\(\)\}/g)||[]).length,3); // welcome, Volksschule, Sek II
assert(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('data-nav="mathe-tricks"'));
console.log('✓ Mathe-Tricks: 12 complete tricks, 36 independent calculations, percentage symmetry, zero/decimals/limits, strict inputs and entrypoints for all pathways.');
