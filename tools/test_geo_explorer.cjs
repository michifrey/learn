const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),ctx=vm.createContext({});
vm.runInContext(read('assets/geo-explorer.js').replace(/export /g,'')+'\nthis.api={PLACES,project,unproject,coordinateLabel,localClock,makeGeoMissions,coordinateCorrect,recordGeo,snapCoordinate,worldSVG};',ctx);
const {PLACES,project,unproject,coordinateLabel,localClock,makeGeoMissions,coordinateCorrect,recordGeo,snapCoordinate,worldSVG}=ctx.api;
let count=0,times=0;
for(let lat=-90;lat<=90;lat+=5)for(let lon=-180;lon<=180;lon+=5){const p=project(lat,lon),q=unproject(p.x,p.y);assert.equal(q.lat,lat);assert.equal(q.lon,lon);count++;}
assert.equal(project(91,0),null);assert.equal(unproject(-1,0),null);
assert.equal(coordinateLabel(-30,45),'30° S / 45° O');
assert.equal(coordinateLabel(...Object.values(snapCoordinate({lat:46.8,lon:8.2},1))),'47° N / 8° O');
assert.equal(coordinateLabel(...Object.values(snapCoordinate({lat:46.8,lon:8.2},15))),'45° N / 15° O');
assert.match(worldSVG(30,-45),/cx="135" cy="60" r="4.5"/);
assert.match(worldSVG(0,0),/Äquator/);
assert.match(worldSVG(0,0),/Nullmeridian/);
assert.equal(PLACES.filter(x=>x.kind==='Kontinent').length,7);assert.equal(PLACES.filter(x=>x.kind==='Ozean').length,5);
assert.equal(localClock(1380,120).time,'01:00');assert.equal(localClock(1380,120).day,1);
assert.equal(localClock(60,-300).time,'20:00');assert.equal(localClock(60,-300).day,-1);
for(let m=0;m<1440;m+=15)for(let off=-720;off<=840;off+=15){const c=localClock(m,off),[h,n]=c.time.split(':').map(Number);assert(h>=0&&h<24&&n>=0&&n<60);assert.equal(c.day*1440+h*60+n,m+off);times++;}
for(let i=0;i<100;i++)for(const mode of ['coordinates','world','time']){
 const ms=makeGeoMissions(mode);assert.equal(ms.length,5);
 for(const m of ms){if(mode==='coordinates'){assert(coordinateCorrect(m,m.lat,m.lon));assert(!coordinateCorrect(m,m.lat+15,m.lon));}else if(mode==='world'){assert(PLACES.some(p=>p.name===m.answer&&p.lat===m.lat&&p.lon===m.lon));}else{assert.equal(new Set(m.options).size,3);assert(m.options.includes(m.answer));assert.equal(m.answer,localClock(m.minutes,m.offset).time+' · '+(['Vortag','gleicher Tag','Folgetag'][localClock(m.minutes,m.offset).day+1]));}}
}
assert.equal(recordGeo([],'time',5,1)[0].topic,'rzg-sonnensystem-erde-9');assert.equal(recordGeo([],'coordinates',5,1)[0].topic,'geo-grundlagen');assert.equal(recordGeo([],'world',4).length,0);
assert(fs.existsSync(path.join(root,'content/img/erde-aktiv/weltkarte-natural-earth.svg')));
console.log('✓ Geo Explorer: '+count+' coordinate round trips, '+times+' time-offset states, 1500 generated mission instances.');
