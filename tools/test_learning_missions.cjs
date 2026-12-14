const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const context=vm.createContext({});vm.runInContext(read('assets/learning-missions.js').replace(/export /g,'')+'\nthis.api={missionSummary,missionTarget,missionSuggestions,localDate};',context);
const {missionSummary,missionTarget,missionSuggestions,localDate}=context.api;
const now=new Date(2026,11,14,15),today=new Date(2026,11,14,8).getTime(),yesterday=new Date(2026,11,13,8).getTime(),past=new Date(2026,11,4,8).getTime(),future=new Date(2026,11,15,8).getTime();
const record=(t,history=[])=>({ok:false,t,review:{history:history.map(t=>({t,outcome:'wrong'}))}});
const data={'missions:v1':{target:5},'p:a':{aufgaben:{x:record(today,[yesterday,today,today+1]),y:record(today),z:record(past),future:record(future)}},'p:b':{aufgaben:{x:record(today,[past,today])}},'training:v1:mathe-tricks':{history:[{t:today,skill:'a'},{t:today+1,skill:'a'},{t:yesterday,skill:'b'},{t:future,skill:'c'}]},'training:v1:pythagoras':{history:[{t:today,skill:'a'}]},'learner:p2:p:a':{aufgaben:{x:record(today)}}};
const s=missionSummary(data,now);assert.equal(s.today,'2026-12-14');assert.equal(s.practice,3);assert.equal(s.review,2);assert.equal(s.training,2);assert.equal(s.total,5);assert(s.complete);assert.equal(s.activeDays,2);assert.equal(s.week.length,7);assert.equal(s.week[5].total,2);
const withGames=missionSummary({...data,'games:v1':[{t:today,topic:'a'},{t:today+1,topic:'a'},{t:today,topic:'b'},{t:yesterday,topic:'a'}]},now);assert.equal(withGames.games,2);assert.equal(withGames.total,7);
assert.equal(missionTarget(100),3);assert.equal(missionSummary({},now).total,0);assert(!missionSummary({},now).complete);
const after=missionSummary(data,new Date(2026,11,15,0,0));assert.equal(after.total,0);assert.equal(after.activeDays,2);assert(!after.complete);
for(const month of [0,2,9,11]){const date=new Date(2026,month,1,12);const x=missionSummary({},date);assert.equal(x.week.length,7);assert.equal(new Set(x.week.map(d=>d.date)).size,7);assert.equal(x.week.at(-1).date,localDate(date));}
for(let n=1;n<=100;n++){const t=missionSummary({'p:a':{aufgaben:{x:record(today,Array.from({length:n},(_,i)=>today+i))}}},now);assert.equal(t.total,1);}
const topics=[{id:'a',uebungen:[{id:'x'},{id:'y'}]}],planner={practiceHref:(t,ids)=>'#/'+t.id+'/'+ids.join(',')};
const suggestions=missionSuggestions(s,{daily:[{type:'practice',taskIds:['x'],href:'#/exact',reason:'Prüfung'}],due:2},topics,{},planner);assert.equal(suggestions[0].href,'#/exact');assert.equal(suggestions[1].href,'#/wiederholen');
assert.equal(missionSuggestions(s,{daily:[],due:0},topics,{a:{aufgaben:{x:{ok:true}}}},planner)[0].href,'#/a/y');
assert(read('assets/app.js').includes('a === "missionen"'));assert(read('index.html').includes('data-nav="missionen"'));
console.log('✓ Learning missions: unique tasks and skills, earlier-day review subset, local-day boundaries, optional goal and exact practice routes.');
