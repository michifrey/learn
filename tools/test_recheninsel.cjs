const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),strip=s=>s.replace(/^import .*;\n/gm,'').replace(/export /g,'');
const training=vm.createContext({});vm.runInContext(strip(read('assets/learning-training.js'))+';this.reviewUpdate=reviewUpdate;',training);
const ctx=vm.createContext({reviewUpdate:training.reviewUpdate});vm.runInContext(strip(read('assets/plus-minus-1000.js')),ctx);vm.runInContext(strip(read('assets/mental-math-games.js')),ctx);vm.runInContext(strip(read('assets/recheninsel.js'))+';this.api={newTurn,selectPart,expectedAnswer,submitAnswer,turnHint,revealTurn,brickOptions,bridgeChoices,bridgeScene,balanceScene};',ctx);const a=ctx.api;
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
const comparisons=new Set();
for(let level=0;level<3;level++)for(let index=0;index<500;index++){
 const bridge=a.newTurn('bruecke',level,index,rng),p=bridge.p,sign=p.mode==='plus'?1:-1;
 assert.equal(p.pivot%p.base,0);
 assert(p.gap>0&&p.gap<p.base);
 assert.equal(p.a+sign*p.gap,p.pivot);
 assert.equal(p.gap+p.rest,p.b);
 assert.equal(p.answer,p.a+sign*p.b);
 assert([p.a,p.answer,p.pivot].every(value=>value>=0&&value<=1000));
 assert.equal(a.submitAnswer(bridge,''),'invalid');
 assert.equal(a.submitAnswer(bridge,String(p.gap+1)),'wrong');
 assert.equal(bridge.stage,0);
 assert.equal(a.submitAnswer(bridge,String(p.gap)),'correct');
 assert.match(a.bridgeScene(bridge),/data-ri-bridge-stage="1"/);
 assert.equal(a.expectedAnswer(bridge),p.answer);
 assert.equal(a.submitAnswer(bridge,String(p.answer)),'complete');
 assert.match(a.bridgeScene(bridge),/data-ri-bridge-stage="2"/);
 for(const [answer,aim] of [[p.gap,'gap'],[p.answer,'landing']]){
  const values=a.bridgeChoices(answer,aim,rng);
  assert.equal(new Set(values).size,4);
  assert(values.includes(answer)&&values.every(value=>value>=0&&value<=1000));
 }
 const scale=a.newTurn('waage',level,index,rng),q=scale.p,op=q.mode==='plus'?1:-1;
 assert.equal(q.left,q.a+op*q.b);
 assert.equal(q.right,q.rightA+op*q.rightB);
 assert.equal(q.equalA+op*q.rightB,q.left);
 assert.equal(q.right-q.left,q.difference);
 assert([q.a,q.b,q.rightA,q.rightB,q.left,q.right].every(value=>value>=0&&value<=1000));
 comparisons.add(q.answer);
 assert.match(a.balanceScene(scale),/data-ri-balance-tilt="0"/);
 assert.equal(a.submitAnswer(scale,String(q.answer)),'complete');
 assert.equal(Number(a.balanceScene(scale).match(/data-ri-balance-tilt="([^"]+)"/)[1]),(1-q.answer)*9);
}
assert.equal(comparisons.size,3);
for(const kind of ['bruecke','waage']){
 const turn=a.newTurn(kind,2,1,rng);assert(a.revealTurn(turn));assert(turn.assisted&&turn.complete);assert.equal(a.submitAnswer(turn,''),'locked');
}
const topic=JSON.parse(read('content/themen/mathe-plus-minus-1000.json'));assert.equal(topic.lernspiel.typ,'recheninsel');assert.deepEqual(topic.lernspiel.spiele,['bruecke','waage','schatz','mauer','sprung']);assert(read('assets/recheninsel.css').includes('prefers-reduced-motion'));assert(read('assets/app.js').includes('renderRecheninsel'));
console.log('✓ Recheninsel: 7500 generated tasks, exact decompositions and comparisons, arbitrary jump order, solvable walls, bounded choices and reliable retries.');
