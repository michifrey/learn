const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c=vm.createContext({});vm.runInContext(fs.readFileSync('assets/physics-models.js','utf8').replace(/export /g,'')+'\nthis.api={LABS,defaults,calculate,PHYSICS_CHECKS};',c);
const {LABS,defaults,calculate,PHYSICS_CHECKS}=c.api;
assert.equal(LABS.length,22);assert.equal(new Set(LABS.map(x=>x.id)).size,22);
const val=(id,k,s={},t=0)=>calculate(id,{...defaults(id),...s},t).stats[k][1];
const near=(a,b)=>assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),a+' != '+b);
near(val('newton',0,{m:4,F:12}),3);near(val('newton',1,{F:0,v:2},5),2);
near(val('centrifugal',0,{m:2,r:3,w:2}),24);
near(val('friction',0,{m:5,mu:.5}),24.525);near(val('friction',3,{v:20,mu:.5}),400/(2*.4*9.81));
near(val('drag',0,{k:0},2),19.62);near(val('drag',1,{k:0},2),19.62);assert(val('drag',0,{k:.5},2)<19.62);
near(val('pendulum',0,{L:1}),Math.sqrt(9.81)/(2*Math.PI));
near(val('collision',0),val('collision',1));near(val('collision',4,{e:1}),0);near(val('collision',2,{e:0}),val('collision',3,{e:0}));
near(val('lever',2,{F1:40,r1:1.5,F2:60,r2:1}),0);
near(val('energy',2,{m:3,h:10},1),294.3);near(val('energy',0,{},1)+val('energy',1,{},1),val('energy',2));
near(val('circuit',0,{closed:0}),0);near(val('circuit',0,{U:6,R:12}),.5);
near(val('ohm',0,{U:10,R:5}),2);near(val('series',0,{r1:10,r2:20,parallel:0}),30);near(val('series',0,{r1:10,r2:20,parallel:1}),20/3);near(val('series',1),val('series',2)+val('series',3));
near(val('magnetic',0,{I:5,r:.05}),20);near(val('magnetic',0,{I:-5,r:.05}),20);
near(val('induction',1,{},0),0);near(val('induction',1,{},.25),val('induction',2));
near(val('doppler',0,{v:0,f:500}),500);assert(val('doppler',0)>val('doppler',1));
near(val('interference',0,{phase:180}),0);near(val('interference',0,{phase:0,A:1}),2);
near(val('lens',0,{f:10,g:20}),20);near(val('lens',1,{f:10,g:20}),-1);assert.equal(val('lens',2,{f:10,g:10}),'Parallel');
near(val('spectrum',0,{w:500}),599.584916);near(val('soundwave',1,{medium:0,f:250}),343/250);assert.equal(val('soundwave',1,{medium:2}),'–');
near(val('buoyancy',1),val('buoyancy',2));near(val('pressure',0,{rho:1000,h:5}),49.05);
near(val('bernoulli',2,{A1:.04,A2:.02,v1:1}),-1.5);near(val('gas',0,{n:1,T:300,V:10}),249.43387854);
let count=0;for(const m of LABS){for(const e of ['min','max','value']){const s=Object.fromEntries(m.params.map(p=>[p.key,p[e]]));for(const t of [0,m.duration/2,m.duration]){const r=calculate(m.id,s,t);assert(r&&r.svg.includes('<svg')&&!/NaN|Infinity|undefined/.test(r.svg),m.id);assert(r.stats.every(a=>typeof a[1]!=='number'||Number.isFinite(a[1])),m.id);count++;}}assert.equal(calculate(m.id,{},0),null);assert.equal(calculate(m.id,defaults(m.id),-1),null);}
console.log('22 physics models; '+count+' boundary/time scenarios plus independent analytic references.');

// Visual semantics: assert actual SVG geometry, not just numerical statistics.
const scene=(id,s={},t=0)=>calculate(id,{...defaults(id),...s},t).svg;
const group=(svg,attr,value)=>{
 const re=new RegExp('<g '+attr+'="'+value+'">([\\s\\S]*?)</g>');
 const m=svg.match(re);assert(m,'Missing '+attr+'='+value);return m[1];
};
const circles=svg=>Array.from(svg.matchAll(/<circle cx="([^"]+)" cy="([^"]+)"/g),m=>[Number(m[1]),Number(m[2])]);
const body=(svg,frame)=>{
 const start=svg.indexOf('<g data-frame="'+frame+'">');assert(start>=0);
 return circles(group(svg.slice(start),'data-body','true'))[0];
};
const vector=(svg,force)=>{
 const g=group(svg,'data-force',force),m=g.match(/<path d="M([^ ]+) ([^L]+)L([^ ]+) ([^"]+)"/);
 assert(m,'Missing force path');return [Number(m[1]),Number(m[2]),Number(m[3]),Number(m[4])];
};
const length=v=>Math.hypot(v[2]-v[0],v[3]-v[1]);
const rot0=scene('centrifugal',{},0),rot1=scene('centrifugal',{},1);
assert.deepEqual(body(rot0,'rotating'),body(rot1,'rotating'));
assert.notDeepEqual(body(rot0,'inertial'),body(rot1,'inertial'));
for(const t of [0,0.75,2,5,8]){
 const z=scene('centrifugal',{},t);
 const [x,y]=body(z,'inertial');
 const v=vector(z,'centripetal');
 near(v[0],x);near(v[1],y);
 assert((v[2]-x)*(160-x)+(v[3]-y)*(155-y)>0);
 const rr=z.slice(z.indexOf('<g data-frame="rotating">'));
 const a=vector(rr,'centripetal'),b=vector(rr,'centrifugal');
 near(a[2]-a[0],-(b[2]-b[0]));near(a[3]-a[1],-(b[3]-b[1]));
 assert(b[2]>b[0]);
 assert(!z.slice(0,z.indexOf('<g data-frame="rotating">')).includes('data-force="centrifugal"'));
}
assert(!scene('centrifugal',{w:0},2).includes('data-force='));
near(val('centrifugal',0,{w:2}),4*val('centrifugal',0,{w:1}));
const current=t=>circles(group(scene('circuit',{},t),'data-current','conventional'));
assert(current(.1)[0][0]<current(0)[0][0]);
near(current(0)[0][1],265);
assert(!scene('circuit',{closed:0},1).includes('data-current='));
assert(!scene('circuit',{U:0},1).includes('data-current='));
for(const [A1,A2] of [[.04,.02],[.04,.04],[.02,.04],[.1,.005]]){
 const p={A1,A2,v1:1},z0=scene('bernoulli',p,0),z1=scene('bernoulli',p,.01);
 const dx=section=>circles(group(z1,'data-flow',section))[0][0]-circles(group(z0,'data-flow',section))[0][0];
 assert(dx('inlet')>0);near(dx('outlet')/dx('inlet'),A1/A2);
}
for(const bodyDensity of [200,800,1000,1600]){
 const p={rho:1000,body:bodyDensity,V:.01},z=scene('buoyancy',p),a=vector(z,'buoyancy'),b=vector(z,'weight');
 assert(a[3]<a[1]);assert(b[3]>b[1]);
 near(length(a)/length(b),val('buoyancy',1,p)/val('buoyancy',2,p));
}
const immersed=body=>Number(scene('buoyancy',{rho:1000,body,V:.01}).match(/data-submerged="([^"]+)"/)[1]);
near(immersed(200)/immersed(1000),.2);
near(immersed(800)/immersed(1000),.8);
near(immersed(1600),immersed(1000));
assert.match(scene('buoyancy',{rho:1000,body:1000}),/>Schwebt</);
assert.match(scene('buoyancy',{rho:1000,body:1400}),/>Sinkt</);
const outletRadius=A2=>Number(scene('bernoulli',{A1:.04,A2}).match(/data-pipe-outlet="([^"]+)"/)[1]);
near(outletRadius(.04)/outletRadius(.01),2);
assert.match(scene('bernoulli',{A1:.04,A2:.02}),/Druck bei Messstelle 2 tiefer/);
assert.match(scene('bernoulli',{A1:.04,A2:.04,v1:1.6}),/Druck bei Messstelle 2 gleich/);
assert.match(scene('bernoulli',{A1:.02,A2:.04}),/Druck bei Messstelle 2 höher/);
console.log('Visual regression: frames, current direction, flow ratios, buoyancy vectors passed.');


// Quality pass: all 22 conceptual checks plus additional independent physical invariants.
assert.equal(Object.keys(PHYSICS_CHECKS).length,22);
for(const lab of LABS){
 const q=PHYSICS_CHECKS[lab.id];assert(q&&q.question&&q.explanation&&q.options.length===3&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<3,lab.id);
 assert.equal(new Set(q.options).size,3);
}
near(val('newton',0,{m:2,F:8}),2*val('newton',0,{m:4,F:8}));
const n=scene('newton',{F:20},1),na=vector(n,'on-a'),nb=vector(n,'on-b');
near(na[2]-na[0],-(nb[2]-nb[0]));assert(na[0]<nb[0]);assert(na[2]<na[0]&&nb[2]>nb[0]);
const newtonPosition=(p,t)=>Number(scene('newton',p,t).match(/data-newton-wagon="([^"]+)"/)[1]);
assert(newtonPosition({F:12,m:4},1)>newtonPosition({F:12,m:8},1));
near(newtonPosition({F:0,v:2,m:1},1),newtonPosition({F:0,v:2,m:10},1));
assert(!scene('newton',{F:0},1).includes('data-force="on-a"'));
assert.match(scene('newton',{F:0,v:2},1),/data-newton-distance="2"/);
near(val('friction',2,{F:0}),0);near(val('friction',3,{v:20}),4*val('friction',3,{v:10}));
assert(val('drag',0,{k:.5},3)<val('drag',0,{k:.1},3));
assert(val('pendulum',0,{L:2})<val('pendulum',0,{L:1}));
for(const e of [0,.5,1]){near(val('collision',0,{e}),val('collision',1,{e}));assert(val('collision',4,{e})>=0);}
near(val('lever',0,{F1:20,r1:2}),val('lever',0,{F1:40,r1:1}));
near(val('energy',3,{h:10,m:1},4),val('energy',3,{h:10,m:10},4));
near(val('circuit',1,{closed:0}),0);
near(val('ohm',0,{U:6,R:20}),val('ohm',0,{U:6,R:10})/2);
const ser={parallel:0,r1:10,r2:20,U:6},par={...ser,parallel:1};
near(val('series',2,ser),val('series',3,ser));near(val('series',4,ser)+val('series',5,ser),6);
near(val('series',4,par),6);near(val('series',5,par),6);
assert(scene('series',par).includes('data-branch="r1"')&&scene('series',par).includes('data-branch="r2"'));
assert(!scene('series',{...par,U:0}).includes('data-branch='));
near(val('magnetic',0,{r:.1}),val('magnetic',0,{r:.05})/2);
near(val('induction',2,{f:2}),2*val('induction',2,{f:1}));
const coilParams={...defaults('induction'),f:2.5};
const period=1/coilParams.f;
const quarterTurn=period/4;
const firstCycle=[
 [0,1,0],
 [quarterTurn,0,1],
 [period/2,-1,0],
 [3*quarterTurn,0,-1],
 [period,1,0]
];
for(const [time,fluxRatio,voltageRatio] of firstCycle){
 const {induction,stats,svg}=calculate('induction',coilParams,time,{withSvg:false});
 assert.equal(svg,undefined);
 near(induction.flux/induction.maxFlux,fluxRatio);
 near(induction.voltage/induction.peakVoltage,voltageRatio);
 near(stats[0][1],induction.flux);
 near(stats[1][1],induction.voltage);
 near(stats[3][1],induction.angle*180/Math.PI);
}
const delta=1e-5,phaseTime=period/7;
const slope=(val('induction',0,coilParams,phaseTime+delta)-val('induction',0,coilParams,phaseTime-delta))/(2*delta);
near(val('induction',1,coilParams,phaseTime),-coilParams.N*slope);
assert(val('doppler',0,{v:80})>val('doppler',0,{v:20}));
near(val('interference',0,{phase:360}),2);
for(const p of [{f:10,g:20,h:4},{f:15,g:10,h:2},{f:10,g:10,h:2},{f:30,g:29,h:10}]){
 const z=scene('lens',p);assert(z.includes('data-ray="parallel"')&&z.includes('data-ray="central"'));
 if(p.g<p.f)assert(z.includes('data-ray="virtual"'));
 if(p.g===p.f)assert(z.includes('Bild im Unendlichen'));
 if(p.f===30)assert(z.includes('ausserhalb des sichtbaren Ausschnitts'));
 const slope=key=>{const v=group(z,'data-ray',key).match(/<path d="M([^ ]+) ([^L]+)L([^ ]+) ([^"]+)"/);return (Number(v[4])-Number(v[2]))/(Number(v[3])-Number(v[1]));};
 near(slope('parallel'),p.h/p.f);near(slope('central'),p.h/p.g);
}
assert(val('spectrum',1,{w:400})>val('spectrum',1,{w:700}));
assert(val('soundwave',1,{medium:1})>val('soundwave',1,{medium:0}));
assert.equal(val('soundwave',1,{medium:2}),'–');
assert(val('buoyancy',2,{body:1600})>val('buoyancy',1,{body:1600}));
near(val('pressure',0,{h:6}),2*val('pressure',0,{h:3}));
assert.match(scene('pressure',{h:0}),/data-pressure-probe="true" cx="233" cy="68"/);
assert.match(scene('pressure',{h:10}),/data-pressure-probe="true" cx="233" cy="284"/);
assert.match(scene('pressure',{rho:1000,h:5}),/49\.05 kPa/);
near(val('bernoulli',2,{A1:.04,A2:.04}),0);
assert(val('bernoulli',2,{A1:.02,A2:.04})>0);
near(val('gas',0,{V:10}),2*val('gas',0,{V:20}));
near(val('gas',0,{T:400}),2*val('gas',0,{T:200}));
assert.match(scene('gas',{V:5}),/data-gas-piston="145"/);
assert.match(scene('gas',{V:30}),/data-gas-piston="520"/);
assert.match(scene('gas',{V:5}),/Volumen 5 L/);
const particle=(T,t)=>circles(group(scene('gas',{T},t),'data-gas','particles'))[0];
const displacement=T=>{const a=particle(T,0),b=particle(T,.01);return Math.hypot(b[0]-a[0],b[1]-a[1]);};
near(displacement(400)/displacement(200),Math.sqrt(2));
console.log('22 prediction checks, additional model invariants and geometry regressions passed.');

const waveContext=vm.createContext({});
vm.runInContext(fs.readFileSync('assets/ripple-tank-model.js','utf8').replace(/export /g,'')
 +'\nthis.api={BASIN,RIPPLE_TANK,calculateRippleTank,rippleAt};',waveContext);
const {BASIN,RIPPLE_TANK,calculateRippleTank,rippleAt}=waveContext.api;
const tankDefaults=Object.fromEntries(RIPPLE_TANK.params.map(({key,value})=>[key,value]));
const tank=(overrides,time=0)=>calculateRippleTank({...tankDefaults,...overrides},time);
const tankValue=(index,overrides,time)=>tank(overrides,time).stats[index][1];
for(const time of [0,.125,.25,1,6]){
 near(tankValue(0,{phase:0},time),2);
 near(tankValue(0,{phase:180},time),0);
 near(tankValue(1,{phase:180},time),0);
 near(tankValue(0,{phase:180,sourceB:0},time),1);
 near(tankValue(1,{phase:180,sourceB:0},time),tankValue(1,{phase:0,sourceB:0},time));
 near(tankValue(2,{probeX:5},time),-tankValue(2,{probeX:-5},time));
}
const offCenter={spacing:10,wavelength:4,phase:30,probeX:6};
const t=.18;
const dy=BASIN.probeY-BASIN.sourceY;
const ra=Math.hypot(offCenter.probeX+offCenter.spacing/2,dy);
const rb=Math.hypot(offCenter.probeX-offCenter.spacing/2,dy);
const angle=2*Math.PI*(8*t/offCenter.wavelength);
const k=2*Math.PI/offCenter.wavelength;
near(tankValue(1,offCenter,t),Math.cos(angle-k*ra)+Math.cos(angle-k*rb+Math.PI/6));
near(tankValue(0,offCenter),2*Math.abs(Math.cos((Math.PI/6+k*(ra-rb))/2)));
near(tankValue(2,offCenter),rb-ra);
near(tankValue(3,{wavelength:2}),4);
near(tankValue(3,{wavelength:8}),1);
const single=tank({sourceB:0}).surface.wave;
const depth=BASIN.sourceY;
const atRadius=rippleAt(single,-single.spacing/2+2,depth);
const perpendicular=rippleAt(single,-single.spacing/2,depth+2);
near(atRadius.cosine,perpendicular.cosine);
near(atRadius.sine,perpendicular.sine);
assert.equal(tank({wavelength:0}),null);
assert.equal(tank({sourceB:.5}),null);
assert.equal(tank({},-1),null);
console.log('Ripple tank: 2D path lengths, local phase, complete cancellation, radial symmetry and parameter boundaries passed.');
