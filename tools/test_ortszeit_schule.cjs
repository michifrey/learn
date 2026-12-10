/* Independent numeric expectations and real event handlers for school-time practice. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
function load(file,expose){const c={console,Math};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(root,file),'utf8').replace(/export /g,'')+'\nthis.api={'+expose+'}',c);return c.api;}
const earth=load('assets/erde-aktiv.js','SCHOOL_TIME_PAIRS,longitudeResult,timePracticeSketch,renderEarthLab');
const school=load('assets/zeit-schultraining.js','SCHOOL_TIME_CITIES,schoolOffset,schoolClock,schoolCivilTime,schoolCoordinate,schoolGridMap,renderSchoolTime');
const topic=JSON.parse(fs.readFileSync(path.join(root,'content/themen/rzg-sonnensystem-erde-9.json')));topic.id='rzg-sonnensystem-erde-9';
const expected=[[462,1848,'ost',45048],[1025,4100,'west',39100],[1487,5948,'west',37252],[2030,8120,'west',35080],[926,3704,'west',39496]];
assert.equal(earth.SCHOOL_TIME_PAIRS.length,5);
for(const [i,q] of earth.SCHOOL_TIME_PAIRS.entries()){
 const r=earth.longitudeResult(q.a,q.b,43200),e=expected[i];assert.deepEqual([r.arcminutes,r.seconds,r.direction,r.time],e);
 const sketch=earth.timePracticeSketch({...q,base:43200},'ort',0);assert(sketch.includes(q.aName));assert(sketch.includes(q.bName));assert(!sketch.includes(`${r.seconds} s Zeitunterschied`));
}
// Check published original requirements and original material independently via snapshot hashes.
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const preserved={goals:topic.lernziele,cards:topic.karten.slice(0,32),practice:topic.uebungen.slice(0,20),exams:topic.pruefungen.slice(0,2)};
const snapshots=JSON.parse(fs.readFileSync(path.join(root,'tools/fixtures/erde-original-time-baseline.json')));
for(const [k,v] of Object.entries(preserved))assert.equal(hash(v),snapshots[k],`Original ${k} changed`);
const exam=topic.pruefungen.find(x=>x.id==='zeit-schulblatt-34');assert.equal(exam.aufgaben.length,8);assert.equal(exam.aufgaben.reduce((s,x)=>s+x.punkte,0),34);
for(const t of exam.aufgaben)assert.equal(t.kriterien.reduce((s,x)=>s+x.punkte,0),t.punkte);
const times={january:['03:00','06:00','11:00','12:00','13:00','20:00','00:00'],august:['04:00','07:00','12:00','13:00','14:00','20:00','23:00']};
for(const season of Object.keys(times))for(const [i,c] of school.SCHOOL_TIME_CITIES.entries()){
 const r=school.schoolCivilTime(c,season,'mez');assert.equal(r.time,times[season][i]);assert.equal(r.day,season==='january'&&i===6?1:0);assert.equal(r.utc,'11:00');
 const swiss=school.schoolCivilTime(c,season,'swiss');assert.equal(swiss.utc,season==='august'?'10:00':'11:00');
}
assert.equal(school.schoolCivilTime(school.SCHOOL_TIME_CITIES[5],'august','swiss').time,'19:00');
assert.equal(school.schoolCivilTime(school.SCHOOL_TIME_CITIES[6],'august','swiss').time,'22:00');
assert.equal(school.schoolCoordinate(-41-17/60,'lat'),'41°17′ S');assert.equal(school.schoolCoordinate(-7/60,'lon'),'0°07′ W');
assert.equal(school.schoolOffset(330),'UTC+5:30');assert.equal(school.schoolClock(-1),'23:59');
class E{constructor(attrs=''){this.value=attrs.match(/value="([^"]*)"/)?.[1]||'';this.hidden=/\bhidden\b/.test(attrs);this.disabled=/\bdisabled\b/.test(attrs);this.handlers={};this.textContent='';this.innerHTML='';}addEventListener(n,f){this.handlers[n]=f;}click(){if(!this.hidden&&!this.disabled)this.handlers.click?.({target:this});}change(){this.handlers.change?.({target:this});}}
class Root{set innerHTML(h){this.html=h;this.nodes=new Map();for(const m of h.matchAll(/<\w+\b([^>]*\bid="([^"]+)"[^>]*)>/g))this.nodes.set('#'+m[2],new E(m[1]));}get innerHTML(){return this.html;}querySelector(s){return this.nodes.get(s);}querySelectorAll(){return[];}}
const el=new Root(),get=id=>el.querySelector('#'+id);const helpers={esc:String,shuffle:x=>x};
earth.renderEarthLab(topic,el,'zeit',helpers);
for(let i=4;i<9;i++){
 get('time-example').value=String(i);get('time-example').change();const e=expected[i-4];assert(el.innerHTML.includes('Schulaufgabe'));
 const clock=s=>`${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor(s/60)%60).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
 for(const answer of [e[0],e[1],e[2],clock(e[3])]){get('time-answer').value=String(answer);get('time-check').click();assert(get('time-check').disabled,`pair ${i}: ${answer}`);get('time-next').click();}
 assert(el.innerHTML.includes('Alle Schritte geschafft'));get('time-new').click();
}
assert(el.innerHTML.includes('9°15′ E')); // last school example wraps to the first legacy example
let used=false;earth.renderEarthLab(topic,el,'schulzeit',{...helpers,renderSchoolTime:()=>{used=true}});assert(used);
school.renderSchoolTime(el,{shell:(title,html)=>{el.innerHTML=html},esc:String,topicId:topic.id});
assert(el.innerHTML.includes('weltkarte-natural-earth.svg'));assert(el.innerHTML.includes('Nullmeridian'));
get('school-grid-check').click();assert(get('school-grid-feedback').textContent.includes('beide Winkel'));
get('school-lat').value='38';get('school-lon').value='122';get('school-ns').value='S';get('school-ew').value='W';get('school-grid-check').click();assert(get('school-grid-feedback').textContent.includes('Prüfe'));
get('school-ns').value='N';get('school-grid-check').click();assert(get('school-grid-feedback').textContent.includes('Richtig'));assert(!get('school-grid-answer').hidden);
get('school-city').value='6';get('school-city').change();get('school-grid-reveal').click();assert(get('school-grid-answer').textContent.includes('41°17′ S'));
get('school-civil').click();get('school-civil-check').click();assert(get('school-civil-status').textContent.startsWith('0 von 7'));
for(const [i,c] of school.SCHOOL_TIME_CITIES.entries()){get('school-clock-'+c.id).value=times.august[i];get('school-day-'+c.id).value='0';}
get('school-civil-check').click();assert(get('school-civil-status').textContent.startsWith('7 von 7'));
get('school-season').value='january';get('school-season').change();assert.equal(get('school-clock-wellington').value,'');
for(const [i,c] of school.SCHOOL_TIME_CITIES.entries()){get('school-clock-'+c.id).value=times.january[i];get('school-day-'+c.id).value='0';}
get('school-civil-check').click();assert(get('school-civil-status').textContent.startsWith('6 von 7'));get('school-day-wellington').value='1';get('school-civil-check').click();assert(get('school-civil-status').textContent.startsWith('7 von 7'));
get('school-civil-reveal').click();assert(!get('school-civil-solutions').hidden);assert(get('school-civil-solutions').innerHTML.includes('00:00 am Folgetag'));
const app=fs.readFileSync(path.join(root,'assets/app.js'),'utf8');assert(app.includes('erde-aktiv.js?v=tidenkurve-5'));assert(app.includes('zeit-schultraining.js?v=1'));
console.log('✓ School time: all five source pairs, direction and borrowing; original goals/material unchanged; January/August, two reference clocks, date rollover, map practice and all exercise selectors.');
