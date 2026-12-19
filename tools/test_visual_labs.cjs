const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),load=(p,names)=>{const c=vm.createContext({});vm.runInContext(read(p).replace(/export /g,'')+'\nthis.api={'+names+'};',c);return c.api;};
const {ALL_ELEMENTS,FAMILIES,elementDetail,elementImage}=load('assets/periodic-table.js','ALL_ELEMENTS,FAMILIES,elementDetail,elementImage');
assert.equal(ALL_ELEMENTS.length,118);assert.equal(new Set(ALL_ELEMENTS.map(e=>e.symbol)).size,118);assert.equal(new Set(ALL_ELEMENTS.map(e=>e.row+':'+e.col)).size,118);
for(const [i,e] of ALL_ELEMENTS.entries()){assert.equal(e.z,i+1);assert(e.col>=1&&e.col<=18);assert(FAMILIES[e.category]);assert(elementDetail(e.z).description);assert(elementImage(elementDetail(e.z)).includes('<svg'));}
for(const [z,group,period] of [[1,1,1],[2,18,1],[9,17,2],[26,8,4],[47,11,5],[56,2,6],[72,4,6],[79,11,6],[86,18,6],[88,2,7],[104,4,7],[118,18,7]]){const e=ALL_ELEMENTS[z-1];assert.equal(e.group,group);assert.equal(e.period,period);}
assert.equal(ALL_ELEMENTS.filter(e=>e.category==='lanthanide').length,15);assert.equal(ALL_ELEMENTS.filter(e=>e.category==='actinide').length,15);assert.equal(elementDetail(9).phase,'Gas');assert(elementDetail(9).photo.label.includes('kein elementares Fluor'));assert.equal(elementDetail(118).phase,'Keine Angabe im Schulmodell');
const {circleState,coriolisState,projectileState,circleSVG,coriolisSVG,projectileSVG,releaseWindow,G}=load('assets/mechanics-lab.js','circleState,coriolisState,projectileState,circleSVG,coriolisSVG,projectileSVG,releaseWindow,G');
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b);
let count=0;
for(let m=.5;m<=5;m+=.5)for(let r=1;r<=5;r++)for(let v=1;v<=10;v++)for(let t=0;t<=2;t+=.5){
 const x=circleState(m,r,v,t);near(Math.hypot(x.x,x.y),r);near(Math.hypot(x.vx,x.vy),v);near(x.x*x.vx+x.y*x.vy,0);near(x.force,m*v*v/r);near(x.x*x.ax+x.y*x.ay,-v*v);
 const y=circleState(m,r,v,t+1,t);near(y.x,x.x+x.vx);near(y.y,x.y+x.vy);near(y.force,0);count++;
}
for(let w=-1.5;w<=1.51;w+=.25)for(let t=0;t<=3;t+=.25){const x=coriolisState(w,2,t);near(Math.hypot(x.rotating.x,x.rotating.y),2*t);near(x.inertial.y,0);const y=coriolisState(-w,2,t);near(x.rotating.x,y.rotating.x);near(x.rotating.y,-y.rotating.y);count++;}
for(let v=5;v<=30;v++)for(let a=5;a<=85;a+=5){const p=projectileState(v,a,0),end=projectileState(v,a,p.flight),mid=projectileState(v,a,p.flight/2);near(end.x,p.range);near(end.y,0);near(mid.y,p.height);near(mid.vy,0);near(p.range,v*v*Math.sin(2*a*Math.PI/180)/G);count++;}
assert.equal(circleState(1,0,1),null);assert.equal(coriolisState(1,-1,1),null);assert.equal(projectileState(1,91,0),null);
for(const s of [circleSVG({mass:1,radius:2,speed:4},1,null),coriolisSVG({omega:1,speed:1},2),projectileSVG({speed:10,angle:45},1)])assert(s.includes('<svg')&&!s.includes('NaN'));
const tied={mass:2,radius:2,speed:4};
const rewind=circleSVG(tied,.25,.5,'top'),gliding=circleSVG(tied,.75,.5,'top');
assert.match(rewind,/data-motion-force/);
assert.match(rewind,/16\.00 N/);
assert.match(gliding,/data-motion-tangent/);
assert.match(gliding,/0\.00 N/);
assert(!gliding.includes('data-motion-tether'));
assert(!gliding.includes('data-motion-force'));
for(const r of [1,2,5])for(const v of [1,4,10]){
 const span=releaseWindow(r,v),position=circleState(1,r,v,.5+span,.5);
 assert(Math.hypot(position.x,position.y)<=5.4501);
 assert(span>0&&span<=2);
}
assert.match(coriolisSVG({omega:0,speed:2},2),/data-motion-camera="rotating"/);
console.log('✓ 118 unique element positions, 30 f-block elements, verified detail and image metadata; '+count+' analytic mechanics scenarios.');
