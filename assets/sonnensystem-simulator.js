/* NASA tabulated diameters (equatorial), mean distances and sidereal orbital periods. */
export const SOLAR_PLANETS = [
  {id:'merkur',name:'Merkur',diameter:4879,distance:57.9,period:88,color:'#9a938a',kind:'Gesteinsplanet'},
  {id:'venus',name:'Venus',diameter:12104,distance:108.2,period:224.7,color:'#d9b67f',kind:'Gesteinsplanet'},
  {id:'erde',name:'Erde',diameter:12756,distance:149.6,period:365.2,color:'#397fbd',kind:'Gesteinsplanet'},
  {id:'mars',name:'Mars',diameter:6792,distance:228,period:687,color:'#b75e3f',kind:'Gesteinsplanet'},
  {id:'jupiter',name:'Jupiter',diameter:142984,distance:778.5,period:4331,color:'#c7a482',kind:'Gasriese'},
  {id:'saturn',name:'Saturn',diameter:120536,distance:1432,period:10747,color:'#d7bd89',kind:'Gasriese'},
  {id:'uranus',name:'Uranus',diameter:51118,distance:2867,period:30589,color:'#86c7d4',kind:'Eisriese'},
  {id:'neptun',name:'Neptun',diameter:49528,distance:4515,period:59800,color:'#3b60b9',kind:'Eisriese'},
];
export const SOLAR_SUN = {id:'sonne',name:'Sonne',diameter:1391400,color:'#efb643'};
const ssFmt=(n,d=0)=>n.toLocaleString('de-CH',{maximumFractionDigits:d});
const ssWrap=(x,n)=>((x%n)+n)%n;
export function planetPosition(index,days=0) {
  if(!Number.isInteger(index)||index<0||index>7||!Number.isFinite(days))throw new RangeError('Invalid planet or model time');
  const p=SOLAR_PLANETS[index],angle=ssWrap(index*43-days/p.period*360,360),r=[42,70,98,126,175,212,249,286][index];
  return {angle,r,x:430+r*Math.cos(angle*Math.PI/180),y:323+r*Math.sin(angle*Math.PI/180)};
}
export function planetScale(earthDiameter=1) {
  if(!Number.isFinite(earthDiameter)||earthDiameter<=0)throw new RangeError('Invalid scale');
  return SOLAR_PLANETS.map(p=>({...p,size:p.diameter/12756*earthDiameter,distanceAU:p.distance/149.6,diameterRatio:p.diameter/12756}));
}
function planetDisc(p,x,y,r,id,rings=false) {
  let texture='';
  if(p.id==='jupiter'||p.id==='saturn')texture=Array.from({length:9},(_,i)=>`<rect x="${x-r}" y="${y-r+i*r*2/9}" width="${2*r}" height="${r/9}" fill="${i%2?'#f0d9ae':'#87674e'}" opacity=".38"/>`).join('');
  if(p.id==='jupiter')texture+=`<ellipse cx="${x+r*.25}" cy="${y+r*.35}" rx="${r*.24}" ry="${r*.12}" fill="#9f4b32"/>`;
  if(p.id==='erde')texture=`<path d="M${x-r*.65} ${y-r*.6}l${r*.5} ${r*.1} ${r*.17} ${r*.6} ${-r*.25} ${r*.5} ${-r*.4} ${-r*.15}Z M${x+r*.15} ${y-r*.15}l${r*.6} ${r*.2} ${-r*.1} ${r*.55} ${-r*.4} ${-r*.25}Z" fill="#7f9a62"/><path d="M${x-r} ${y-r*.5}Q${x} ${y-r*.85} ${x+r} ${y-r*.3}" fill="none" stroke="white" stroke-width="${r*.16}" opacity=".6"/>`;
  if(p.id==='mars'||p.id==='merkur')texture=`<ellipse cx="${x+r*.1}" cy="${y+r*.3}" rx="${r*.5}" ry="${r*.25}" fill="#422f2e" opacity=".25"/>`;
  return `<defs><radialGradient id="ss-light-${id}" cx="28%" cy="25%" r="78%"><stop stop-color="#fff" stop-opacity=".5"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".8"/></radialGradient><clipPath id="ss-clip-${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs>${rings&&p.id==='saturn'?`<ellipse cx="${x}" cy="${y}" rx="${r*2.3}" ry="${r*.5}" fill="none" stroke="#a89474" stroke-width="${r*.3}"/>`:''}<circle cx="${x}" cy="${y}" r="${r}" fill="${p.color}"/><g clip-path="url(#ss-clip-${id})">${texture}</g><circle cx="${x}" cy="${y}" r="${r}" fill="url(#ss-light-${id})"/>`;
}
function orbitDiagram(days,selected,labels) {
  return `<svg class="ss-orbits" viewBox="0 0 1000 660" role="img" aria-label="Acht Planeten in der richtigen Bahnreihenfolge. Bahnradien und Planetengrössen für die Übersicht vergrössert."><rect width="1000" height="660" rx="16" fill="#09172b"/>
    <circle cx="430" cy="323" r="151" fill="none" stroke="#977d5b" stroke-width="11" stroke-dasharray="1 9" opacity=".7"/>
    ${SOLAR_PLANETS.map((p,i)=>{const v=planetPosition(i,days);return `<circle cx="430" cy="323" r="${v.r}" fill="none" stroke="${selected===p.id?'#7dbde4':'#40546d'}" stroke-width="${selected===p.id?2:1}"/>`;}).join('')}
    ${planetDisc(SOLAR_SUN,430,323,22,'sun')}
    ${SOLAR_PLANETS.map((p,i)=>{const v=planetPosition(i,days),r=i<4?7:12;return planetDisc(p,v.x,v.y,r,'orbit-'+p.id,true)+(selected===p.id?`<circle cx="${v.x}" cy="${v.y}" r="${r+6}" stroke="#f2c16b" stroke-width="2" fill="none"/>`:'')+(labels?`<text x="${v.x+16}" y="${v.y-13}" fill="#eef5fd" font-size="17">${i+1} ${p.name}</text>`:'');}).join('')}
    <text x="770" y="58" fill="#d4e2ef" font-size="18">Blick von Norden</text><text x="770" y="90" fill="#b6cadb" font-size="16">Umlauf gegen den Uhrzeigersinn</text><text x="770" y="140" fill="#c5a57a" font-size="17">Asteroidengürtel:</text><text x="770" y="167" fill="#c5a57a" font-size="17">zwischen Mars und Jupiter</text>
    <text x="770" y="543" fill="#cbdce9" font-size="17">Innen: vier Gesteinsplaneten</text><text x="770" y="570" fill="#cbdce9" font-size="17">Aussen: vier Riesenplaneten</text>
    <text x="40" y="640" fill="#b6cadb" font-size="16">Bahnen kreisförmig und auseinandergezogen · keine aktuelle Planetenkonstellation</text></svg>`;
}
function sizeDiagram(zoom,withSun) {
  const earth=withSun?4:15,items=withSun?[SOLAR_SUN,...SOLAR_PLANETS]:SOLAR_PLANETS;
  let cursor=35;const positions=items.map((p,i)=>{const d=p.diameter/12756*earth,r=d/2;const width=Math.max(d,73);const x=cursor+width/2;cursor+=width+32;return {p,r,x,i};});
  const h=withSun?580:345,cy=withSun?265:150;
  return `<svg class="ss-sizes" viewBox="0 0 ${cursor} ${h}" style="width:${Math.round(cursor*zoom)}px;max-width:none" role="img" aria-label="Durchmesser im gleichen linearen Massstab; die Zwischenräume sind frei gewählt."><rect width="${cursor}" height="${h}" rx="14" fill="#09172b"/>
    ${positions.map(({p,r,x,i})=>planetDisc(p,x,cy,r,'size-'+p.id)+`<line x1="${x}" y1="${cy+r+6}" x2="${x}" y2="${h-73}" stroke="#64788e"/><text x="${x}" y="${h-48}" text-anchor="middle" fill="#f2f7fc" font-size="17">${p.name}</text><text x="${x}" y="${h-24}" text-anchor="middle" fill="#bbd0e3" font-size="15">${ssFmt(p.diameter/12756,2)} × Erde</text>`).join('')}</svg>`;
}
function distanceDiagram(zoom) {
  const w=1100,scale=1000/4515;
  return `<svg class="ss-distances" viewBox="0 0 ${w} 410" style="width:${w*zoom}px;max-width:none" role="img" aria-label="Mittlere Entfernungen der Planeten von der Sonne auf einer linearen Skala. Symbole sind vergrössert."><rect width="${w}" height="410" rx="14" fill="#09172b"/>
    <line x1="45" y1="200" x2="1045" y2="200" stroke="#859ab2"/>
    ${[0,5,10,15,20,25,30].map(au=>`<line x1="${45+au*149.6*scale}" y1="185" x2="${45+au*149.6*scale}" y2="215" stroke="#99b2c9"/><text x="${45+au*149.6*scale}" y="375" text-anchor="middle" fill="#bdcfe0" font-size="16">${au} AE</text>`).join('')}
    <rect x="${45+2.1*149.6*scale}" y="65" width="${1.2*149.6*scale}" height="275" fill="#9c7b50" opacity=".25"/>
    <circle cx="45" cy="200" r="10" fill="#edb746"/>
    ${SOLAR_PLANETS.map((p,i)=>{const x=45+p.distance*scale,yy=i<4?52+i*65:i%2?100:290;return `<circle cx="${x}" cy="200" r="4" fill="${p.color}"/><line x1="${x}" y1="200" x2="${x}" y2="${yy+5}" stroke="${p.color}"/><text x="${i===7?x-5:x+5}" y="${yy}" text-anchor="${i===7?'end':'start'}" fill="#e4eef8" font-size="16">${i+1} ${p.name}</text>`;}).join('')}
    <text x="400" y="40" fill="#cddde9" font-size="18">1 AE ≈ 149.6 Millionen km</text><text x="400" y="68" fill="#b7ccdf" font-size="16">Die inneren Planeten liegen sehr dicht bei der Sonne.</text></svg>`;
}
export function renderSolarSystem(root,{shell,esc,topicId}) {
  const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
  let mode='orbits',days=0,selected='erde',zoom=1,withSun=false,labels=true,playing=false,frame=null,last=null,infoSelection='';
  const stop=()=>{playing=false;if(frame!==null)cancelAnimationFrame(frame);frame=null;last=null;};
  const update=()=>{
    const p=SOLAR_PLANETS.find(p=>p.id===selected),i=SOLAR_PLANETS.indexOf(p);
    if(infoSelection!==selected){infoSelection=selected;$('#ss-info').innerHTML=`<span class="eyebrow">${i+1}. Planet · ${p.kind}</span><h3>${p.name}</h3><div class="ss-facts"><span>Durchmesser<strong>${ssFmt(p.diameter)} km</strong></span><span>Im Vergleich zur Erde<strong>${ssFmt(p.diameter/12756,2)} × Durchmesser</strong></span><span>Mittlere Entfernung<strong>${ssFmt(p.distance/149.6,2)} AE</strong></span><span>Ein Umlauf<strong>${ssFmt(p.period,1)} Tage${p.period>365.2?' ≈ '+ssFmt(p.period/365.2,1)+' Jahre':''}</strong></span></div>`;}
    $$('[data-ss-planet]').forEach(b=>{b.classList.toggle('is-selected',b.dataset.ssPlanet===selected);b.setAttribute('aria-pressed',String(b.dataset.ssPlanet===selected));});
    if(mode==='orbits'){
      $('#ss-time').value=Math.round(days);$('#ss-time-value').textContent=`${ssFmt(days,0)} Tage · ${ssFmt(days/365.2,2)} Erdenjahre seit Modellstart`;
      $('#ss-diagram').innerHTML=orbitDiagram(days,selected,labels);
    }else{
      $('#ss-zoom-value').textContent=`${zoom}×`;
      $('#ss-diagram').innerHTML=mode==='sizes'?sizeDiagram(zoom,withSun):distanceDiagram(zoom);
      $('#ss-scale-note').textContent=mode==='sizes'?'Alle Kugeldurchmesser sind proportional. Nur die Abstände zwischen den Kugeln sind frei gewählt; Saturns Ringe werden hier nicht mitgemessen.':'Die Positionen entsprechen den mittleren Sonnenentfernungen auf einer linearen Skala. Planetensymbole sind für die Sichtbarkeit vergrössert. Der Gürtel ist nur als ungefähre Region markiert.';
    }
  };
  const tick=stamp=>{
    if(!playing||!root.isConnected||!$('#ss-time')){stop();return;}
    if(last===null)last=stamp;
    if(stamp-last>=40){days=ssWrap(days+Math.min((stamp-last)/1000,.15)*365.2,36520);last=stamp;update();}
    frame=requestAnimationFrame(tick);
  };
  const draw=()=>{
    stop();infoSelection='';shell('Sonnensystem-Simulator',`<section class="card ss-model"><p class="eyebrow">Lernziel 1 · 8. Klasse Bez</p><p>Eine Ansicht pro Frage: <strong>Was kommt nach Mars? Wie gross ist Jupiter? Wie weit ist Neptun entfernt?</strong></p><div class="earth-presets" role="group" aria-label="Ansicht des Sonnensystems">${[['orbits','Reihenfolge & Umlauf'],['sizes','Echte Grössen'],['distances','Echte Entfernungen']].map(([id,n])=>`<button class="btn ${mode===id?'':'btn--ghost'}" id="ss-mode-${id}" aria-pressed="${mode===id}">${n}</button>`).join('')}</div>
      <ol class="ss-order" aria-label="Planeten von der Sonne nach aussen">${SOLAR_PLANETS.map((p,i)=>`<li${i===4?' class="ss-after-belt"':''}><button data-ss-planet="${p.id}" class="ss-pick" aria-pressed="${selected===p.id}"><span class="ss-dot" style="--planet-color:${p.color}"></span><span><small>${i+1}</small>${p.name}</span></button></li>`).join('')}</ol><p class="small">Sonne → Merkur → Venus → Erde → Mars → <strong>Asteroidengürtel</strong> → Jupiter → Saturn → Uranus → Neptun.</p>
      <div class="earth-controls">${mode==='orbits'?`<label for="ss-time">Zeit seit Modellstart</label><output id="ss-time-value" for="ss-time" class="tz-reference"></output><input id="ss-time" type="range" min="0" max="36520" step="1" value="${Math.round(days)}"><div class="earth-presets"><button class="btn" id="ss-play">Umlauf abspielen</button>${[[0,'Start'],[365.2,'1 Erdenjahr'],[4331,'1 Jupiterjahr'],[36520,'100 Erdenjahre']].map(([d,n])=>`<button class="btn btn--ghost" data-ss-days="${d}">${n}</button>`).join('')}</div><label class="earth-switch"><input id="ss-labels" type="checkbox" ${labels?'checked':''}> Planetennamen in der Skizze anzeigen</label><p class="small muted">Abspielen: rund ein Erdenjahr pro Sekunde; die planetenspezifischen Umlaufzeiten bleiben im Verhältnis erhalten. Modellstart frei gewählt, Bahnen kreisförmig. Grössen und Bahnabstände sind in dieser Übersicht nicht massstabsgetreu.</p>`:`<label for="ss-zoom">Darstellung vergrössern: <output id="ss-zoom-value" for="ss-zoom"></output></label><input id="ss-zoom" type="range" min="1" max="6" step="0.5" value="${zoom}">${mode==='sizes'?`<label class="earth-switch"><input id="ss-sun" type="checkbox" ${withSun?'checked':''}> Sonne im selben Grössenmassstab dazunehmen</label>`:''}<p class="small">Bei Vergrösserung: Bild nach rechts oder links schieben. Der Massstab gilt weiter für alle gezeigten ${mode==='sizes'?'Durchmesser':'Sonnenentfernungen'}.</p><p id="ss-scale-note" class="box box--merke"></p>`}</div>
      <div id="ss-diagram" class="ss-diagram" tabindex="0" aria-label="Sonnensystem-Schaubild, bei Vergrösserung seitlich verschiebbar"></div>
      <article id="ss-info" class="ss-info" aria-live="polite"></article>
      <details><summary>Warum drei Ansichten?</summary><p>Würden wir Planeten und Entfernungen zugleich auf einen Bildschirm massstabgetreu verkleinern, wären die Planeten winzige Punkte. Deshalb zeigt die Übersicht die Reihenfolge mit vergrösserten Symbolen. Die beiden anderen Ansichten haben getrennt einen einheitlichen linearen Massstab für <strong>Durchmesser</strong> oder <strong>Entfernungen</strong>.</p><p>Jupiter hat rund 11.2-mal den Erddurchmesser. Das ist eine Länge, nicht das Volumen oder die Masse. Jupiter und Saturn sind Gasriesen; Uranus und Neptun Eisriesen. Pluto gehört zu den Zwergplaneten.</p></details>
      <details><summary>Drei Entdeckeraufträge</summary><ol><li>Zeige die vier Gesteinsplaneten. Wo liegt der Asteroidengürtel?</li><li>Vergleiche Erde, Jupiter und Sonne im Grössenmodus. Welche Kugeln sind viel kleiner als erwartet?</li><li>Stelle ein Erdenjahr ein. Welche Planeten haben schon mehrere Umläufe hinter sich, welche nur einen kleinen Teil?</li></ol></details>
      <p><a class="btn" href="#/t/${esc(topicId)}/aktiv/planeten">Reihenfolge jetzt selbst ordnen</a></p><p class="small muted">Gerundete NASA-Werte: Äquatordurchmesser der Planeten, Durchmesser der nahezu kugelförmigen Sonne aus dem mittleren Radius. Farben und Oberflächendetails sind schematisch. <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/" target="_blank" rel="noopener">NASA-Planetendaten</a> · <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html" target="_blank" rel="noopener">Sonnendaten</a></p></section>`);
    ['orbits','sizes','distances'].forEach(id=>$('#ss-mode-'+id).addEventListener('click',()=>{mode=id;zoom=1;draw();}));
    $$('[data-ss-planet]').forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.ssPlanet;update();}));
    if(mode==='orbits'){
      $('#ss-time').addEventListener('input',e=>{days=+e.target.value;update();});
      $('#ss-labels').addEventListener('change',e=>{labels=e.target.checked;update();});
      $$('[data-ss-days]').forEach(b=>b.addEventListener('click',()=>{days=+b.dataset.ssDays;update();}));
      $('#ss-play').addEventListener('click',()=>{if(playing){stop();$('#ss-play').textContent='Umlauf abspielen';}else{playing=true;$('#ss-play').textContent='Anhalten';frame=requestAnimationFrame(tick);}});
    }else{$('#ss-zoom').addEventListener('input',e=>{zoom=+e.target.value;update();});if(mode==='sizes')$('#ss-sun').addEventListener('change',e=>{withSun=e.target.checked;update();});}
    update();
  };draw();
}
