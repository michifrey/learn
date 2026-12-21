const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const api=(p,names)=>{const c=vm.createContext({});vm.runInContext(read(p).replace(/^import [^\n]+\n/gm,'').replace(/export /g,'')+'\nthis.api={'+names+'};',c);return c.api;};
const {CANTONS}=api('assets/geo-regions.js','CANTONS'),{CAPITALS,FEATURES,MODES,bank,project,localProject,questions}=api('assets/swiss-trainer.js','CAPITALS,FEATURES,MODES,bank,project,localProject,questions');
const geometry=JSON.parse(read('content/geo/ch-cantons-2025.json'));
assert.equal(Object.keys(geometry.shapes).length,26);
assert.equal(CAPITALS.length,26);
assert.equal(new Set(CAPITALS.map(x=>x[0])).size,26);
for(const c of CANTONS){assert(geometry.shapes[c.code].startsWith('M'));assert(CAPITALS.some(x=>x[0]===c.code));}
assert.equal(FEATURES.rivers.length,9);assert.equal(FEATURES.lakes.length,14);assert.equal(FEATURES.mountains.length,14);assert.equal(FEATURES.aarau.length,7);
for(const [mode] of MODES){
 const items=bank(mode,CANTONS);
 assert.equal(new Set(items.map(x=>x.id)).size,items.length);
 for(const t of items){const [x,y]=(mode==='aarau'?localProject:project)(t.lat,t.lon);assert(x>=0&&y>=0&&x<=(mode==='aarau'?450:910)&&y<=(mode==='aarau'?320:550),t.name);}
 for(let i=0;i<100;i++){const qs=questions(mode,CANTONS);assert.equal(qs.length,5);assert.equal(new Set(qs.map(x=>x.id)).size,5);for(const q of qs){assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert(q.options.includes(q.id));assert(q.options.every(x=>items.some(t=>t.id===x)));}}
}
const index=JSON.parse(read('content/index.json')),meta=index.themen.find(t=>t.id==='nmg-aarau'),topic=JSON.parse(read('content/'+meta.datei));
assert.equal(meta.klasse,5);assert.equal(meta.fach,'nmg');assert.equal(topic.lernziele.length,8);assert.equal(topic.lernen.length,8);assert.equal(topic.karten.length,24);assert.equal(topic.uebungen.length,24);assert.equal(topic.pruefungen[0].aufgaben.length,16);
for(const g of topic.lernziele){assert(topic.lernen.some(c=>c.lernziele.includes(g.id)));assert.equal(topic.karten.filter(c=>c.lernziel===g.id).length,3);assert.equal(topic.uebungen.filter(t=>t.lernziel===g.id).length,3);assert.equal(topic.pruefungen[0].aufgaben.filter(t=>t.lernziel===g.id).length,2);}
for(const t of [...topic.uebungen,...topic.pruefungen[0].aufgaben])assert(t.optionen[t.richtig]&&t.erklaerung);
const space=JSON.parse(read('content/themen/nmg-mission-weltraum.json')),chapter=space.lernen.find(c=>c.id==='lz-5');
const profiles=chapter.bloecke.filter(b=>b.t==='spalten'&&b.spalten?.[0]?.[0]?.src?.includes('steckbrief-'));
assert.equal(profiles.length,8);
for(const p of profiles){assert(fs.existsSync(path.join(root,p.spalten[0][0].src)));assert.equal(p.spalten[1][0].zeilen.length,6);assert(p.spalten[1][1].text);}
assert.equal(space.lernziele.length,17);assert.equal(space.pruefungen[0].aufgaben.length,17);
console.log('✓ Swiss map trainer: 26 canton shapes, 26 capitals, 37 natural landmarks, 7 Aarau landmarks, 3000 generated map questions; grade-five Aarau topic and eight planet fact sheets.');
