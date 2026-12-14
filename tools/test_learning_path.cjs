const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'), read=p=>fs.readFileSync(path.join(root,p),'utf8');
const ctx=vm.createContext({});
vm.runInContext(read('assets/learning-path.js').replace(/export /g,'')+'\nthis.api={buildBlocks,blockState,recommend,summarizeTopic};',ctx);
const {buildBlocks,blockState,recommend,summarizeTopic}=ctx.api;
const topic={id:'demo',lernziele:[{id:'a',kurz:'A'},{id:'b',kurz:'B'}],lernen:[{id:'c',titel:'Kapitel',lernziele:['a']}],uebungen:[{id:'x',lernziel:'a'},{id:'y',lernziel:['a','b']},{id:'z'}],pruefungen:[{id:'e',titel:'Test',richtzeit:30}],aktiv:{typ:'demo'}};
const blocks=buildBlocks(topic,[{id:'k'}]);assert.equal(blocks.length,8);assert.equal(new Set(blocks.map(b=>b.id)).size,blocks.length);
const a=blocks.find(b=>b.id==='practice:a');assert.equal(a.taskIds.length,2);assert.equal(a.href,'#/t/demo/ueben/a');
const prog={aufgaben:{x:{ok:true},y:{ok:false}},karten:{k:3},pruefungen:{e:[{punkte:2,max:5}]}};
assert.equal(blockState(a,prog).complete,false);assert.equal(recommend(blocks,prog,{}).block.id,'practice:a');
assert.equal(blockState(blocks.find(b=>b.id==='cards'),prog).complete,true);
assert.equal(blockState(blocks.find(b=>b.id==='exam:e'),prog).complete,true);
assert.equal(summarizeTopic(topic,prog).wrong,1);assert.equal(summarizeTopic(topic,prog).goals[1].wrong,1);
assert.equal(buildBlocks({...topic,status:'geplant'}).length,0);
assert.equal(blockState(blocks[0],{}, {'goals':true}).complete,true);
assert.equal(blockState(a,{aufgaben:{x:{ok:true},y:{ok:true}}}).complete,true);
const index=JSON.parse(read('content/index.json'));
for(const meta of index.themen.filter(t=>t.status!=='geplant')){
 const t={...meta,...JSON.parse(read('content/'+meta.datei))};
 const b=buildBlocks(t,[]);assert(b.length>0,t.id);assert.equal(new Set(b.map(x=>x.id)).size,b.length,t.id);
 for(const x of b){assert(x.href.startsWith('#/t/'+encodeURIComponent(t.id)+'/'),t.id);assert(x.minutes>0,t.id);}
}
const app=read('assets/app.js'), source=app.slice(app.indexOf('const STORE_KEY'),app.indexOf('/* ---------- Theme ---------- */'));
let disk=JSON.stringify({profile:{klasse:8},'p:demo':{aufgaben:{x:{ok:true}}},mathTricks:{x:true},theme:'dark'});
const open=()=>{const c=vm.createContext({localStorage:{getItem:()=>disk,setItem:(k,v)=>disk=v}});vm.runInContext(source+'\nthis.store=store;',c);return c.store;};
const old=open();assert.equal(old.get('profile').klasse,8);assert.equal(old.rename('Person A'),true);
const id=old.addLearner('Person B');assert(old.switchLearner(id));const second=open();
assert.equal(second.get('profile',null),null);assert.equal(second.get('p:demo',null),null);assert.equal(second.get('mathTricks',null),null);assert.equal(second.get('theme'),'dark');
second.set('profile',{klasse:5});second.set('p:demo',{aufgaben:{y:{ok:true}}});
old.set('p:late',{value:1});assert.equal(second.get('p:late',null),null);assert(second.switchLearner('legacy'));
const again=open();assert.equal(again.get('profile').klasse,8);assert.equal(again.get('p:demo').aufgaben.x.ok,true);assert.equal(again.get('p:late').value,1);assert.equal(again.learners().length,2);
assert(again.switchLearner(id));const reopened=open();assert.equal(reopened.get('profile').klasse,5);assert.equal(reopened.get('p:demo').aufgaben.y.ok,true);
assert(app.includes('a === "mein-lernen"'));assert(app.includes('tab === "lernpfad"'));assert(read('index.html').includes('data-nav="mein-lernen"'));
console.log('Learning paths, all existing topic references, recommendations, legacy migration and local profile separation verified.');
