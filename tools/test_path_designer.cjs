const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const ctx=vm.createContext({});vm.runInContext(read('assets/learning-path.js').replace(/export /g,'')+'\nthis.api={buildBlocks,defaultPath,validatePath,resolvePath,guidedStates,guidedRecommendation};',ctx);
const {buildBlocks,defaultPath,validatePath,resolvePath,guidedStates,guidedRecommendation}=ctx.api;
const topic={id:'demo',lernziele:[{id:'a',text:'A'}],lernen:[{id:'c',titel:'Kapitel',lernziele:['a']}],uebungen:[{id:'x',lernziel:'a'},{id:'y',lernziel:'a'}],pruefungen:[]};
const blocks=buildBlocks(topic),p=defaultPath(topic,blocks);
assert.equal(validatePath(p,topic,blocks).length,0);
p.stations[1].requires=['goals'];p.stations[2].requires=['read:c'];p.stations[2].taskIds=['y'];p.stations[2].level='transfer';
const resolved=resolvePath(p,topic,blocks);assert(resolved);assert.equal(decodeURIComponent(resolved[2].href.split('/').at(-1)),'path:["y"]');
let r=guidedStates(resolved,{aufgaben:{y:{ok:true}}},{'read:c':true});
assert.equal(r[2].ready,false);assert.equal(r[2].missing[0],'read:c');assert.equal(guidedRecommendation(r).block.id,'goals');
r=guidedStates(resolved,{aufgaben:{x:{ok:false},y:{ok:true}}},{goals:true,'read:c':true});assert(r.every(x=>x.ready));assert.equal(guidedRecommendation(r),null);
r=guidedStates(resolved,{}, {goals:true,'read:c':true});assert.equal(guidedRecommendation(r).block.id,'practice:a');
const bad=fn=>{const c=JSON.parse(JSON.stringify(p));fn(c);assert(validatePath(c,topic,blocks).length>0);assert.equal(resolvePath(c,topic,blocks),null);};
bad(c=>c.topic='other');bad(c=>c.version=2);bad(c=>c.stations[0].requires=['practice:a']);bad(c=>c.stations[1].requires=['read:c']);bad(c=>c.stations[2].taskIds=['unknown']);bad(c=>c.stations[2].taskIds=[]);bad(c=>c.stations[2].minutes=0);bad(c=>c.stations[2].level='invalid');bad(c=>c.stations.push(c.stations[0]));bad(c=>c.stations[0].blockId='missing');
const index=JSON.parse(read('content/index.json'));let pilots=0;
for(const m of index.themen.filter(t=>t.status!=='geplant')){
 const t={...m,...JSON.parse(read('content/'+m.datei))};const cards=[...(t.karten??[]).map((k,i)=>({id:k.id??'k'+i})),...(t.lernziele??[]).filter(g=>g.karte!==false).map(g=>({id:'lz-'+g.id}))];const bs=buildBlocks(t,cards);
 assert.equal(validatePath(defaultPath(t,bs),t,bs).length,0,t.id);
 if(t.lernPfad){assert.equal(validatePath(t.lernPfad,t,bs).length,0,t.id);pilots++;for(const row of resolvePath(t.lernPfad,t,bs))assert(row.href.startsWith('#/t/'+t.id+'/'));}
}
assert.equal(pilots,2);
const app=read('assets/app.js');assert(app.includes('a === "designer"'));assert(app.includes('pathMode=lzSel.startsWith("path:")'));assert(read('assets/content-studio.js').includes('cs-designer'));
console.log('✓ Authored path validation, ordered and transitive prerequisites, exact subsets, fallback, all automatic paths and both pilot paths.');
