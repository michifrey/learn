const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(__dirname,'../assets/swiss-explorer.js'),'utf8').replace(/export /g,'')+'\nthis.api={CANTONS,questions,recordSwiss};',ctx);
const {CANTONS,questions,recordSwiss}=ctx.api;
assert.equal(CANTONS.length,26);
for(const k of ['code','name','capital'])assert.equal(new Set(CANTONS.map(c=>c[k])).size,26);
assert.equal(CANTONS.find(c=>c.code==='AG').capital,'Aarau');
assert.equal(CANTONS.find(c=>c.code==='AR').capital,'Herisau');
assert.equal(CANTONS.find(c=>c.code==='TI').capital,'Bellinzona');
let n=0;
for(let i=0;i<100;i++)for(const mode of ['capital','code','reverse']){
 const ms=questions(mode);assert.equal(ms.length,5);assert.equal(new Set(ms.map(m=>m.code)).size,5);
 for(const m of ms){const c=CANTONS.find(c=>c.code===m.code);assert.equal(new Set(m.options).size,4);assert.equal(m.options[m.answer],c[mode==='capital'?'capital':mode==='code'?'code':'name']);n++;}
}
assert.equal(recordSwiss([],4).length,0);assert.equal(recordSwiss([],5,1)[0].topic,'geo-grundlagen');assert.equal(recordSwiss(Array(100).fill({}),5,1).length,100);
console.log('✓ Switzerland: all 26 cantons, '+n+' randomized question instances and existing Geo profile records.');
