/* Solar geometry in the school's rounded 23.5° model.
   Side view looks along the solstice plane; the Sun is always to the left.
   No atmosphere, refraction, solar disk or terrain. All angles are degrees. */
export const POLAR_BANDS=[
  {latitude:66.5,name:'Nördlicher Polarkreis',color:'#2774af'},
  {latitude:23.5,name:'Nördlicher Wendekreis',color:'#ac572d'},
  {latitude:0,name:'Äquator',color:'#263f54'},
  {latitude:-23.5,name:'Südlicher Wendekreis',color:'#ac572d'},
  {latitude:-66.5,name:'Südlicher Polarkreis',color:'#2774af'},
];
const pr=d=>d*Math.PI/180,pc=v=>Math.max(-1,Math.min(1,v));
const pn=v=>String(Math.round(v*10)/10).replace('.',','),pl=v=>`${pn(Math.abs(v))}°${v===0?'':v>0?' N':' S'}`;
export function polarState(latitude=70,season='december',hour=12){
  const declination=season==='june'?23.5:-23.5;
  const noon=90-Math.abs(latitude-declination),midnight=Math.abs(latitude+declination)-90;
  const q=-Math.tan(pr(latitude))*Math.tan(pr(declination));
  const daylight=q<=-1+1e-10?24:q>=1-1e-10?0:24*Math.acos(q)/Math.PI;
  const altitude=Math.asin(pc(Math.sin(pr(latitude))*Math.sin(pr(declination))+Math.cos(pr(latitude))*Math.cos(pr(declination))*Math.cos(pr(15*(hour-12)))))*180/Math.PI;
  return {latitude,declination,noon,midnight,daylight,altitude,kind:daylight===24?'day':daylight===0?'night':'normal',zenith:Math.abs(latitude-declination)<1e-8&&Math.abs(hour-12)<1e-8};
}
export function polarPoint(latitude,season='december',hour=12,r=180){
  const tilt=pr(season==='june'?-23.5:23.5),u=[Math.sin(tilt),-Math.cos(tilt)],v=[Math.cos(tilt),Math.sin(tilt)],phi=pr(latitude),h=pr(15*(hour-12));
  return {x:r*(Math.sin(phi)*u[0]-Math.cos(phi)*Math.cos(h)*v[0]),y:r*(Math.sin(phi)*u[1]-Math.cos(phi)*Math.cos(h)*v[1])};
}
const pt=(x,y,t,extra='')=>`<text x="${x}" y="${y}" ${extra}>${t}</text>`;
const poly=(x1,y1,x2,y2,color='#8395a4',extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" ${extra}/>`;
const frame=(title,body,height)=>`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="${height}" viewBox="0 0 1000 ${height}" role="img" aria-label="${title}"><title>${title}</title><defs><marker id="polar-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10Z" fill="#c88a19"/></marker></defs><rect width="1000" height="${height}" rx="18" fill="#f5f8fc"/><g font-family="DejaVu Sans,system-ui,sans-serif" font-size="22" fill="#17344c">${body}</g></svg>`;
export function polarGlobeSvg(season='december',latitude=70,hour=12,labels=true){
  const s=polarState(latitude,season,hour),cx=420,cy=290,r=180,tilt=pr(season==='june'?-23.5:23.5),u=[Math.sin(tilt),-Math.cos(tilt)];
  const title=season==='june'?'Juni-Sonnenwende · Norden zur Sonne geneigt':'Dezember-Sonnenwende · Süden zur Sonne geneigt';
  let b=pt(30,38,title,'font-size="26" font-weight="bold"')+
    '<defs><clipPath id="polar-earth"><circle cx="420" cy="290" r="180"/></clipPath><linearGradient id="polar-ocean"><stop stop-color="#b8d9e8"/><stop offset="1" stop-color="#cbe6ef"/></linearGradient></defs>'+
    '<circle cx="80" cy="290" r="35" fill="#f5c54e" stroke="#c88a19" stroke-width="2"/>'+pt(80,349,'Sonne','text-anchor="middle"')+
    [240,290,340].map(y=>poly(125,y,245,y,'#c88a19','stroke-width="4" marker-end="url(#polar-arrow)"')).join('')+
    '<g clip-path="url(#polar-earth)"><circle cx="420" cy="290" r="180" fill="#b8d9e8"/><rect x="420" y="100" width="200" height="380" fill="#34445c" opacity=".85"/>';
  for(const lat of [66.5,-66.5]){
    const a=polarPoint(lat,season,12,r),z=polarPoint(lat,season,0,r),day=lat*s.declination>0;
    b+=`<path d="M${cx+a.x} ${cy+a.y}L${cx+z.x} ${cy+z.y}A${r} ${r} 0 0 ${lat>0?0:1} ${cx+a.x} ${cy+a.y}Z" fill="${day?'#ffe69a':'#5274a5'}" opacity=".85"/>`;
  }
  b+='</g><circle cx="420" cy="290" r="180" fill="none" stroke="#25465c" stroke-width="2"/>';
  POLAR_BANDS.forEach((v,i)=>{
    const a=polarPoint(v.latitude,season,12,r),z=polarPoint(v.latitude,season,0,r),yy=135+i*80;
    b+=poly(cx+a.x,cy+a.y,cx+z.x,cy+z.y,v.color,`stroke-width="${v.latitude===0?3:2}" ${v.latitude!==0?'stroke-dasharray="8 5"':''}`);
    if(labels)b+=`<path d="M${cx+z.x} ${cy+z.y}L650 ${yy}H680" fill="none" stroke="${v.color}" stroke-width="1.5"/>`+pt(695,yy-5,pl(v.latitude),`font-size="27" font-weight="bold" fill="${v.color}"`)+pt(695,yy+22,v.name,'font-size="18"');
  });
  const n=[cx+215*u[0],cy+215*u[1]],south=[cx-210*u[0],cy-210*u[1]];
  b+=poly(south[0],south[1],n[0],n[1],'#233d53','stroke-width="3"')+pt(n[0]+(season==='june'?-16:8),n[1]-12,'N','font-size="25" font-weight="bold"')+pt(south[0]-10,south[1]+30,'S','font-size="25" font-weight="bold"');
  // The vertical is the normal to the orbit plane, not the geographic axis.
  b+=poly(cx,cy,cx,cy-228,'#657b8e','stroke-dasharray="5 5"')+
    `<path d="M420 215 A75 75 0 0 ${season==='june'?0:1} ${cx+75*u[0]} ${cy+75*u[1]}" fill="none" stroke="#17344c" stroke-width="2"/>`;
  if(labels)b+=pt(35,85,'Achsneigung: 23,5°','font-size="18"')+pt(600,85,'Senkrechte zur Bahnebene','font-size="16"')+poly(600,93,423,105,'#657b8e')+
    pt(45,396,'Zenitpunkt:','font-size="20"')+pt(45,426,pl(s.declination),'font-size="28" font-weight="bold"')+pt(45,455,'Sonne 90° hoch','font-size="19"')+
    '<path d="M220 385L240 290M240 274H224V290" fill="none" stroke="#ac572d" stroke-width="2"/>';
  const a=polarPoint(latitude,season,12,r),z=polarPoint(latitude,season,0,r),p=polarPoint(latitude,season,hour,r);
  b+=poly(cx+a.x,cy+a.y,cx+z.x,cy+z.y,'#db652b','stroke-width="4"')+`<circle cx="${cx+p.x}" cy="${cy+p.y}" r="8" fill="#db652b" stroke="white" stroke-width="3"/>`;
  const northDay=season==='june';
  if(labels)b+=`<rect x="35" y="525" width="440" height="55" rx="9" fill="${northDay?'#fff0bd':'#dbe5f3'}"/><rect x="495" y="525" width="470" height="55" rx="9" fill="${northDay?'#dbe5f3':'#fff0bd'}"/>`+
    pt(55,560,`Nordpolargebiet: ${northDay?'Polartag':'Polarnacht'}`,'font-size="23" font-weight="bold"')+pt(515,560,`Südpolargebiet: ${northDay?'Polarnacht':'Polartag'}`,'font-size="23" font-weight="bold"');
  b+=pt(35,615,`Orange: Ort bei ${pl(latitude)} · ${pn(hour)} h wahre Ortszeit`,'font-size="21"')+pt(35,648,'Breitenkreise von der Seite · links beleuchtet, rechts Nacht · Grössen vereinfacht','font-size="18"');
  return frame(title,b,670);
}
export function polarDaySvg(season='december',latitude=70,hour=12,labels=true){
  const s=polarState(latitude,season,hour),x=h=>70+h*35,y=a=>200-a*1.55;
  let b=pt(35,37,`Sonnenhöhe während einer Erddrehung · ${pl(latitude)}`,'font-size="26" font-weight="bold"')+
    '<rect x="70" y="60" width="840" height="140" fill="#fff2c8"/><rect x="70" y="200" width="840" height="140" fill="#dfe6f1"/>';
  for(const a of [-90,-45,0,45,90])b+=poly(70,y(a),910,y(a),a===0?'#ad4a37':'#b8c8d4',`stroke-width="${a===0?2:1}"`)+pt(59,y(a)+6,`${a}°`,'text-anchor="end" font-size="18"');
  for(const h of [0,6,12,18,24])b+=poly(x(h),60,x(h),340,'#cbd7e0')+pt(x(h),372,`${h} h`,'text-anchor="middle" font-size="19"');
  const points=Array.from({length:97},(_,i)=>`${x(i/4)},${y(polarState(latitude,season,i/4).altitude)}`).join(' ');
  b+=`<polyline points="${points}" fill="none" stroke="#2467aa" stroke-width="3"/><circle cx="${x(hour)}" cy="${y(s.altitude)}" r="8" fill="#db652b" stroke="white" stroke-width="2"/>`+
    pt(925,204,'Horizont','font-size="16"')+pt(490,402,'12 h = örtlicher Sonnenmittag · 0 / 24 h = örtliche Mitternacht','text-anchor="middle" font-size="18"');
  if(labels)b+=pt(92,Math.max(85,Math.min(325,y(s.midnight)+(s.midnight<0?24:-12))),`Mitternacht: ${pn(s.midnight)}°`,'font-size="18"')+pt(500,Math.max(85,Math.min(325,y(s.noon)+(s.noon<0?24:-12))),`Mittag: ${pn(s.noon)}°`,'font-size="18"')+pt(35,444,`${pn(hour)} h: ${pn(s.altitude)}° · ${s.kind==='day'?'24 h ohne Sonnenuntergang':s.kind==='night'?'24 h ohne Sonnenaufgang':pn(s.daylight)+' h Tageslänge'}`,'font-size="23" font-weight="bold"');
  return frame('Sonnenhöhe in Grad im Lauf von 24 Stunden mit Horizontlinie',b,470);
}
const POLAR_PLACES=[[90,'Nordpol'],[70,'Nördliches Polargebiet'],[66.5,'Nördlicher Polarkreis'],[47,'Schweiz'],[23.5,'Nördlicher Wendekreis'],[0,'Äquator'],[-23.5,'Südlicher Wendekreis'],[-66.5,'Südlicher Polarkreis'],[-70,'Südliches Polargebiet'],[-90,'Südpol']];
function polarPlaceOptions(latitude){
  const places=POLAR_PLACES.some(([v])=>v===latitude)?POLAR_PLACES:[...POLAR_PLACES,[latitude,'Eigene Breite']];
  return places.map(([v,n])=>`<option value="${v}" ${latitude===v?'selected':''}>${n} · ${pl(v)}</option>`).join('');
}
export function renderPolarSun(root,{shell,esc,topicId}){
  let season='december',latitude=70,hour=12,labels=true;
  const $=s=>root.querySelector(s);
  const draw=()=>{
    shell('Wendekreise, Polarkreise und Sonnenstand',`<section class="card earth-controls"><p>Wechsle zwischen Juni und Dezember. Beobachte, welcher Pol zur Sonne geneigt ist. Wähle dann eine Breite und drehe den Ort durch 24 Stunden.</p><div class="earth-presets"><button class="btn ${season==='june'?'':'btn--ghost'}" id="polar-june" aria-pressed="${season==='june'}">Juni · ca. 21.6.</button><button class="btn ${season==='december'?'':'btn--ghost'}" id="polar-december" aria-pressed="${season==='december'}">Dezember · ca. 21./22.12.</button></div><label for="polar-place">Breite auswählen</label><select id="polar-place">${polarPlaceOptions(latitude)}</select><label for="polar-latitude">Breitengrad verändern: <output id="polar-latitude-value">${pl(latitude)}</output></label><input id="polar-latitude" type="range" min="-90" max="90" step="0.5" value="${latitude}"><label for="polar-hour">Erddrehung: <output id="polar-hour-value">${pn(hour)} h wahre Ortszeit</output></label><input id="polar-hour" type="range" min="0" max="24" step="0.5" value="${hour}"><label class="earth-switch"><input id="polar-labels" type="checkbox" ${labels?'checked':''}> Beschriftungen und Ergebnisse zeigen</label><p class="small muted">Die Gradangaben N/S sind geografische Breiten. Sonnenhöhe misst du über dem örtlichen Horizont. Das sind zwei verschiedene Winkel.</p></section><section class="card earth-model"><h3>Die Sonne beleuchtet immer eine Erdhälfte</h3><p class="earth-swipe small muted">Auf dem Handy: Das beschriftete Bild lässt sich seitlich verschieben.</p><div id="polar-globe" class="earth-scene"></div></section><section class="card earth-controls"><div id="polar-results" role="status"></div><p><strong>Merksatz:</strong> Wendekreise: 23,5° N/S. Polarkreise: 90° − 23,5° = 66,5° N/S.</p><p><strong>Polartag:</strong> Die Sonne geht mindestens 24 Stunden nicht unter. <strong>Polarnacht:</strong> Sie steigt mindestens 24 Stunden nicht über den Horizont; Dämmerung ist möglich.</p></section><section class="card earth-model"><h3>Bleibt die Sonne über oder unter dem Horizont?</h3><div id="polar-day" class="earth-scene"></div></section><section class="card earth-controls"><h3>Wendekreis ist nicht Polarkreis</h3><p>Zwischen 23,5° S und 23,5° N kann die Sonne im Zenit stehen: 90° über dem Horizont. Polartag und Polarnacht gibt es in den Polargebieten zwischen etwa 66,5° und 90° N/S. In der Schweiz gibt es beides nicht.</p><p>Im März und September liegt der Zenitpunkt am Äquator. Die Jahreszeitenansicht zeigt dir alle vier Merktermine.</p><p><a href="#/t/${topicId}/aktiv/jahreszeiten">Zum Erdumlauf und zu den vier Jahreszeiten →</a></p><details><summary>Die Passatpfeile auf der Vorlage</summary><p>In der tropischen Aufstiegszone steigt erwärmte Luft auf. In der Höhe strömt sie in Richtung der Subtropen; um etwa 30° N/S sinkt Luft ab. Am Boden fliesst sie als Passat zurück zur tropischen Tiefdruckzone. Die Erdrotation lenkt diese Winde ab: Nordostpassat im Norden, Südostpassat im Süden.</p><p>Die tropische Aufstiegszone verschiebt sich im Jahreslauf. Ihre Lage folgt nicht überall genau dem Zenitpunkt: Land, Meer und weitere Einflüsse wirken mit. Die Pfeile zeigen Luftbewegung; die gelben Pfeile in unserem Hauptbild zeigen Sonnenlicht.</p></details><p class="small">Schulmodell mit gerundeten 23,5°; keine Lichtbrechung, kein sichtbarer Sonnenrand, kein Gelände. Am Polarkreis berührt die Sonnenmitte im Grenzfall den Horizont. Die tatsächlichen Auf- und Untergangszeiten weichen ab. Die Achse bleibt im Raum nahezu gleich ausgerichtet; die zwei Bilder sind jeweils von der Sonnenseite aus betrachtet.</p></section>`);
    const update=()=>{
      const v=polarState(latitude,season,hour);$('#polar-globe').innerHTML=polarGlobeSvg(season,latitude,hour,labels);$('#polar-day').innerHTML=polarDaySvg(season,latitude,hour,labels);
      $('#polar-latitude-value').textContent=pl(latitude);$('#polar-hour-value').textContent=pn(hour)+' h wahre Ortszeit';
      $('#polar-results').innerHTML=labels?`<div class="earth-readings"><span>Zenitpunkt <strong>${pl(v.declination)}</strong></span><span>Sonnenhöhe jetzt <strong>${pn(v.altitude)}°</strong></span><span>Tageslänge <strong>${pn(v.daylight)} h</strong></span></div><p><strong>${v.kind==='day'?'Polartag':v.kind==='night'?'Polarnacht':'Tag und Nacht wechseln'}</strong> · Ort: ${pl(latitude)}</p><p>Mittags: ${pn(v.noon)}° · Mitternachts: ${pn(v.midnight)}°. Negative Sonnenhöhe bedeutet: unter dem Horizont.</p>`:'<p>Erkläre das Bild: Wo steht die Sonne im Zenit? Welche Polargebiete bleiben beim Drehen im Licht oder im Dunkeln? Lies die Sonnenhöhe aus der Kurve ab.</p>';
    };
    $('#polar-june').addEventListener('click',()=>{season='june';draw()});$('#polar-december').addEventListener('click',()=>{season='december';draw()});
    $('#polar-place').addEventListener('change',e=>{latitude=Number(e.target.value);$('#polar-latitude').value=latitude;update()});
    $('#polar-latitude').addEventListener('input',e=>{latitude=Number(e.target.value);$('#polar-place').innerHTML=polarPlaceOptions(latitude);$('#polar-place').value=String(latitude);update()});
    $('#polar-hour').addEventListener('input',e=>{hour=Number(e.target.value);update()});$('#polar-labels').addEventListener('change',e=>{labels=e.target.checked;update()});update();
  };draw();
}
