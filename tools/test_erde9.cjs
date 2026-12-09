/* Real app routes, picture-card switching, goal coverage and numeric grading. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),index=JSON.parse(fs.readFileSync(path.join(root,'content/index.json'),'utf8'));
const handlers={};const view={innerHTML:'',querySelectorAll:()=>[],addEventListener(){}};
const empty={innerHTML:'',isConnected:true,addEventListener(){},classList:{remove(){},contains(){return false}}};
const controls=new Map();
const context={document:{querySelector(s){if(s==='#view')return view;if(s==='#home-results')return empty;if(s==='#cards-mode'||s==='#card'){if(!controls.has(s))controls.set(s,{addEventListener:(event,cb)=>handlers[s+event]=cb});return controls.get(s)}return empty},querySelectorAll:()=>[],documentElement:{dataset:{}},body:empty,addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},window:{addEventListener(){}},console,Math,setInterval,clearInterval,fetch:async url=>({ok:fs.existsSync(path.join(root,url)),json:async()=>JSON.parse(fs.readFileSync(path.join(root,url),'utf8'))})};
vm.createContext(context);const code=fs.readFileSync(path.join(root,'assets/app.js'),'utf8').split('/* ---------- Start ---------- */')[0];
vm.runInContext(code+'\nthis.api={loadTopic,renderHome,tabKarten,deck,grade,maxPunkte,aufgabeHTML,selfCheckHTML,topicMatches,seed:(index,klasse,stufe)=>{INDEX=index;store.set("profile",klasse===null?null:{klasse,stufe});},filter:(f)=>{store.set("homeFilter",f);}};',context);
(async()=>{
 const a=context.api;a.seed(index,8,'bez');const t=await a.loadTopic('rzg-sonnensystem-erde-9');assert(t);assert.equal(t.klasse,8);assert.equal(t.fach,'rzg');
 const meta=index.themen.find(x=>x.id===t.id);assert(a.topicMatches(meta,8,'bez'));assert(!a.topicMatches(meta,5,'bez'));assert(!a.topicMatches(meta,8,'sek'));
 assert.equal(t.lernziele.length,5);assert.equal(t.karten.length,38);assert.equal(t.uebungen.length,28);
 const exam=t.pruefungen[0];assert.equal(exam.aufgaben.reduce((sum,x)=>sum+a.maxPunkte(x),0),60);
 for(const z of t.lernziele){assert(t.karten.some(k=>k.lernziel===z.id));assert(t.uebungen.some(e=>e.lernziel===z.id));assert(exam.aufgaben.some(e=>e.lernziel===z.id));}
 for(const task of [...exam.aufgaben,...t.uebungen]){
  assert(!a.aufgabeHTML(task).includes('undefined'));
  if(task.typ==='offen'){assert.equal(task.kriterien.reduce((s,k)=>s+k.punkte,0),task.punkte);assert(!a.selfCheckHTML(task).includes('undefined'));}
  if(task.typ==='zahl'){
   const answer=task.id==='bogen'?30*4:task.id==='grad'?7.5*4:3.8-.6;
   assert(a.grade(task,{querySelector:()=>({value:String(answer)})}).ok);assert(!a.grade(task,{querySelector:()=>({value:String(answer+1)})}).ok);
  }
  if(task.typ==='mc')assert(a.grade(task,{querySelectorAll:()=>[{value:String(task.richtig)}]}).ok);
 }
 const am=await a.loadTopic('nmg-mission-weltraum');const pictures=a.deck(am).filter(k=>k.bild);assert.equal(pictures.length,20);assert.equal(new Set(pictures.map(k=>k.lernziel)).size,17);
 for(const card of [...t.karten,...pictures])assert(fs.existsSync(path.join(root,card.bild)));
 a.tabKarten(am,view);assert(view.innerHTML.includes('20 digitale Lernkarten'));assert(view.innerHTML.includes('Alle Karten zeigen'));assert(view.innerHTML.includes('flashcard--illustrated'));assert(view.innerHTML.includes('class="flashcard__diagram"'));
 handlers['#cardclick']();assert(view.innerHTML.includes('is-flipped'));
 handlers['#cards-modeclick']();assert(view.innerHTML.includes('83 digitale Lernkarten'));assert(view.innerHTML.includes('Nur Bildkarten zeigen'));assert(!view.innerHTML.includes('is-flipped'));
 handlers['#cards-modeclick']();assert(view.innerHTML.includes('20 digitale Lernkarten'));
 for(const q of t.quellen)assert(fs.readFileSync(path.join(root,q.datei)).subarray(0,5).equals(Buffer.from('%PDF-')));
 // Highlight must survive another grade, no profile, and restrictive saved subject/progress filters.
 a.filter({fach:'mathe',stand:'angefangen'});
 for(const [grade,level] of [[null,null],[5,null],[8,'sek'],[8,'bez'],[9,'bez']]){
  a.seed(index,grade,level);await a.renderHome();
  assert(view.innerHTML.includes('Neu in Learn'));
  assert(view.innerHTML.includes('href="#/t/rzg-sonnensystem-erde-9"'));
  assert(view.innerHTML.includes('8. Kl. · Bez'));
 }
 console.log('✓ Erde9: Bez-only route, five school goals, 38 cards, 28 exercises, 60-point exam; Amélie: 20 visual cards and working filter/flip verified.');
})().catch(e=>{console.error(e);process.exitCode=1});
