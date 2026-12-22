/* Integration checks for planned Prisma topics and the existing exercise engine. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const index = JSON.parse(fs.readFileSync(path.join(root, 'content/index.json'), 'utf8'));
const view = { innerHTML: '', addEventListener() {} };
const empty = { addEventListener() {}, classList: { remove() {}, contains() { return false; } } };
let fetches = 0;
const context = {
  document: {
    querySelector: (selector) => selector === '#view' ? view : empty,
    querySelectorAll: () => [], documentElement: { dataset: {} }, body: empty,
    addEventListener() {},
  },
  localStorage: { getItem: () => null, setItem() {} },
  window: { addEventListener() {} }, console, Math, setInterval, clearInterval,
  fetch: async (url) => {
    fetches++;
    const filename = path.resolve(root, url);
    assert(filename.startsWith(root + path.sep));
    const exists = fs.existsSync(filename);
    return { ok: exists, json: async () => JSON.parse(fs.readFileSync(filename, 'utf8')) };
  },
};
vm.createContext(context);
const app = fs.readFileSync(path.join(root, 'assets/app.js'), 'utf8').split('/* ---------- Start ---------- */')[0];
vm.runInContext(app + `\nthis.api = { loadTopic, renderTopic, renderHome, aufgabeHTML, grade, maxPunkte, selfCheckHTML, deck,
  seed: (index, klasse) => { INDEX = index; store.set('profile', { klasse, stufe: 'sek' }); } };`, context);
const api = context.api;
const readingContext=vm.createContext({setTimeout,clearTimeout,AbortController});
for(const file of ['reading-stories','reading-model','reading-audio','reading-recordings']){
 vm.runInContext(fs.readFileSync(path.join(root,'assets',file+'.js'),'utf8').replace(/^import .*;\n/gm,'').replace(/export /g,''),readingContext);
}
const reading=vm.runInContext('({READING_UNITS,READING_STORIES,HORSE_STORIES,READING_RECORDINGS,freshReading,validReading,validMarks,ghostProgress,formatReadingTime,startReadingClock,readingChoices,readingVoice,createReadingPlayer})',readingContext);
const metas=index.themen.filter(t=>t.deutschPrimarPaket);
assert.deepEqual(metas.map(t=>t.klasse),[1,2,2,3]);
assert.equal(new Set(metas.map(t=>t.datei)).size,3);
const cl={toggle(){}};
const inputFor=(a,bad=false)=>{
 let es=[];
 if(a.typ==='mc')es=[{value:String(bad?(a.richtig+1)%a.optionen.length:a.richtig)}];
 if(a.typ==='luecke')es=a.luecken.map((xs,i)=>({dataset:{gap:String(i)},value:bad?'FALSCH':xs[0],classList:cl}));
 if(a.typ==='zuordnen')es=a.paare.map((xs,i)=>({dataset:{pair:String(i)},value:bad?'FALSCH':xs[1],classList:cl}));
 if(a.typ==='reihenfolge')es=a.items.map((_,i)=>({dataset:{ord:String(i)},value:String(bad?(i+1)%a.items.length:i),classList:cl}));
 return {querySelectorAll:()=>es};
};
(async()=>{
 let automatic=0,open=0;const seen=new Set();
 for(const meta of metas){
  api.seed(index,meta.klasse);api.renderHome();assert.match(view.innerHTML,/zum Lernen/);
  const t=await api.loadTopic(meta.id);await api.renderTopic(meta.id,'lernen','lz-1');
  assert.match(view.innerHTML,/Eigene Lernziele/);assert(view.innerHTML.includes(meta.titel));assert(!view.innerHTML.includes('undefined'));
  assert.equal(t.karten.length,12);assert.equal(t.uebungen.length,t.lernziele.length*3);
  if(seen.has(meta.datei))continue;seen.add(meta.datei);
  for(const a of [...t.uebungen,...t.pruefungen.flatMap(p=>p.aufgaben)]){
   assert(!api.aufgabeHTML(a).includes('undefined'));
   if(a.typ==='offen'){assert.equal(a.kriterien.reduce((s,k)=>s+k.punkte,0),a.punkte);open++;continue;}
   assert.equal(api.grade(a,inputFor(a)).ok,true,`${meta.id}/${a.id}`);
   assert.equal(api.grade(a,inputFor(a,true)).ok,false,`${meta.id}/${a.id}`);
   if(a.typ==='luecke')assert.equal(a.exakt,true);automatic++;
  }
  assert(fs.readFileSync(path.join(root,t.quellen[0].datei)).subarray(0,5).equals(Buffer.from('%PDF-')));
 }
 assert.equal(automatic,59);assert.equal(open,65);
 const task={typ:'luecke',punkte:1,exakt:true,luecken:[['Bücher']],text:'{{0}}'};
 const el=v=>({querySelectorAll:()=>[{dataset:{gap:'0'},value:v,classList:cl}]});
 for(const good of ['Bücher',' Bücher ','Bücher'])assert.equal(api.grade(task,el(good)).ok,true);
 for(const bad of ['Bucher','bücher',''])assert.equal(api.grade(task,el(bad)).ok,false);
 const dot={...task,luecken:[['.']]};assert.equal(api.grade(dot,el('.')).ok,true);
 for(const bad of ['', '?'])assert.equal(api.grade(dot,el(bad)).ok,false);
 assert.equal(api.grade({...task,exakt:false},el('bücher')).ok,true,'Existing tolerant tasks stay compatible');
 const t=JSON.parse(fs.readFileSync(path.join(root,'content/themen/deutsch-direkte-indirekte-rede.json'),'utf8'));
 assert.deepEqual(t.pruefungen.map(p=>p.aufgaben.reduce((s,a)=>s+a.punkte,0)),[32,45]);
 assert.equal(reading.READING_UNITS.length,3);
 const carpetIds=new Set(),sequences=new Set();
 for(const unit of reading.READING_UNITS){
  assert.equal(unit.carpets.length,4);
  assert.equal(unit.carpets[0].id,unit.id,'The original carpet keeps its saved timings');
  for(const carpet of unit.carpets){
   assert(carpet.items.length>=12&&carpet.items.every(item=>/^\p{L}+(\|\p{L}+)*$/u.test(item)));
   carpetIds.add(carpet.id);
   sequences.add(carpet.items.join(' '));
  }
  assert.equal(unit.gaps.length,4);
  for(const sentence of unit.gaps){
   const [,answer]=sentence,choices=reading.readingChoices(sentence,()=>.5);
   assert(choices.includes(answer)&&new Set(choices).size===3);
  }
 }
 assert.equal(carpetIds.size,12);
 assert.equal(sequences.size,12);
 assert.equal(new Set(reading.READING_STORIES.map(story=>story.id)).size,7);
 assert.equal(reading.HORSE_STORIES.length,3);
 for(const story of reading.READING_STORIES){
  assert(reading.validReading({...reading.freshReading(),storyPages:{[story.id]:story.pages.length-1}}));
  const recordings=reading.READING_RECORDINGS[story.id];
  assert.equal(recordings.length,story.pages.length);
  for(const [index,page] of story.pages.entries()){
   const {src,cues,text}=recordings[index];
   assert.equal(text,page.join(' '));
   assert.equal(cues.length,page.length);
   assert.equal(cues[0],0);
   assert(cues.every((cue,i)=>Number.isFinite(cue)&&(i===0||cue>cues[i-1])));
   assert(fs.statSync(path.join(root,src)).size>1024);
  }
 }
 for(const story of reading.READING_STORIES)assert(story.pages.length>1&&story.pages.every(page=>page.length>0));
 let now=10;const clock=reading.startReadingClock(()=>now);
 now=410;clock.pause();now=1110;assert.equal(clock.read(),400);
 clock.resume();now=1310;assert.equal(clock.read(),600);
 assert.equal(reading.formatReadingTime(124300),'2:04,3');
 const marks=[400,800,1800];
 assert(reading.validMarks(marks,3));assert(!reading.validMarks([400,300,1800],3));
 assert.deepEqual([0,400,801,1800].map(n=>reading.ghostProgress(marks,n)),[0,1,2,3]);
 assert(reading.validReading(reading.freshReading()));
 const voice={lang:'de-CH',localService:true};
 assert.equal(reading.readingVoice([{lang:'de-DE',localService:false},voice]),voice);
 let uttered=0,cancelled=0;
 const player=reading.createReadingPlayer({SpeechSynthesisUtterance:class{},AudioContext:class{},
  speechSynthesis:{getVoices:()=>[voice],speak(){uttered++;},cancel(){cancelled++;}}});
 const promise=player.play(['Vorher','Nachher']);
 player.stop();assert.equal(await promise,false);assert.equal(uttered,1);assert.equal(cancelled,1);
 const storyAudio=[],cues=[];
 const narrator=reading.createReadingPlayer({
  SpeechSynthesisUtterance:class{constructor(text){this.text=text;}},
  speechSynthesis:{getVoices:()=>[voice],speak(utterance){storyAudio.push([utterance.text,utterance.rate]);utterance.onend();},cancel(){}}
 });
 assert(narrator.available(false));
 assert(!narrator.available());
 assert(await narrator.play(['Erster Satz.','Zweiter Satz.'],(cue,i)=>cues.push([cue,i]),{rate:.7}));
 assert.deepEqual(storyAudio,[['Erster Satz.',.7],['Zweiter Satz.',.7]]);
 assert.deepEqual(cues,[['speech',0],['speech',1]]);
 console.log('✓ Lesetraining: zwölf Teppiche, Hörlücken, Ghost-Zeitpunkte und Geschichten mit Vorlesetempo.');
 console.log(`✓ Deutsch Primar: 4 class views, 3 files, ${automatic} auto-graded and ${open} open tasks; exact spelling and backward compatibility checked.`);
})().catch(e=>{console.error(e);process.exitCode=1;});
