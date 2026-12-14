const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),ctx=vm.createContext({});
vm.runInContext(read('assets/space-explorer.js').replace(/export /g,'')+'\nthis.api={TOPIC,PLANETS,PHASES,moonState,seasonState,missions,recordSpace};',ctx);
const {TOPIC,PLANETS,PHASES,moonState,seasonState,missions,recordSpace}=ctx.api;
assert.equal(PLANETS.length,8);assert.equal(PHASES.length,8);
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b);
for(let i=0;i<8;i++){const m=moonState(i);near(Math.hypot(m.x-160,m.y-120),91);near(m.fraction+moonState((i+4)%8).fraction,1);}
near(moonState(0).fraction,0);near(moonState(2).fraction,.5);near(moonState(4).fraction,1);near(moonState(6).fraction,.5);
assert.equal(moonState(8),null);assert.equal(seasonState(0,91),null);
let count=0;
for(let i=0;i<4;i++)for(let lat=-90;lat<=90;lat++){const s=seasonState(i,lat);assert(s.hours>=0&&s.hours<=24);assert(s.noon<=90&&s.noon>=-23.5);near(s.hours+seasonState(i,-lat).hours,24);count++;}
near(seasonState(1,23.5).noon,90);near(seasonState(3,-23.5).noon,90);near(seasonState(1,80).hours,24);near(seasonState(3,80).hours,0);near(seasonState(0,47).hours,12);
assert(seasonState(1,47).hours>seasonState(3,47).hours);assert(seasonState(1,47).noon>seasonState(3,47).noon);
const t=JSON.parse(read('content/themen/'+TOPIC+'.json'));
for(let n=0;n<100;n++)for(const mode of ['planets','moon','seasons']){const ms=missions(mode);assert.equal(ms.length,5);for(const m of ms){assert(t.lernziele.some(g=>g.id===m.goal));assert(Number.isInteger(m.answer)&&m.answer>=0&&m.answer<(mode==='seasons'?4:8));}}
assert.equal(recordSpace([],4).length,0);assert.equal(recordSpace([],5,1)[0].mode,'space');assert.equal(recordSpace(Array(100).fill({}),5,1).length,100);
console.log('✓ Space Explorer: 8 moon phases, '+count+' latitude/season states, 1500 mission prompts and existing goal references.');
