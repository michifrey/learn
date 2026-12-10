const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),ctx={Math};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'assets/polar-sonnenstand.js'),'utf8').replace(/export /g,'')+'\nthis.api={POLAR_BANDS,polarState,polarPoint,polarGlobeSvg,polarDaySvg,renderPolarSun};',ctx);const a=ctx.api;
const close=(x,y)=>assert(Math.abs(x-y)<1e-7,`${x} != ${y}`);
assert.equal(JSON.stringify(a.POLAR_BANDS.map(x=>x.latitude)),JSON.stringify([66.5,23.5,0,-23.5,-66.5]));
for(const season of ['june','december']){
 const sign=season==='june'?1:-1;
 close(a.polarState(70*sign,season,12).noon,43.5);close(a.polarState(70*sign,season,0).midnight,3.5);
 close(a.polarState(70*sign,season).daylight,24);assert.equal(a.polarState(70*sign,season).kind,'day');
 close(a.polarState(-70*sign,season).noon,-3.5);close(a.polarState(-70*sign,season).daylight,0);assert.equal(a.polarState(-70*sign,season).kind,'night');
 close(a.polarState(66.5*sign,season).daylight,24);close(a.polarState(-66.5*sign,season).daylight,0);
 assert(a.polarState(66*sign,season).daylight<24);assert(a.polarState(-66*sign,season).daylight>0);
 close(a.polarState(0,season).daylight,12);close(a.polarState(0,season).noon,66.5);
 assert(a.polarState(23.5*sign,season,12).zenith);assert(!a.polarState(23.5*sign,season,0).zenith);
 const zenith=a.polarPoint(23.5*sign,season,12);close(zenith.x,-180);close(zenith.y,0);
 for(let lat=-90;lat<=90;lat+=.5){
  const noon=a.polarState(lat,season,12),mid=a.polarState(lat,season,0);
  close(noon.altitude,noon.noon);close(mid.altitude,mid.midnight);
  close(noon.daylight+a.polarState(-lat,season).daylight,24);
  for(const hour of [0,6,12,18,24]){
   const point=a.polarPoint(lat,season,hour),s=a.polarState(lat,season,hour);
   assert(point.x**2+point.y**2<=180**2+1e-6);
   close(-point.x/180,Math.sin(s.altitude*Math.PI/180)); // drawn light/shadow agrees with the horizon curve
  }
 }
 const svg=a.polarGlobeSvg(season,70,12);for(const label of ['66,5° N','66,5° S','23,5° N','23,5° S','Äquator','Senkrechte zur Bahnebene','90° hoch'])assert(svg.includes(label),label);
 assert(svg.includes(season==='june'?'Nordpolargebiet: Polartag':'Nordpolargebiet: Polarnacht'));
 assert(!a.polarGlobeSvg(season,70,12,false).includes('Nordpolargebiet:'));
 const curve=a.polarDaySvg(season,70,12);assert(curve.includes('Mitternacht:'));assert(curve.includes('Mittag:'));assert(curve.includes('Horizont'));
}
close(a.polarState(47,'june').noon,66.5);close(a.polarState(47,'december').noon,19.5);
class E{constructor(attrs=''){this.handlers={};this.value=attrs.match(/value="([^"]*)"/)?.[1]||'';this.checked=/\bchecked\b/.test(attrs);this.innerHTML='';this.textContent='';}addEventListener(e,f){this.handlers[e]=f;}click(){this.handlers.click?.({target:this});}input(){this.handlers.input?.({target:this});}change(){this.handlers.change?.({target:this});}}
class Root{set innerHTML(h){this.html=h;this.nodes=new Map();for(const m of h.matchAll(/<\w+\b([^>]*\bid="([^"]+)"[^>]*)>/g))this.nodes.set('#'+m[2],new E(m[1]));}get innerHTML(){return this.html;}querySelector(s){return this.nodes.get(s);}querySelectorAll(){return[];}}
const el=new Root(),get=id=>el.querySelector('#'+id);
a.renderPolarSun(el,{shell:(title,body)=>{el.innerHTML=body},esc:String,topicId:'rzg-sonnensystem-erde-9'});
assert(get('polar-results').innerHTML.includes('Polarnacht'));assert(get('polar-globe').innerHTML.includes('Dezember-Sonnenwende'));
get('polar-june').click();assert(get('polar-results').innerHTML.includes('Polartag'));assert(get('polar-day').innerHTML.includes('Mitternacht: 3,5°'));
get('polar-hour').value='0';get('polar-hour').input();assert(get('polar-results').innerHTML.includes('3,5°'));
get('polar-place').value='23.5';get('polar-place').change();get('polar-hour').value='12';get('polar-hour').input();assert(get('polar-results').innerHTML.includes('90°'));
get('polar-latitude').value='45';get('polar-latitude').input();assert(get('polar-place').innerHTML.includes('Eigene Breite'));assert.equal(get('polar-place').value,'45');
get('polar-labels').checked=false;get('polar-labels').change();assert(!get('polar-results').innerHTML.includes('earth-readings'));assert(!get('polar-globe').innerHTML.includes('Nordpolargebiet:'));
get('polar-december').click();assert(!get('polar-labels').checked);
const earth={Math};vm.createContext(earth);vm.runInContext(fs.readFileSync(path.join(root,'assets/erde-aktiv.js'),'utf8').replace(/export /g,'')+'\nthis.render=renderEarthLab;',earth);let routed=false;earth.render({id:'rzg-sonnensystem-erde-9'},el,'polar',{esc:String,renderPolarSun:()=>{routed=true}});assert(routed);
const app=fs.readFileSync(path.join(root,'assets/app.js'),'utf8');assert(app.includes('polar-sonnenstand.js?v=1'));assert(app.includes('erde-aktiv.js?v=tidenkurve-5'));assert(app.includes('renderSchoolTime, renderPolarSun'));
const t=JSON.parse(fs.readFileSync(path.join(root,'content/themen/rzg-sonnensystem-erde-9.json')));assert.equal(t.lernziele.length,5);assert.equal(t.karten.filter(c=>c.id.startsWith('polar-')).length,4);assert.equal(t.uebungen.filter(c=>c.id.startsWith('polar-')).length,4);assert(t.quellen.some(q=>q.datei.endsWith('Wendekreise_Polarkreise_Lernplakat_A4.pdf')));
console.log('✓ Polar/Sun: degree labels, zenith and polar-circle boundary, June/December, midnight/noon, all latitudes, diagram illumination versus solar curve, controls, label hiding and route/cache integration.');
