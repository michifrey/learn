/* Topic consolidation: one entry, all learning material, old routes and progress. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const index = JSON.parse(fs.readFileSync(path.join(root, 'content/index.json')));
const topic = JSON.parse(fs.readFileSync(path.join(root, 'content/themen/mathe-pythagoras.json')));
assert.deepEqual(index.themen.filter(t=>/thales|pythagoras/i.test(t.titel)).map(t=>t.id), ['mathe-pythagoras']);
assert.equal(index.themen.find(t=>t.id==='mathe-pythagoras').mathematik2Kapitel, 2);
assert.equal(topic.uebungen.length,106);
assert.equal(topic.pruefungen.length,5);
for (const key of ['uebungen','karten','pruefungen']) {
 const ids=topic[key].map((x,i)=>x.id ?? `k${i}`);
 assert.equal(new Set(ids).size,ids.length,`${key}: unique stable IDs`);
}
for (const id of ['probe','schnelltest','uebungspruefung-60','probe-b-40','grundlagentest-32']) assert(topic.pruefungen.some(e=>e.id===id));
const goals=new Set(topic.lernziele.map(l=>l.id));
for (const a of [...topic.uebungen,...topic.pruefungen.flatMap(e=>e.aufgaben)]) {
 for (const id of Array.isArray(a.lernziel) ? a.lernziel : [a.lernziel]) assert(goals.has(id));
 if(a.typ==='offen' && a.punkte != null) assert.equal(a.kriterien.reduce((s,k)=>s+k.punkte,0),a.punkte);
}
const state={
 'p:mathe-pythagoras':{aufgaben:{u1:{ok:true,t:20}},karten:{'lz-4':1,k0:2},pruefungen:{probe:[{id:10,note:5}]}},
 'p:mathe2-thales-pythagoras':{aufgaben:{'u3-2':{ok:true,t:30}},karten:{'lz-3':3,'lz-4':2,k0:1},pruefungen:{'grundlagentest-32':[{id:11,note:4.5}]}}
};
const node={addEventListener(){},classList:{toggle(){}}};
const context={document:{querySelector:()=>node,querySelectorAll:()=>[],documentElement:{dataset:{}},body:node,addEventListener(){}},window:{addEventListener(){}},localStorage:{getItem:()=>JSON.stringify(state),setItem(){}},console,Math,structuredClone,setInterval,clearInterval};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root,'assets/app.js'),'utf8').split('/* ---------- Start ---------- */')[0]+'\nthis.api={topicRoute,migrateTopicProgress,getProgress,store,seed:i=>INDEX=i};',context);
const api=context.api;api.seed(index);
const check=(id,tab,sub,expected)=>assert.deepEqual(JSON.parse(JSON.stringify(api.topicRoute(id,tab,sub))),expected);
check('mathe2-thales-pythagoras','lernen','lz-6',{id:'mathe-pythagoras',tab:'lernen',sub:'thales'});
check('mathe2-thales-pythagoras','ueben','3',{id:'mathe-pythagoras',tab:'ueben',sub:'4'});
check('mathe2-thales-pythagoras','pruefung','grundlagentest-32',{id:'mathe-pythagoras',tab:'pruefung',sub:'grundlagentest-32'});
check('mathe-pythagoras','pruefung','probe-b-40',{id:'mathe-pythagoras',tab:'pruefung',sub:'probe-b-40'});
for(const sub of Object.keys(index.themenAliase['mathe2-thales-pythagoras'].kapitel)) assert(topic.lernen.some(c=>c.id===api.topicRoute('mathe2-thales-pythagoras','lernen',sub).sub));
api.migrateTopicProgress();const result=api.getProgress('mathe-pythagoras');
assert.equal(result.aufgaben.u1.ok,true);assert.equal(result.aufgaben['u3-2'].ok,true);
assert.equal(result.karten.k0,2);assert.equal(result.karten['grundlagen-k0'],1);assert.equal(result.karten['lz-4'],3);
assert.equal(result.pruefungen.probe.length,1);assert.equal(result.pruefungen['grundlagentest-32'].length,1);
result.karten['lz-4']=1;api.store.set('p:mathe-pythagoras',result);api.migrateTopicProgress();
assert.equal(api.getProgress('mathe-pythagoras').karten['lz-4'],1,'Migration runs once and never resets later practice');
assert(api.store.get('p:mathe2-thales-pythagoras',null),'Original browser data retained');
console.log('✓ One mathematics topic, all 106 exercises and five exams, stable IDs, legacy deep links, merged progress and idempotent migration.');
