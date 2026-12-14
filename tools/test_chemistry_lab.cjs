const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),ctx=vm.createContext({});
vm.runInContext(read('assets/chemistry-lab.js').replace(/export /g,'')+'\nthis.api={CHEM_TOPIC,ATOMS,MOLECULES,REACTIONS,countAtoms,balanceState,compositionCorrect,sampleLab,recordChem};',ctx);
const {CHEM_TOPIC,ATOMS,MOLECULES,REACTIONS,countAtoms,balanceState,compositionCorrect,sampleLab,recordChem}=ctx.api;
const topic=JSON.parse(read('content/themen/'+CHEM_TOPIC+'.json'));
assert.equal(MOLECULES.length,7);assert.equal(REACTIONS.length,6);
for(const m of MOLECULES){assert(compositionCorrect(m,m.atoms));for(const el of ATOMS)assert(!compositionCorrect(m,{...m.atoms,[el]:(m.atoms[el]||0)+1}));}
let cases=0;
for(const r of REACTIONS){
 assert(topic.lernziele.some(g=>g.id===r.goal));assert(balanceState(r,r.solution).minimal);
 const scan=values=>{if(values.length===r.solution.length){const state=balanceState(r,values),ratio=values[0]/r.solution[0],expected=values.every((v,i)=>v===r.solution[i]*ratio);assert.equal(state.balanced,expected);assert.equal(state.minimal,expected&&ratio===1);cases++;return;}for(let n=1;n<=8;n++)scan([...values,n]);};scan([]);
 assert.equal(balanceState(r,r.solution.map(()=>0)),null);
}
for(let i=0;i<100;i++)for(const mode of ['molecule','balance']){const round=sampleLab(mode);assert.equal(round.length,5);assert.equal(new Set(round).size,5);}
assert.equal(recordChem([],4).length,0);assert.equal(recordChem([],6,1)[0].mode,'chemistry');assert.equal(recordChem(Array(100).fill({}),5,1).length,100);
assert.equal(countAtoms(['unknown'],[1]),null);
console.log('✓ Chemistry lab: '+cases+' coefficient combinations, 7 molecule compositions, 200 randomized rounds and valid goal references.');
