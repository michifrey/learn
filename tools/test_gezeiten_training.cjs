const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),c={Math};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(root,'assets/gezeiten-training.js'),'utf8').replace(/export /g,'')+'\nthis.a={TIDE_PERIOD,tideDuration,tidalTrainingState,tidalCurveSvg,tideConstellationSvg,renderTideTraining};',c);const a=c.a,close=(x,y)=>assert(Math.abs(x-y)<1e-8,`${x} != ${y}`);
assert.equal(a.TIDE_PERIOD,745);assert.equal(a.tideDuration(372.5),'6 h 12 min 30 s');assert.equal(a.tideDuration(1490),'24 h 50 min');
for(const phase of [0,90,180,270]){
 const spring=phase===0||phase===180,r=spring?4:1.8,lo=spring?0:1.1,hi=spring?4:2.9;
 for(const t of [0,745,1490]){const s=a.tidalTrainingState(t,phase);close(s.height,lo);close(s.range,r);assert.equal(s.stage,'Niedrigwasser');}
 for(const t of [372.5,1117.5]){const s=a.tidalTrainingState(t,phase);close(s.height,hi);assert.equal(s.stage,'Hochwasser');}
 assert.equal(a.tidalTrainingState(100,phase).stage,'Flut: Wasser steigt');assert.equal(a.tidalTrainingState(500,phase).stage,'Ebbe: Wasser fällt');
 for(let t=0;t<=1490;t+=2.5){const s=a.tidalTrainingState(t,phase);assert(s.height>=lo-1e-8&&s.height<=hi+1e-8);close(s.height,a.tidalTrainingState(t+745,phase).height);}
 for(const lag of [0,60,120]){assert.equal(a.tidalTrainingState(lag,phase,lag).flow,'Ebbstrom kentert zu Flutstrom');assert.equal(a.tidalTrainingState(lag+372.5,phase,lag).flow,'Flutstrom kentert zu Ebbstrom');assert.equal(a.tidalTrainingState(lag+10,phase,lag).flow,'Flutstrom · zur Küste/Bucht');}
 const svg=a.tidalCurveSvg(0,phase);for(const word of ['Tidehochwasser','Tideniedrigwasser','Tidenhub','Flutdauer','Ebbedauer','Tidedauer','Ebbstromkenterpunkt','Flutstromkenterpunkt','Flutstromdauer'])assert(svg.includes(word));assert(svg.includes('6 h 12 min 30 s'));assert(svg.includes('24:50:00'));
 assert(!a.tidalCurveSvg(0,phase,60,false).includes('Ebbstromkenterpunkt'));assert(!a.tidalCurveSvg(0,phase,60,true,false).includes('Ebbstromkenterpunkt'));
 const figure=a.tideConstellationSvg(phase);for(const text of ['Neumond','Vollmond','Erstes Viertel','Letztes Viertel','Springtide','Nipptide'])assert(figure.includes(text));assert(figure.includes(spring?'auf einer Linie':'im rechten Winkel'));
}
assert(a.tidalTrainingState(372.5,180,60).flow.startsWith('Flutstrom')); // high water may precede current reversal
assert.equal(a.tidalTrainingState(60,180,60).stage,'Flut: Wasser steigt'); // water rising while current is slack
close(a.tidalTrainingState(372.5,180).height,a.tidalTrainingState(372.5,0).height);
close(a.tidalTrainingState(372.5,90).height,a.tidalTrainingState(372.5,270).height);
class E{constructor(attrs=''){this.value=attrs.match(/value="([^"]*)"/)?.[1]||'';this.checked=/\bchecked\b/.test(attrs);this.handlers={};this.innerHTML='';this.textContent='';}addEventListener(k,f){this.handlers[k]=f;}click(){this.handlers.click?.({target:this})}change(){this.handlers.change?.({target:this})}input(){this.handlers.input?.({target:this})}}
class Root{set innerHTML(h){this.html=h;this.nodes=new Map();for(const m of h.matchAll(/<\w+\b([^>]*\bid="([^"]+)"[^>]*)>/g))this.nodes.set('#'+m[2],new E(m[1]));}get innerHTML(){return this.html;}querySelector(s){return this.nodes.get(s)}querySelectorAll(){return[]}}
const el=new Root(),get=id=>el.querySelector('#'+id);a.renderTideTraining(el,{shell:(title,html)=>{el.innerHTML=html},topicId:'rzg-sonnensystem-erde-9'});
assert(get('tt-reading').innerHTML.includes('Niedrigwasser'));get('tt-next').click();assert.equal(get('tt-time').value,372.5);assert(get('tt-reading').innerHTML.includes('Hochwasser'));
get('tt-phase').value='90';get('tt-phase').change();assert(get('tt-reading').innerHTML.includes('1,8 m'));assert(get('tt-scene').innerHTML.includes('Nipptide'));
get('tt-current').checked=false;get('tt-current').change();assert(!get('tt-scene').innerHTML.includes('kenterpunkt'));
get('tt-space').click();assert(get('tt-scene').innerHTML.includes('rechter Winkel')||get('tt-scene').innerHTML.includes('rechten Winkel'));assert(get('tt-reading').innerHTML.includes('90°'));assert(!get('tt-reading').innerHTML.includes('Wasserstand'));
get('tt-phase').value='0';get('tt-phase').change();assert(get('tt-reading').innerHTML.includes('Springtide'));
get('tt-labels').checked=false;get('tt-labels').change();assert(get('tt-reading').innerHTML.includes('Erkläre'));assert(!get('tt-scene').innerHTML.includes('Letztes Viertel'));
get('tt-curve').click();get('tt-time').value='1490';get('tt-time').input();get('tt-next').click();assert.equal(get('tt-time').value,0);
const earth={Math};vm.createContext(earth);vm.runInContext(fs.readFileSync(path.join(root,'assets/erde-aktiv.js'),'utf8').replace(/export /g,'')+'\nthis.render=renderEarthLab;',earth);let routed=false;earth.render({id:'rzg-sonnensystem-erde-9'},el,'tidenkurve',{renderTideTraining:()=>{routed=true}});assert(routed);
const app=fs.readFileSync(path.join(root,'assets/app.js'),'utf8');assert(app.includes('gezeiten-training.js?v=1'));assert(app.includes('erde-aktiv.js?v=tidenkurve-5'));assert(app.includes('renderPolarSun, renderTideTraining'));
const topic=JSON.parse(fs.readFileSync(path.join(root,'content/themen/rzg-sonnensystem-erde-9.json')));assert.equal(topic.lernziele.length,5);assert.equal(topic.karten.filter(x=>x.id.startsWith('tide-')).length,3);assert.equal(topic.uebungen.filter(x=>x.id.startsWith('tide-')).length,3);
console.log('✓ Tides: extrema, rising/falling water, 745-minute period, spring/neap range on a fixed scale, independent reversal offset, durations, all four Moon positions, controls, labels and route/cache integration.');
