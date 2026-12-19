const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),ctx=vm.createContext({});
vm.runInContext(read('assets/physics-explorer.js').replace(/export /g,'')+'\nthis.api={TOPIC,MEDIA,optics,soundState,makePhysicsMissions,recordPhysics,opticalSVG,soundSVG};',ctx);
const {TOPIC,MEDIA,optics,soundState,makePhysicsMissions,recordPhysics,opticalSVG,soundSVG}=ctx.api;
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b);
let opticsCount=0,soundCount=0;
for(let angle=0;angle<=80;angle++){
 near(optics('reflection',angle).reflected,angle);opticsCount++;
 for(const from of Object.keys(MEDIA))for(const to of Object.keys(MEDIA)){
  const o=optics('refraction',angle,from,to),s=MEDIA[from]*Math.sin(angle*Math.PI/180);
  near(o.reflected,angle);
  if(s>MEDIA[to]+1e-10){assert(o.total);assert.equal(o.refracted,null);}
  else{assert(!o.total);near(s,MEDIA[to]*Math.sin(o.refracted*Math.PI/180));}
  opticsCount++;
 }
}
assert(optics('refraction',60,'Glas','Luft').total);
assert(optics('refraction',30,'Luft','Wasser').refracted<30);
assert(optics('refraction',30,'Wasser','Luft').refracted>30);
assert.equal(optics('reflection',81),null);assert.equal(optics('refraction',30,'invalid','Luft'),null);
for(let f=100;f<=1000;f+=100)for(let amp=0;amp<=100;amp+=10)for(const medium of ['Luft','Vakuum']){
 const s=soundState(f,amp,medium);near(s.cycles,f*.01);assert.equal(s.propagates,medium==='Luft'&&amp>0);soundCount++;
}
assert.equal(soundState(0,50,'Luft'),null);
const reflected=opticalSVG('reflection',{angle:45,from:'Luft',to:'Glas'});
assert(reflected.includes('data-px-arc="incident"')&&reflected.includes('data-px-arc="reflected"')&&!reflected.includes('data-px-ray="refracted"'));
assert(opticalSVG('refraction',{angle:30,from:'Luft',to:'Glas'}).includes('data-px-ray="refracted"'));
assert(!opticalSVG('refraction',{angle:60,from:'Glas',to:'Luft'}).includes('data-px-ray="refracted"'));
const vacuum=soundSVG({frequency:500,amplitude:50,medium:'Vakuum'});
assert(!vacuum.includes('data-px-propagation'));
assert(vacuum.match(/<polyline points="([^"]+)"/)[1].split(' ').every(point=>point.endsWith(',227.00')));
assert(soundSVG({frequency:500,amplitude:50,medium:'Luft'}).includes('data-px-propagation'));
const topic=JSON.parse(read('content/themen/'+TOPIC+'.json'));
for(let n=0;n<100;n++)for(const mode of ['reflection','refraction','sound']){
 const ms=makePhysicsMissions(mode);assert.equal(ms.length,5);for(const m of ms){assert(topic.lernziele.some(g=>g.id===m.goal));assert(Number.isInteger(m.answer)&&m.answer>=0&&m.answer<m.options.length);assert(m.explain);}
}
assert.equal(recordPhysics([],4).length,0);assert.equal(recordPhysics([],5,1)[0].mode,'physics');assert.equal(recordPhysics(Array(100).fill({}),5,1).length,100);
console.log('✓ Physics Explorer: '+opticsCount+' optical states, '+soundCount+' sound states, 1500 shuffled mission instances and existing goal references.');
