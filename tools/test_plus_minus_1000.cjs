const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const ctx=vm.createContext({});
const training=vm.createContext({});vm.runInContext(read('assets/learning-training.js').replace(/export /g,'')+'\nthis.reviewUpdate=reviewUpdate;',training);ctx.reviewUpdate=training.reviewUpdate;
vm.runInContext(read('assets/plus-minus-1000.js').replace(/^import .*;\n/m,'').replace(/export /g,'')+'\nthis.api={splitHZE,arithmeticSteps,makeProblem,readInteger,wallHint};',ctx);
const a=ctx.api;
for(let n=0;n<=1000;n++){assert.equal(a.splitHZE(n).reduce((x,y)=>x+y,0),n);assert.equal(a.readInteger(String(n)),n);}
for(const bad of ['', '12cm','4.5','1e2','1 2','-1','+12','0x12','Infinity'])assert.equal(a.readInteger(bad),null);
for(const mode of ['plus','minus'])for(let x=0;x<=1000;x+=13)for(let y=0;y<=1000;y+=17){
 if(mode==='plus'?x+y>1000:y>x)continue;
 for(const strategy of ['schritte','geschickt']){
  const ss=a.arithmeticSteps(x,y,mode,strategy);assert.equal(ss.at(-1).answer,mode==='plus'?x+y:x-y);
  for(const s of ss){assert(s.answer>=0&&s.answer<=1000);if(!s.sum)assert.equal(s.from+s.change,s.answer);}
 }
}
assert.throws(()=>a.arithmeticSteps(800,300,'plus'));assert.throws(()=>a.arithmeticSteps(12,45,'minus'));
let seed=913;const rng=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
for(const mode of ['plus','minus','mauer'])for(let level=0;level<3;level++)for(let n=0;n<500;n++){
 const p=a.makeProblem(mode,level,rng);
 if(mode!=='mauer'){assert(p.answer>=0&&p.answer<=1000);assert.equal(p.answer,mode==='plus'?p.a+p.b:p.a-p.b);continue;}
 assert(p.values.every(x=>Number.isInteger(x)&&x>0&&x<=1000));assert.equal(p.values[3],p.values[0]+p.values[1]);assert.equal(p.values[4],p.values[1]+p.values[2]);assert.equal(p.values[5],p.values[3]+p.values[4]);
 const solved=new Set();while(solved.size<p.hidden.length){const i=p.hidden.find(i=>!solved.has(i)&&a.wallHint(p,i,solved));assert.notEqual(i,undefined,'Wall must be solvable by adjacent addition/subtraction.');const hint=a.wallHint(p,i,solved).split(' ');assert.equal(hint[1]==='+'?Number(hint[0])+Number(hint[2]):Number(hint[0])-Number(hint[2]),p.values[i]);solved.add(i);}
}
const topic=JSON.parse(read('content/themen/mathe-plus-minus-1000.json')),index=JSON.parse(read('content/index.json'));
assert.equal(index.themen.filter(t=>t.id==='mathe-plus-minus-1000'&&t.klasse===3).length,1);
assert.equal(topic.lernziele.length,3);assert.equal(topic.uebungen.length,37);assert.equal(topic.karten.length,14);
assert.deepEqual(topic.pruefungen.map(e=>e.aufgaben.reduce((n,t)=>n+(t.punkte??1),0)),[12,56]);
for(const q of [...topic.uebungen,...topic.pruefungen.flatMap(e=>e.aufgaben)]){
 if(q.typ==='zahl'){const m=q.frage.match(/^(\d+) ([+−]) (\d+) =/);assert(m);assert.equal(q.antwort,m[2]==='+'?+m[1]+ +m[3]:+m[1]- +m[3]);assert.equal(q.toleranz,0);}
 if(q.typ==='offen')assert.equal(q.kriterien.reduce((n,c)=>n+c.punkte,0),q.punkte);
}
for(const q of topic.uebungen.filter(t=>t.bild)){
 const svg=read(q.bild);assert(svg.includes('?'),'Do not show the solved wall before answering.');
}
for(const s of ['Yara','Frey','32 / 56','image-179736','Unterschrift'])assert(!JSON.stringify(topic).includes(s));
console.log('✓ Primary arithmetic: exact steps and rounding, 4500 generated problems, solvable walls, strict input, 37 authored exercises and exam scores.');
