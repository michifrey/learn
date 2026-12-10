/* Scientific invariants and interaction flows, independent of a browser or external packages. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const topic=JSON.parse(fs.readFileSync(path.join(root,'content/themen/rzg-sonnensystem-erde-9.json'),'utf8'));topic.id='rzg-sonnensystem-erde-9';
const source=fs.readFileSync(path.join(root,'assets/erde-aktiv.js'),'utf8');
const mod={console,Math};vm.createContext(mod);vm.runInContext(source.replace(/export /g,'')+'\nthis.api={moonState,tideState,seasonState,longitudeResult,readClock,flightStages,timePracticeSketch,renderEarthLab};',mod);
const a=mod.api,close=(x,y)=>assert(Math.abs(x-y)<1e-8,`${x} != ${y}`);
// Phase fraction, order, waxing/waning, closure of the lunar cycle.
for(const [d,f] of [[0,0],[90,.5],[180,1],[270,.5],[360,0]])close(a.moonState(d).fraction,f);
assert(a.moonState(90).y>210);assert(a.moonState(270).y<210);
assert(a.moonState(90).name.includes('zunehmend'));assert(a.moonState(270).name.includes('abnehmend'));
// Model tides: two highs, two lows, rising/falling sections, neap amplitude.
for(const t of [0,745,1490])assert.equal(a.tideState(t).label,'Hochwasser');
for(const t of [372.5,1117.5])assert.equal(a.tideState(t).label,'Niedrigwasser');
assert(a.tideState(180).label.startsWith('Ebbe'));assert(a.tideState(560).label.startsWith('Flut'));
assert(a.tideState(0,false).height<a.tideState(0,true).height);
// Northern/southern seasons, equinox, polar extremes, zenith and no zenith in Switzerland.
for(const lat of [-70,-34,0,47,70]){close(a.seasonState(90,lat).daylight,12);close(a.seasonState(270,lat).daylight,12);}
assert(a.seasonState(0,47).daylight>15);assert(a.seasonState(180,47).daylight<9);
close(a.seasonState(0,70).daylight,24);close(a.seasonState(180,70).daylight,0);
close(a.seasonState(0,-70).daylight,0);close(a.seasonState(180,-70).daylight,24);
close(a.seasonState(0,23.5).noon,90);assert(a.seasonState(0,47).noon<90);
close(a.seasonState(0,0).daylight,12);close(a.seasonState(180,0).daylight,12);
// Longitude in arcminutes; correct sign, seconds and midnight wrap.
assert.equal(a.longitudeResult(555,885,47400).time,48720);
assert.equal(a.longitudeResult(555,-90,47400).time,44820);
assert.equal(a.longitudeResult(513,483,43200).time,43080);
assert.equal(a.longitudeResult(-150,225,35100).time,36600);
assert.equal(a.longitudeResult(0,60,86300).time,140);
for(const bad of ['25:00','12:99','12:30abc','','9:6','12:30:61'])assert(Number.isNaN(a.readClock(bad,true)));
assert.equal(a.readClock('9:05'),32700);assert.equal(a.readClock('13:32:00',true),48720);
assert.equal(JSON.stringify(a.flightStages(1060,60,615,540)),JSON.stringify([{day:0,time:'16:40'},{day:1,time:'02:55'},{day:1,time:'11:55'}]));
assert.equal(a.flightStages(755,60,430,330)[2].time,'00:15');assert.equal(a.flightStages(755,60,430,330)[2].day,1);
assert.equal(a.flightStages(120,540,420,60)[0].day,-1);
// The visual scaffold follows solved steps without revealing the current answer.
const localSketch={a:555,b:885,base:47400};
const sketch0=a.timePracticeSketch(localSketch,'ort',0);
assert(sketch0.includes('Nullmeridian'));assert(sketch0.includes('9°15′ E'));assert(sketch0.includes('14°45′ E'));assert(sketch0.includes('??:??:??'));assert(!sketch0.includes('1320 s'));assert(!sketch0.includes('13:32:00'));
assert(a.timePracticeSketch(localSketch,'ort',1).includes('330′'));
assert(a.timePracticeSketch(localSketch,'ort',2).includes('1320 s'));
assert(a.timePracticeSketch(localSketch,'ort',3).includes('östlicher'));
assert(a.timePracticeSketch(localSketch,'ort',4,true).includes('13:32:00'));
const flightSketch={base:755,origin:60,duration:430,target:330};
assert(a.timePracticeSketch(flightSketch,'zone',0).includes('Tag und Zeit ?'));
const completedFlight=a.timePracticeSketch(flightSketch,'zone',3,true);
assert(completedFlight.includes('UTC+5:30'));assert(completedFlight.includes('Dienstag 00:15'));
// Use the actual site's rendering and grading helpers.
class El {
 constructor(){this.value='';this.disabled=false;this.hidden=false;this.checked=false;this.dataset={};this.handlers={};this.innerHTML='';this.textContent='';this.classList={toggle(){}};}
 addEventListener(name,cb){this.handlers[name]=cb;} setAttribute(){} focus(){}
 click(){if(!this.disabled&&!this.hidden)this.handlers.click?.({currentTarget:this});}
 change(){this.handlers.change?.({target:this});} input(){this.handlers.input?.({target:this});}
}
const empty=new El();const ctx={document:{querySelector:()=>empty,querySelectorAll:()=>[],documentElement:{dataset:{}},body:empty,addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},window:{addEventListener(){}},console,Math,setInterval,clearInterval};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'assets/app.js'),'utf8').split('/* ---------- Start ---------- */')[0]+'\nthis.h={esc,shuffle,aufgabeHTML,grade,feedbackHTML,lockTask};',ctx);
class Task extends El {
 constructor(task){super();this.data=task;this.field=new El();this.fb=new El();this.choice=[];}
 querySelector(s){return s==='.task__fb'?this.fb:s==='input:checked'?(this.choice.length?new El():null):this.field;}
 querySelectorAll(s){return s==='input:checked'?this.choice.map(v=>({value:String(v)})):[this.field];}
}
class Root {
 set innerHTML(html){
  this.html=html;this.nodes=new Map();
  for(const m of html.matchAll(/<([a-z]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){
   const e=new El(),attrs=m[2];e.disabled=/\bdisabled\b/.test(attrs);e.hidden=/\bhidden\b/.test(attrs);e.checked=/\bchecked\b/.test(attrs);e.value=attrs.match(/value="([^"]*)"/)?.[1]||'';this.nodes.set('#'+m[3],e);
  }
  const id=html.match(/data-task="([^"]+)"/)?.[1];this.task=id?new Task([...topic.aktiv.startcheck,...topic.aktiv.fehler].find(t=>t.id===id)):null;
 }
 get innerHTML(){return this.html;}
 querySelector(s){return s==='[data-task]'?this.task:this.nodes.get(s);}
 querySelectorAll(s){return [];}
}
const el=new Root(),render=route=>a.renderEarthLab(topic,el,route,ctx.h),get=s=>el.querySelector('#'+s);
for(const route of ['', 'planeten','mond','gezeiten','zeit','jahreszeiten','erklaeren','startcheck','fehler']){
 render(route);assert(!el.innerHTML.includes('undefined'));assert(get('earth-nav'));
}
render('mond');get('moon-angle').value='180';get('moon-angle').input();assert(get('moon-output').textContent.includes('100 %'));
get('earth-labels').checked=false;get('earth-labels').change();assert(!get('moon-output').textContent.includes('Vollmond'));
render('gezeiten');get('tide-quarter').click();assert(get('tide-output').textContent.includes('12:42:30'));assert(get('tide-output').textContent.includes('Niedrigwasser'));
get('tide-quarter').click();assert(get('tide-output').textContent.includes('18:55:00'));get('tide-reset').click();assert(get('tide-output').textContent.includes('06:30:00'));
render('jahreszeiten');get('season-place').value='70';get('season-place').change();assert(get('season-output').innerHTML.includes('Polartag'));
get('season-angle').value='180';get('season-angle').input();assert(get('season-output').innerHTML.includes('Polarnacht'));
get('season-place').value='0';get('season-place').change();assert(get('season-output').innerHTML.includes('ganzjährig'));
render('zeit');get('time-check').click();assert(get('time-feedback').textContent.includes('gültige'));assert(!get('time-check').disabled);
get('time-answer').value='2';get('time-check').click();assert(get('time-feedback').textContent.includes('Noch nicht'));assert(get('time-next').hidden);
for(const value of ['330','1320','ost','13:32:00']){get('time-answer').value=value;get('time-check').click();assert(get('time-check').disabled);get('time-next').click();}
assert(el.innerHTML.includes('Alle Schritte geschafft'));assert(el.innerHTML.includes('13:32:00'));
get('time-zone').click();for(const [time,day] of [['16:40','0'],['02:55','1'],['11:55','1']]){get('time-answer').value=time;get('time-day').value=day;get('time-check').click();assert(get('time-check').disabled);get('time-next').click();}assert(el.innerHTML.includes('Dienstag 11:55'));
render('erklaeren');get('explain-notes').value='Meine eigene Erklärung';get('explain-reveal').click();assert(!get('explain-solution').hidden);assert.equal(get('explain-notes').value,'Meine eigene Erklärung');get('explain-reveal').click();assert(get('explain-solution').hidden);
render('startcheck');get('quiz-check').click();assert(!get('quiz-check').disabled);
for(const [i,t] of topic.aktiv.startcheck.entries()){
 assert.equal(el.task.data.id,t.id);if(t.typ==='mc')el.task.choice=[i===4?1:t.richtig];else el.task.field.value=String(t.antwort);
 get('quiz-check').click();get('quiz-check').handlers.click(); // Double-submit guard.
 assert(el.task.fb.innerHTML.includes(t.erklaerung));get('quiz-next').click();
}
assert(el.innerHTML.includes('9 von 10'));assert(el.innerHTML.includes('1/2 richtig'));assert(el.innerHTML.includes('aktiv/gezeiten'));assert(!el.innerHTML.includes('beherrscht!'));get('quiz-again').click();assert.equal(el.task.data.id,'start-1');
// Original goals, decks, exams and existing practice are retained.
assert.equal(topic.lernziele.length,5);assert.equal(topic.karten.length,45);assert.equal(topic.uebungen.length,35);
for(const goal of topic.lernziele){assert.equal(topic.aktiv.startcheck.filter(x=>x.lernziel===goal.id).length,2);assert.equal(topic.aktiv.fehler.filter(x=>x.lernziel===goal.id).length,2);assert(topic.aktiv.erklaeren.some(x=>x.lernziel===goal.id));}
for(const name of ['erde','mond','sonne'])assert(fs.existsSync(path.join(root,'content/img/erde-aktiv/'+name+'.webp')));
console.log('✓ Earth active: physical invariants, local/UTC calculations, invalid input and retry, all eight views, label toggle, self-check, diagnostic scoring and duplicate-submit guard.');
