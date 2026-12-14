const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),ctx=vm.createContext({});
vm.runInContext(read('assets/geo-regions.js').replace(/export /g,'')+'\nthis.api={CANTONS,ZONES,CLIMATES,climateStats,makeRegionalMissions,recordRegion};',ctx);
const {CANTONS,ZONES,CLIMATES,climateStats,makeRegionalMissions,recordRegion}=ctx.api;
assert.equal(CANTONS.length,26);assert.equal(new Set(CANTONS.map(c=>c.code)).size,26);assert.equal(new Set(CANTONS.map(c=>c.capital)).size,26);
assert.equal(CANTONS.find(c=>c.code==='AG').capital,'Aarau');assert.equal(CANTONS.find(c=>c.code==='GR').capital,'Chur');assert.equal(CANTONS.find(c=>c.code==='TI').capital,'Bellinzona');assert.equal(CANTONS.find(c=>c.code==='AR').capital,'Herisau');
assert.equal(ZONES.length,5);assert.equal(CLIMATES.length,7);assert.equal(new Set(CLIMATES.map(c=>c.zone)).size,5);
for(const c of CLIMATES){const s=climateStats(c);assert(s&&s.precip>=0&&s.amplitude>=0);assert(s.mean>=Math.min(...c.t)&&s.mean<=Math.max(...c.t));assert(c.p.every(p=>p<=300));assert(c.t.every(t=>t>=-40&&t<=40));}
assert.equal(climateStats({t:[],p:[]}),null);assert.equal(climateStats(CLIMATES.find(c=>c.id==='desert')).precip,21);
let questions=0;const covered=new Set();
for(let n=0;n<100;n++)for(const mode of ['climate','swiss']){
 const r=makeRegionalMissions(mode);assert.equal(r.length,5);assert.equal(new Set(r.map(m=>m.prompt+' '+(m.profile??''))).size,5);
 for(const m of r){assert.equal(m.options.length,4);assert.equal(new Set(m.options).size,4);assert(m.options.includes(m.answer));assert(m.explain);if(mode==='climate')assert(CLIMATES.some(c=>c.id===m.profile));else covered.add(m.explain);questions++;}
}
assert(covered.size>=20);assert.equal(recordRegion([],4).length,0);assert.equal(recordRegion([],5,1)[0].topic,'geo-grundlagen');assert.equal(recordRegion(Array(100).fill({}),5,1).length,100);
console.log('✓ Regional Geo Explorer: 26 cantons, 7 synthetic climate profiles, '+questions+' randomized mission instances.');
