const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const api=(p,names)=>{const ctx=vm.createContext({});vm.runInContext(read(p).replace(/export /g,'')+'\nthis.api={'+names+'};',ctx);return ctx.api;};
const review=api('assets/learning-review.js','topicEvidence,reviewLink'),planner=api('assets/exam-planner.js','buildPlan,practiceHref,dayNumber,dayText'),{buildCoach}=api('assets/learning-coach.js','buildCoach');
const today='2026-12-14',now=Date.UTC(2026,11,14,12),day=86400000;
const topic={id:'demo',titel:'Demo',lernziele:[{id:'g',kurz:'Grundlagen'},{id:'h',kurz:'Transfer'}],lernen:[{id:'kap',titel:'Erklärung',lernziele:['g']}],uebungen:[{id:'a',typ:'zahl',frage:'2+2?',lernziel:'g'},{id:'b',typ:'offen',frage:'Erkläre',lernziel:'g'},{id:'c',typ:'zahl',frage:'3+3?',lernziel:'h'},{id:'d',typ:'zahl',frage:'4+4?',lernziel:'g'}],pruefungen:[{id:'e',titel:'Test',richtzeit:20}]};
const wrong={ok:false,t:now,review:{outcome:'wrong',streak:0,due:now,t:now,history:[{t:now-day,outcome:'wrong'},{t:now,outcome:'wrong'}]}};
const correct={ok:true,t:now-day,review:{outcome:'correct',streak:1,due:now,t:now-day,history:[{t:now-day,outcome:'correct'}]}};
const data={'p:demo':{aufgaben:{a:wrong,b:correct},karten:{},pruefungen:{}},'examPlanner:v1':{budget:25,spent:{[today]:3},exams:[{id:'ex',title:'Prüfung',topic:'demo',date:'2026-12-16',goals:['g'],created:now,done:{}}]}};
const run=(d,topics=[topic])=>buildCoach({data:d,topics,review,planner,now,today});
const c=run(data);assert.equal(c.exams.length,1);assert.equal(c.exams[0].total,3);assert.equal(c.exams[0].unattempted,1);assert.equal(c.exams[0].due,2);assert.equal(c.exams[0].days,2);assert.equal(c.repeated.length,1);assert.equal(c.repeated[0].errors,2);assert.equal(c.repeated[0].explain,'#/t/demo/lernen/kap');assert.equal(c.due,2);
const dailyTasks=c.daily.filter(u=>u.type==='practice'||u.type==='review').flatMap(u=>Array.from(u.taskIds));assert.equal(dailyTasks.length,new Set(dailyTasks).size);assert(c.minutes+3<=25);
assert(c.daily.every(u=>u.href.startsWith('#/t/demo/')));
const missing=run(data,[]);assert.equal(missing.exams[0].missing,true);assert.equal(missing.daily.length,0);
const stale=run({...data,'examPlanner:v1':{...data['examPlanner:v1'],exams:[{...data['examPlanner:v1'].exams[0],goals:['missing']}]}});assert(stale.exams[0].missing);
const fresh=run({});assert.equal(fresh.repeated.length,0);assert.equal(fresh.daily.length,1);assert.equal(fresh.daily[0].type,'read');
const onlyReview=run({'p:demo':data['p:demo'],'examPlanner:v1':{budget:5,spent:{[today]:0},exams:[]}});assert.equal(onlyReview.minutes,2);assert.equal(onlyReview.daily[0].taskIds[0],'a');assert.equal(onlyReview.remaining,3);
for(let budget=5;budget<=120;budget+=5)for(let spent=0;spent<=125;spent+=5){
 const d={...data,'examPlanner:v1':{...data['examPlanner:v1'],budget,spent:{[today]:spent}}};const r=run(d);assert(r.minutes<=Math.max(0,budget-spent));assert(r.remaining>=0);
}
assert(read('assets/app.js').includes('a === "coach"'));assert(read('index.html').includes('data-nav="coach"'));assert(read('assets/learning-path.js').includes('#/coach'));
console.log('✓ Learning coach: exam scope, missing scope, repeated errors, exact task links, daily capacity (624 scenarios), empty-profile starter.');
