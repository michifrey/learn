/* Independent reference cases for UTC/calendar arithmetic and physical scale models. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
function moduleAPI(file,names,extra={}){
 const c={console,...extra};vm.createContext(c);
 vm.runInContext(fs.readFileSync(path.join(root,'assets',file),'utf8').replace(/export /g,'')+`\nthis.api={${names.join(',')}};`,c);return c.api;
}
const time=moduleAPI('zeitzonen-modell.js',['TIME_PLACES','civilTimeState','solarTimeState','timeOffsetLabel','renderTimeModel','idealZoneState','idealZoneBands','idealZoneAtLongitude']);
// Reference meridians are zone centres, not boundaries: UTC±0 spans 7.5° W–7.5° E.
const bands=time.idealZoneBands(720);
assert.equal(bands.reduce((sum,b)=>sum+b.east-b.west,0),360);
assert.equal(bands.length,25); // 23 complete strips and the two halves at the date line.
assert.equal(bands.filter(b=>b.east-b.west===15).length,23);
assert.equal(bands[12].west,-7.5);assert.equal(bands[12].east,7.5);
for(const b of bands)assert.equal(b.center,b.offset*15);
for(const [lon,offset] of [[0,0],[-.13,0],[7.49,0],[7.5,1],[8.55,1],[-7.51,-1],[-180,-12],[180,12]])assert.equal(time.idealZoneAtLongitude(lon),offset);
assert.equal(time.idealZoneState(1410,1).time,'00:30');assert.equal(time.idealZoneState(1410,1).day,1);
assert.equal(time.idealZoneState(0,-1).time,'23:00');assert.equal(time.idealZoneState(0,-1).day,-1);
assert.equal(time.idealZoneState(720,-12).time,time.idealZoneState(720,12).time);
assert.equal(time.idealZoneState(720,-12).day+1,time.idealZoneState(720,12).day);
assert.throws(()=>time.idealZoneState(720,13));assert.throws(()=>time.idealZoneAtLongitude(181));
const atlas=fs.readFileSync(path.join(root,'content/img/erde-aktiv/weltkarte-natural-earth.svg'),'utf8');
assert(atlas.includes('viewBox="0 0 1440 720"'));assert((atlas.match(/<path /g)||[]).length>100);assert(atlas.includes('Natural Earth'));
const zone=(state,id)=>state.places.find(p=>p.id===id);
const january=time.civilTimeState(720),july=time.civilTimeState(720,'july');
for(const [id,jan,jul] of [['zurich','13:00','14:00'],['london','12:00','13:00'],['newyork','07:00','08:00'],['delhi','17:30','17:30'],['kathmandu','17:45','17:45'],['tokyo','21:00','21:00'],['honolulu','02:00','02:00'],['kiritimati','02:00','02:00']]){
 assert.equal(zone(january,id).time,jan);assert.equal(zone(july,id).time,jul);
}
assert.equal(zone(january,'kiritimati').date,'2026-01-16');
assert.equal(zone(time.civilTimeState(0),'newyork').date,'2026-01-14');
assert.equal(zone(time.civilTimeState(1410),'zurich').date,'2026-01-16');
assert.equal(zone(time.civilTimeState(600),'honolulu').time,zone(time.civilTimeState(600),'kiritimati').time);
assert.equal(zone(time.civilTimeState(600),'honolulu').day+1,zone(time.civilTimeState(600),'kiritimati').day);
assert.equal(time.timeOffsetLabel(345),'UTC+5:45');assert.equal(time.timeOffsetLabel(-210),'UTC−3:30');
for(const [min,lon,clock,day] of [[720,15,'13:00:00',0],[720,-30,'10:00:00',0],[720,.25,'12:01:00',0],[0,-180,'12:00:00',-1],[0,180,'12:00:00',0],[1439,180,'11:59:00',1]]){
 const s=time.solarTimeState(min,lon);assert.equal(s.time,clock);assert.equal(s.day,day);
}
for(const bad of [NaN,-1,1440,12.5])assert.throws(()=>time.civilTimeState(bad));
assert.throws(()=>time.civilTimeState(720,'invalid'));assert.throws(()=>time.solarTimeState(720,181));
let animation=null,cancelled=false;
const solar=moduleAPI('sonnensystem-simulator.js',['SOLAR_PLANETS','SOLAR_SUN','planetPosition','planetScale','renderSolarSystem'],{requestAnimationFrame:cb=>{animation=cb;return 1;},cancelAnimationFrame:()=>{cancelled=true;animation=null;}});
assert.equal(solar.SOLAR_PLANETS.map(p=>p.name).join(','),'Merkur,Venus,Erde,Mars,Jupiter,Saturn,Uranus,Neptun');
const scale=solar.planetScale(10);assert.equal(scale[2].size,10);assert(Math.abs(scale[4].size/scale[2].size-11.209155)<1e-5);
assert.equal(solar.SOLAR_SUN.diameter,1391400);assert.equal(scale[2].distanceAU,1);
for(let i=0;i<8;i++){
 const p=solar.SOLAR_PLANETS[i],a=solar.planetPosition(i),b=solar.planetPosition(i,p.period);
 assert(Math.hypot(a.x-b.x,a.y-b.y)<1e-8,'one own orbital period closes the orbit');
 if(i)assert(p.distance>solar.SOLAR_PLANETS[i-1].distance);
}
assert.throws(()=>solar.planetPosition(8));assert.throws(()=>solar.planetScale(0));
class Element {
 constructor(attrs=''){this.value=attrs.match(/value="([^"]*)"/)?.[1]||'';this.checked=/\bchecked\b/.test(attrs);this.dataset={};for(const m of attrs.matchAll(/data-([a-z-]+)="([^"]*)"/g))this.dataset[m[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=m[2];this.handlers={};this.attributes={};this.innerHTML='';this.textContent='';this.classList={toggle(){}};}
 addEventListener(n,cb){this.handlers[n]=cb;}setAttribute(n,v){this.attributes[n]=v;}
 fire(n){this.handlers[n]?.({target:this});}click(){this.fire('click');}
}
class Root {
 constructor(){this.isConnected=true;}
 set innerHTML(s){this.html=s;this.nodes=[];for(const m of s.matchAll(/<[a-z]+\b([^>]*\b(?:id|data-[a-z-]+)="[^"]+"[^>]*)>/g)){const e=new Element(m[1]);e.id=m[1].match(/\bid="([^"]+)"/)?.[1];this.nodes.push(e);}}
 get innerHTML(){return this.html;}
 querySelector(s){return this.nodes.find(e=>e.id===s.slice(1));}
 querySelectorAll(s){const key=s.slice(6,-1).replace(/-([a-z])/g,(_,c)=>c.toUpperCase());return this.nodes.filter(e=>key in e.dataset);}
}
const el=new Root(),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;'),shell=(title,body)=>{el.innerHTML=`<h2>${title}</h2>${body}`;},get=id=>el.querySelector('#'+id);
time.renderTimeModel(el,{shell,esc,topicId:'rzg-sonnensystem-erde-9'});
assert(get('tz-zone'));assert(get('tz-map').innerHTML.includes('weltkarte-natural-earth.svg'));
assert.equal((get('tz-map').innerHTML.match(/data-tz-zone=/g)||[]).length,25);
get('tz-zone').value='-5';get('tz-zone').fire('input');assert(get('tz-current').innerHTML.includes('07:00'));assert(get('tz-rule').textContent.includes('abziehen'));
get('tz-time').value='0';get('tz-time').fire('input');assert(get('tz-current').innerHTML.includes('Vortag'));
get('tz-mode-zone').click();get('tz-reset').click();assert(get('tz-cards').innerHTML.includes('13:00'));get('tz-season').value='july';get('tz-season').fire('change');assert(get('tz-cards').innerHTML.includes('14:00'));
get('tz-time').value='1410';get('tz-time').fire('input');assert(get('tz-current').innerHTML.includes('Folgetag'));
get('tz-mode-solar').click();get('tz-reset').click();get('tz-longitude').value='-30';get('tz-longitude').fire('input');assert(get('tz-current').innerHTML.includes('10:00:00'));assert(get('tz-rule').textContent.includes('abziehen'));
get('tz-longitude').value='0';get('tz-longitude').fire('input');assert(get('tz-rule').textContent.includes('kein Zeitunterschied'));
solar.renderSolarSystem(el,{shell,esc,topicId:'rzg-sonnensystem-erde-9'});
assert.equal(el.querySelectorAll('[data-ss-planet]').length,8);get('ss-play').click();assert(animation);animation(0);animation(1000);assert(get('ss-time-value').textContent.includes('Tage'));
get('ss-mode-sizes').click();assert(cancelled);assert(get('ss-diagram').innerHTML.includes('ss-sizes'));assert(get('ss-scale-note').textContent.includes('proportional'));
get('ss-sun').checked=true;get('ss-sun').fire('change');assert(get('ss-diagram').innerHTML.includes('Sonne'));
get('ss-zoom').value='3';get('ss-zoom').fire('input');assert.equal(get('ss-zoom-value').textContent,'3×');
get('ss-mode-distances').click();assert(get('ss-diagram').innerHTML.includes('30 AE'));assert(get('ss-scale-note').textContent.includes('vergrössert'));
const earth=moduleAPI('erde-aktiv.js',['renderEarthLab']);
for(const route of ['zeitmodell','sonnensystem']){
 earth.renderEarthLab({id:'rzg-sonnensystem-erde-9'},el,route,{esc,renderTimeModel:time.renderTimeModel,renderSolarSystem:solar.renderSolarSystem});
 assert(el.innerHTML.includes('earth-nav'));assert(get(route==='zeitmodell'?'tz-time':'ss-time'));
}
console.log('✓ World models: winter/summer offsets, fractional zones, day rollover, solar longitude arithmetic, NASA scale ratios, orbital periods, slider flows, animation cleanup and real route integration.');
