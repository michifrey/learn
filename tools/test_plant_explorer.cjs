const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),ctx=vm.createContext({});
const explorer=read('assets/plant-explorer.js').replace(/^import [^\n]+\n/,'');
vm.runInContext((read('assets/plant-scenes.js')+'\n'+explorer).replace(/export /g,'')
 +'\nthis.api={TOPIC,LABS,BANK,photoState,osmosisState,waterState,growthState,makePlantMissions,recordPlant,plantView};',ctx);
const {TOPIC,LABS,BANK,photoState,osmosisState,waterState,growthState,makePlantMissions,recordPlant,plantView}=ctx.api;
let count=0;
for(let l=0;l<4;l++)for(let w=0;w<4;w++)for(let c=0;c<4;c++){
 const s=photoState({light:l,water:w,co2:c});assert.equal(s.rate,Math.min(l,w,c));assert(s.respiration);assert(s.limiting.length>=1);
 const a=waterState({soil:l,stomata:w,dryness:c});assert.equal(a.transport,Math.min(l,w,c));assert.equal(a.shortage,Math.min(w,c)>l);count+=2;
 for(let n=0;n<4;n++)for(let days=0;days<=14;days++){const g=growthState({light:l,water:w,co2:c,nutrients:n},days);assert.equal(g.points,Math.min(l,w,c,n)*days);assert.equal(g.series.length,days+1);assert.equal(g.series.at(-1),g.points);count++;}
}
for(let l=0;l<4;l++)for(let r=0;r<4;r++){const s=osmosisState(l,r);assert.equal(s.direction,l===r?'none':l>r?'left':'right');assert.equal(s.difference,Math.abs(l-r));count++;}
assert.equal(photoState({light:4,water:1,co2:2}),null);assert.equal(osmosisState(1,-1),null);assert.equal(growthState({light:1,water:1,co2:1,nutrients:1},15),null);
const topic=JSON.parse(read('content/themen/'+TOPIC+'.json'));
for(const [mode] of LABS){assert.equal(BANK[mode].length,5);for(let i=0;i<100;i++){const ms=makePlantMissions(mode);assert.equal(ms.length,5);assert.equal(new Set(ms.map(x=>x.prompt+'|'+JSON.stringify(x.state))).size,5);for(const m of ms){assert(topic.lernziele.some(g=>g.id===m.goal));assert(m.options[m.answer]);assert(m.explain);}}}
assert.equal(recordPlant([],4).length,0);assert.equal(recordPlant([],5,1)[0].mode,'plant');assert.equal(recordPlant(Array(100).fill({}),6,1).length,100);
const bright=plantView('photo',{light:3,water:3,co2:3}),dark=plantView('photo',{light:0,water:3,co2:3});
assert.match(bright.drawing,/data-plant-light="on"/);
assert.match(bright.drawing,/data-plant-sugar="3"/);
assert.match(dark.drawing,/data-plant-exposure="night"/);
assert(!dark.drawing.includes('data-plant-sugar'));
assert(plantView('photo',{light:3,water:0,co2:3}).drawing.includes('data-plant-light="on"'));
assert(!plantView('photo',{light:3,water:0,co2:3}).drawing.includes('data-plant-sugar'));
for(const [left,right,direction] of [[1,3,'right'],[3,1,'left'],[2,2,'none']]){
 const view=plantView('osmosis',{left,right});
 assert(view.drawing.includes('data-plant-osmosis="'+direction+'"'));
 const countSolute=side=>view.drawing.split('data-plant-solute="'+side+'">')[1].split('</g>')[0].match(/<circle/g)?.length??0;
 assert.equal(countSolute('left'),left*4);
 assert.equal(countSolute('right'),right*4);
}
const open=plantView('water',{soil:3,stomata:3,dryness:3}),closed=plantView('water',{soil:3,stomata:0,dryness:3});
assert.match(open.drawing,/data-plant-transport="3"/);
assert.match(open.drawing,/data-plant-stomata="15"/);
assert.match(closed.drawing,/data-plant-transport="0"/);
assert.match(closed.drawing,/data-plant-stomata="0"/);
const growth=(water,days)=>plantView('growth',{light:3,water,co2:3,nutrients:3,days});
assert.match(growth(1,7).drawing,/data-plant-sample="B" data-plant-points="7"/);
assert.match(growth(3,7).drawing,/data-plant-sample="B" data-plant-points="21"/);
assert.match(growth(3,0).drawing,/data-plant-sample="B" data-plant-points="0"/);
assert.match(growth(1,7).chart,/Zuwachspunkte/);
console.log('✓ Plant Explorer: '+count+' model states, 20 curated missions, 2000 shuffled mission instances and valid goal references.');
