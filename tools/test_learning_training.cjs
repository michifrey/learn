const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const ctx=vm.createContext({});
vm.runInContext(read('assets/learning-training.js').replace(/export /g,'')+'\nthis.api={SKILLS,generateTask,checkAnswer,reviewUpdate,dueSkills,selectSkills,diagnosticLevel,trainingFigure};',ctx);
const {SKILLS,generateTask,checkAnswer,reviewUpdate,dueSkills,selectSkills,diagnosticLevel,trainingFigure}=ctx.api;
const r=x=>Math.round(x*100)/100;
const independent={
 add:([a,b])=>a+b,times9:([a])=>a*9,divide5:([a])=>a/5,times25:([a])=>a*25,percent:([p,x])=>p/100*x,
 fraction:([z,d,x])=>z*x/d,times99:([a])=>99*a,square5:([a])=>100*a*a+100*a+25,near100:([a,b])=>10000-100*a-100*b+a*b,
 hypotenuse:([a,b])=>r(Math.sqrt(a*a+b*b)),cathetus:([c,a])=>r(Math.sqrt(c*c-a*a)),angle:([a])=>90-a,
 ladder:([c,a])=>Math.sqrt(c*c-a*a),rectangle:([a,b])=>r(Math.sqrt(a*a+b*b)),coords:([a,b])=>r(Math.sqrt(a*a+b*b)),
 space:([a,b,c])=>r(Math.sqrt(a*a+b*b+c*c)),roof:([w,h])=>r(Math.sqrt(w*w+4*h*h)),pyramid:([w,h])=>r(w*Math.sqrt(w*w+4*h*h))};
let seed=41;const rng=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
for(const [domain,skills] of Object.entries(SKILLS)){
 for(const [id] of skills)for(let i=0;i<100;i++){const q=generateTask(id,rng);assert(q.q&&q.hint&&q.explain);assert(Math.abs(q.answer-independent[id](q.args))<1e-8,id);assert.equal(checkAnswer(String(q.answer).replace('.',','),q.answer),true);}
 if(domain==='pythagoras'){
  for(const [id] of skills)for(let i=0;i<30;i++){
   const diagram=trainingFigure(generateTask(id,rng));
   assert(diagram.includes('<svg')&&diagram.includes('aria-label=')&&!/NaN|Infinity|undefined/.test(diagram),id);
  }
 }
 for(let l=0;l<3;l++){const selected=selectSkills(domain,l,'level',{},0,rng);assert.equal(selected.length,10);assert(selected.every(id=>skills.some(s=>s[0]===id&&s[2]===l)));}
 const diag=selectSkills(domain,0,'diagnostic',{},0,rng);assert.equal(diag.length,6);assert.equal(diagnosticLevel(diag.map(skill=>({skill,outcome:'correct'})),domain),2);
 assert.equal(diagnosticLevel(diag.map((skill,i)=>({skill,outcome:i===2?'wrong':'correct'})),domain),1);
 const skill=skills[0][0];const review={[skill]:reviewUpdate(null,'wrong',100)};
 assert.equal(dueSkills(domain,review,100).length,1);assert(selectSkills(domain,2,'review',review,100,rng).every(s=>s===skill));
}
const day=86400000;let state=reviewUpdate(null,'correct',0);assert.equal(state.due,day);state=reviewUpdate(state,'correct',100);assert.equal(state.streak,1);assert.equal(state.due,day);state=reviewUpdate(state,'correct',day);assert.equal(state.due,4*day);state=reviewUpdate(state,'assisted',4*day);assert.equal(state.streak,0);assert.equal(state.due,4*day);
for(const x of ['', '12cm','4/5','Infinity','1,2,3'])assert.equal(checkAnswer(x,12),null);
assert.equal(checkAnswer('13',12),false);
const triangle=trainingFigure(generateTask('hypotenuse',()=>0));
assert(triangle.includes('>3 cm<')&&triangle.includes('>4 cm<')&&triangle.includes('>?<'));
assert(!triangle.includes('>5 cm<'));
const app=read('assets/app.js');assert(app.includes('a === "training"'));assert(read('assets/mathe-tricks.js').includes('#/training/mathe-tricks'));assert(read('assets/learning-path.js').includes('#/training/pythagoras'));
console.log('✓ 1800 generated calculations, input validation, level selection, diagnostic and review scheduling.');
