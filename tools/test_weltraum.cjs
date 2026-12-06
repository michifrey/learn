/* Grade-5 route, goal coverage, card loading and real exercise grading. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const index=JSON.parse(fs.readFileSync(path.join(root,'content/index.json'),'utf8'));
const view={innerHTML:'',addEventListener(){}};
const empty={addEventListener(){},classList:{remove(){},contains(){return false;}}};
const results={...empty,innerHTML:'',isConnected:true};
const context={document:{querySelector:s=>s==='#view'?view:s==='#home-results'?results:empty,querySelectorAll:()=>[],documentElement:{dataset:{}},body:empty,addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},window:{addEventListener(){}},console,Math,setInterval,clearInterval,fetch:async url=>({ok:fs.existsSync(path.join(root,url)),json:async()=>JSON.parse(fs.readFileSync(path.join(root,url),'utf8'))})};
vm.createContext(context);
const app=fs.readFileSync(path.join(root,'assets/app.js'),'utf8').split('/* ---------- Start ---------- */')[0];
vm.runInContext(app+'\nthis.api={loadTopic,renderHome,deck,aufgabeHTML,grade,maxPunkte,selfCheckHTML,seed:(index,klasse)=>{INDEX=index;store.set("profile",{klasse});}};',context);
(async()=>{
 const api=context.api;api.seed(index,5);
 const topic=await api.loadTopic('nmg-mission-weltraum');assert(topic);assert.equal(topic.fach,'nmg');assert.equal(topic.klasse,5);
 await api.renderHome();assert(results.innerHTML.includes('Mission Weltraum'));
 assert.equal(topic.lernziele.length,17);assert.equal(api.deck(topic).length,63);
 for(const card of api.deck(topic))if(card.bildHinten)assert(fs.existsSync(path.join(root,card.bildHinten)));
 const goals=new Set(topic.lernziele.map(g=>g.id));
 assert.equal(new Set(topic.lernen.flatMap(c=>c.lernziele)).size,17);
 const exam=topic.pruefungen[0];assert.equal(exam.aufgaben.length,17);assert.equal(exam.aufgaben.reduce((s,a)=>s+api.maxPunkte(a),0),60);
 for(const id of goals){assert(exam.aufgaben.some(a=>a.lernziel===id));assert(topic.uebungen.some(a=>a.lernziel===id));assert(api.deck(topic).some(c=>c.lernziel===id));}
 for(const a of [...exam.aufgaben,...topic.uebungen]){
  assert(!api.aufgabeHTML(a).includes('undefined'));
  for(const key of ['bild','loesungBild'])if(a[key])assert(fs.existsSync(path.join(root,a[key])));
  if(a.typ==='offen'){assert.equal(a.kriterien.reduce((s,k)=>s+k.punkte,0),a.punkte);assert(!api.selfCheckHTML(a).includes('undefined'));}
  if(a.typ==='mc'){
   const elFor=i=>({querySelectorAll:()=>[{value:String(i)}]});
   assert.equal(api.grade(a,elFor(a.richtig)).ok,true);
   assert.equal(api.grade(a,elFor((a.richtig+1)%a.optionen.length)).ok,false);
  }
 }
 for(const q of topic.quellen)assert(fs.readFileSync(path.join(root,q.datei)).subarray(0,5).equals(Buffer.from('%PDF-')));
 api.seed(index,8);await api.renderHome();assert(!results.innerHTML.includes('Mission Weltraum'));
 console.log('✓ Weltraum: grade-5 NMG route, 17 school goals, 63 cards, 41 exercises and 60-point exam verified.');
})().catch(e=>{console.error(e);process.exitCode=1;});
