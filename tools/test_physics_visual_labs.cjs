const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c=vm.createContext({});vm.runInContext(fs.readFileSync('assets/physics-models.js','utf8').replace(/export /g,'')+'\nthis.api={LABS,defaults,calculate};',c);
const {LABS,defaults,calculate}=c.api;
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
console.log('Visual regression: frames, current direction, flow ratios, buoyancy vectors passed.');
