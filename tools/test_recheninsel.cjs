const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),strip=s=>s.replace(/^import .*;\n/gm,'').replace(/export /g,'');
const training=vm.createContext({});vm.runInContext(strip(read('assets/learning-training.js'))+';this.reviewUpdate=reviewUpdate;',training);
const ctx=vm.createContext({reviewUpdate:training.reviewUpdate});vm.runInContext(strip(read('assets/plus-minus-1000.js')),ctx);vm.runInContext(strip(read('assets/recheninsel.js'))+';this.api={newTurn,selectPart,expectedAnswer,submitAnswer,turnHint,revealTurn,brickOptions};',ctx);const a=ctx.api;
let seed=881;const rng=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
for(const kind of ['schatz','mauer','sprung'])for(let level=0;level<3;level++)for(let n=0;n<500;n++){
 const t=a.newTurn(kind,level,n,rng),answer=t.p.mode==='plus'?t.p.a+t.p.b:t.p.a-t.p.b;
 assert.equal(a.submitAnswer(t,''),'invalid');assert.equal(t.mistakes,0);assert(a.turnHint(t));
 assert.equal(a.submitAnswer(t,String(a.expectedAnswer(t)+1)),'wrong');assert.equal(t.mistakes,1);assert(!t.complete);
 let attempts=0;while(!t.complete){assert(++attempts<=3);const expected=a.expectedAnswer(t);if(kind==='mauer'){const options=a.brickOptions(expected,rng);assert.equal(options.length,4);assert.equal(new Set(options).size,4);assert(options.includes(expected));assert(options.every(n=>Number.isInteger(n)&&n>=0&&n<=1000));}
  assert(['correct','complete'].includes(a.submitAnswer(t,String(expected))));
 }
 if(kind==='sprung'){assert.equal(t.current,answer);assert.equal(t.path[0].from,t.p.a);assert.equal(t.path.at(-1).to,answer);assert(t.path.every(s=>t.p.mode==='plus'?s.to>s.from:s.to<s.from));}
 assert.equal(a.submitAnswer(t,'1'),'locked');assert.equal(a.revealTurn(t),false);assert.equal(a.selectPart(t,0),false);
 const revealed=a.newTurn(kind,level,n,rng);assert(a.revealTurn(revealed));assert(revealed.assisted&&revealed.complete);assert(!a.revealTurn(revealed));
}
for(const strategy of ['mauer','sprung']){
 const t=a.newTurn(strategy,2,0,()=>.5);assert.equal(a.selectPart(t,99),false);
 if(strategy==='sprung'){assert(a.selectPart(t,2));const target=a.expectedAnswer(t);assert.equal(target,t.p.a+t.p.b%10);a.submitAnswer(t,String(target));assert(!a.selectPart(t,2));}
}
assert.throws(()=>a.newTurn('other'));assert.throws(()=>a.newTurn('schatz',3));
const topic=JSON.parse(read('content/themen/mathe-plus-minus-1000.json'));assert.equal(topic.lernspiel.typ,'recheninsel');assert.deepEqual(topic.lernspiel.spiele,['schatz','mauer','sprung']);assert(read('assets/recheninsel.css').includes('prefers-reduced-motion'));assert(read('assets/app.js').includes('renderRecheninsel'));
console.log('✓ Recheninsel: 4500 game tasks, exact jumps in both directions, arbitrary jump order, solvable walls, unique bounded bricks, invalid inputs, retries, reveal and completion locks.');
