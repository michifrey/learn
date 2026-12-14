const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),ctx=vm.createContext({});
vm.runInContext(read('assets/science-explorer.js').replace(/export /g,'')+'\nthis.api={TOPIC,ELEMENTS,atomState,family,makeMissions,checkMission,recordScience};',ctx);
const {TOPIC,ELEMENTS,atomState,family,makeMissions,checkMission,recordScience}=ctx.api;
assert.equal(ELEMENTS.length,18);assert.equal(new Set(ELEMENTS.map(e=>e.group+':'+e.period)).size,18);
let count=0;
for(let p=1;p<=18;p++)for(let n=0;n<=24;n++)for(let e=0;e<=18;e++){const a=atomState(p,n,e);assert.equal(a.mass,p+n);assert.equal(a.charge,p-e);assert.equal(a.element.z,p);assert.equal(a.shells.reduce((s,v)=>s+v,0),e);assert(a.shells[0]<=2&&a.shells[1]<=8&&a.shells[2]<=8);count++;}
for(const v of [[0,1,1],[19,1,1],[1,-1,1],[1,25,1],[1,1,19],[1,1,1.5]])assert.equal(atomState(...v),null);
assert.equal(family(ELEMENTS[0]),'Andere Gruppe');assert.equal(family(ELEMENTS[1]),'Edelgas');assert.equal(family(ELEMENTS[2]),'Alkalimetall');assert.equal(family(ELEMENTS[16]),'Halogen');
const topic=JSON.parse(read('content/themen/'+TOPIC+'.json'));
for(let i=0;i<100;i++)for(const mode of ['atom','pse']){
 const ms=makeMissions(mode);assert.equal(ms.length,5);
 for(const m of ms){assert(topic.lernziele.some(g=>g.id===m.goal));assert(checkMission(m,m.answer));if(m.type==='build'){assert(atomState(m.answer.p,m.answer.n,m.answer.e));assert(!checkMission(m,{...m.answer,e:m.answer.e+1}));}else if(m.type==='choice'){assert(m.options.includes(m.answer));assert(!checkMission(m,'wrong'));}else assert(!checkMission(m,0));}
}
assert.equal(recordScience([],4).length,0);assert.equal(recordScience([],5,1)[0].mode,'science');assert.equal(recordScience(Array(100).fill({}),5,1).length,100);
console.log('✓ Science Explorer: '+count+' atom states, 1000 generated missions, goal references and valid science round history.');
