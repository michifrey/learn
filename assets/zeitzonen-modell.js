/* Educational time models: civil UTC offsets and solar longitude calculations stay separate. */
export const TIME_PLACES = [
  {id:'zurich',name:'Zürich',zone:'Europe/Zurich',lon:8.55,lat:47.38},
  {id:'london',name:'London',zone:'Europe/London',lon:-.13,lat:51.51},
  {id:'newyork',name:'New York',zone:'America/New_York',lon:-74.01,lat:40.71},
  {id:'delhi',name:'Delhi',zone:'Asia/Kolkata',lon:77.21,lat:28.61},
  {id:'kathmandu',name:'Kathmandu',zone:'Asia/Kathmandu',lon:85.32,lat:27.72},
  {id:'tokyo',name:'Tokio',zone:'Asia/Tokyo',lon:139.69,lat:35.68},
  {id:'honolulu',name:'Honolulu',zone:'Pacific/Honolulu',lon:-157.86,lat:21.31},
  {id:'kiritimati',name:'Kiritimati',zone:'Pacific/Kiritimati',lon:-157.4,lat:1.87},
];
const TZ_DAY=86400000;
const tzPad=n=>String(n).padStart(2,'0');
const tzWrap=(x,n)=>((x%n)+n)%n;
const tzClock=seconds=>{const s=tzWrap(Math.round(seconds),86400);return `${tzPad(Math.floor(s/3600))}:${tzPad(Math.floor(s%3600/60))}:${tzPad(s%60)}`;};
const tzFormatters=new Map();
export function timeOffsetLabel(minutes) {
  if(minutes===0)return 'UTC±0';
  return `UTC${minutes<0?'−':'+'}${Math.floor(Math.abs(minutes)/60)}${Math.abs(minutes)%60?':'+tzPad(Math.abs(minutes)%60):''}`;
}
export function civilTimeState(minutes=720,season='january') {
  if(!Number.isInteger(minutes)||minutes<0||minutes>1439||!['january','july'].includes(season))throw new RangeError('Invalid UTC time or model date');
  const stamp=Date.UTC(2026,season==='july'?6:0,15,0,minutes);
  const utcDate=new Date(stamp).toISOString().slice(0,10);
  return {utcDate,utcTime:tzClock(minutes*60).slice(0,5),stamp,places:TIME_PLACES.map(place=>{
    if(!tzFormatters.has(place.zone))tzFormatters.set(place.zone,new Intl.DateTimeFormat('en-GB',{timeZone:place.zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}));
    const p=Object.fromEntries(tzFormatters.get(place.zone).formatToParts(stamp).map(x=>[x.type,x.value]));
    const localStamp=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute);
    return {...place,time:`${p.hour}:${p.minute}`,date:`${p.year}-${p.month}-${p.day}`,day:Math.round((Date.UTC(+p.year,+p.month-1,+p.day)-Date.UTC(2026,season==='july'?6:0,15))/TZ_DAY),offset:(localStamp-stamp)/60000};
  })};
}
export function solarTimeState(minutes=720,longitude=15) {
  if(!Number.isInteger(minutes)||minutes<0||minutes>1439||!Number.isFinite(longitude)||Math.abs(longitude)>180)throw new RangeError('Invalid reference time or longitude');
  const seconds=Math.round(minutes*60+longitude*240);
  return {time:tzClock(seconds),day:Math.floor(seconds/86400),difference:Math.round(longitude*240),longitude};
}
const tzLongitude=n=>n===0?'0°':`${Math.abs(n).toLocaleString('de-CH',{maximumFractionDigits:2})}° ${n<0?'W':'E'}`;
const tzDate=s=>s.split('-').reverse().join('.');
const tzDay=d=>d===0?'gleicher Tag':d<0?'Vortag':'Folgetag';
const tzSvgText=(x,y,s,extra='')=>`<text x="${x}" y="${y}" ${extra}>${s}</text>`;
function timeWorldMap(state,selected) {
  const x=lon=>50+(lon+180)*2.5,y=lat=>85+(90-lat)*1.4;
  // Deliberately coarse continent outlines: these are orientation, never zone boundaries.
  const land=[
    [[-168,70],[-125,73],[-103,57],[-63,50],[-52,25],[-80,8],[-105,24],[-117,48],[-150,59]],
    [[-81,11],[-48,3],[-35,-10],[-48,-33],[-69,-55],[-76,-20]],
    [[-73,80],[-20,80],[-42,59],[-60,60]],
    [[-10,71],[30,71],[49,55],[100,75],[175,62],[163,48],[135,32],[105,6],[76,8],[54,28],[40,36],[9,36],[-10,51]],
    [[-17,36],[14,37],[43,12],[50,-12],[32,-35],[16,-34],[-6,2]],
    [[113,-12],[137,-10],[154,-28],[146,-39],[118,-34]],
    [[-180,-68],[-95,-73],[0,-70],[95,-72],[180,-68],[180,-84],[-180,-84]],
  ];
  const selectedPlace=state.places.find(p=>p.id===selected);
  return `<svg class="tz-world" viewBox="0 0 1000 410" role="img" aria-label="Weltkarte mit Nullmeridian, Längengraden und dem gewählten Ort. Keine politischen Zeitzonengrenzen.">
    <rect x="50" y="85" width="900" height="252" rx="8" fill="#e7f1f4"/>
    ${land.map(points=>`<polygon points="${points.map(p=>`${x(p[0])},${y(p[1])}`).join(' ')}" fill="#b7cbc1" stroke="#7d9f94" stroke-width="1"/>`).join('')}
    ${[-60,-30,0,30,60].map(lat=>`<line x1="50" y1="${y(lat)}" x2="950" y2="${y(lat)}" stroke="#79949d" opacity=".3"/>`).join('')}
    ${Array.from({length:25},(_,i)=>i*15-180).map(lon=>`<line x1="${x(lon)}" y1="85" x2="${x(lon)}" y2="337" stroke="${lon===0?'#b15b22':'#78919b'}" stroke-width="${lon===0?4:1}" opacity="${lon===0?1:.4}"/>${lon%60===0?tzSvgText(x(lon),365,lon===0?'0°':`${Math.abs(lon)}°${lon<0?'W':'E'}`,'text-anchor="middle"'):''}`).join('')}
    ${tzSvgText(500,37,'0° · Nullmeridian','text-anchor="middle" class="tz-label-primary"')}
    ${tzSvgText(50,37,`${selectedPlace.name} · ${selectedPlace.time}`,'class="tz-label-primary"')}
    ${tzSvgText(500,61,'Greenwich · UTC als Zeitreferenz','text-anchor="middle"')}
    <line x1="500" y1="66" x2="500" y2="85" stroke="#b15b22" stroke-width="3"/>
    ${state.places.map(p=>`<circle cx="${x(p.lon)}" cy="${y(p.lat)}" r="${p.id===selected?7:4}" fill="${p.id===selected?'#155fba':'#304c64'}" stroke="white" stroke-width="2"/>`).join('')}
    <line x1="${x(selectedPlace.lon)}" y1="85" x2="${x(selectedPlace.lon)}" y2="337" stroke="#155fba" stroke-width="2" stroke-dasharray="6 4"/>
    ${tzSvgText(50,390,'Westen ←','text-anchor="start"')}${tzSvgText(950,390,'→ Osten','text-anchor="end"')}
    ${tzSvgText(50,64,'−180°','text-anchor="start"')}${tzSvgText(950,64,'+180°','text-anchor="end"')}
  </svg>`;
}
function solarGlobe(minutes,longitude) {
  const angle=lon=>(180-(minutes-720)/4-lon)*Math.PI/180;
  const point=(lon,r)=>[420+r*Math.cos(angle(lon)),210+r*Math.sin(angle(lon))];
  const ray=(lon,color,dashed=false)=>{const p=point(lon,132);return `<line x1="420" y1="210" x2="${p[0]}" y2="${p[1]}" stroke="${color}" stroke-width="4" ${dashed?'stroke-dasharray="7 4"':''}/><circle cx="${p[0]}" cy="${p[1]}" r="6" fill="${color}"/>`;};
  return `<svg class="tz-solar" viewBox="0 0 840 430" role="img" aria-label="Blick auf den Nordpol: Tag links, Nacht rechts; orange der Nullmeridian, blau der gewählte Längengrad. Erde dreht von West nach Ost.">
    <defs><clipPath id="tz-globe-clip"><circle cx="420" cy="210" r="132"/></clipPath><marker id="tz-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 8 4 0 8Z" fill="#b15b22"/></marker></defs>
    <circle cx="64" cy="210" r="35" fill="#f7cb5a"/>${tzSvgText(64,265,'Sonne','text-anchor="middle"')}
    ${[150,210,270].map(yy=>`<line x1="110" y1="${yy}" x2="270" y2="${yy}" stroke="#c99b35" stroke-width="3" marker-end="url(#tz-arrow)"/>`).join('')}
    <circle cx="420" cy="210" r="132" fill="#15334d"/><rect x="288" y="78" width="132" height="264" fill="#b9dbe7" clip-path="url(#tz-globe-clip)"/>
    ${[44,88,132].map(r=>`<circle cx="420" cy="210" r="${r}" fill="none" stroke="#7798a9" stroke-width="1"/>`).join('')}
    ${[-180,-135,-90,-45,45,90,135,180].map(lon=>{const p=point(lon,132);return `<line x1="420" y1="210" x2="${p[0]}" y2="${p[1]}" stroke="#7798a9" stroke-width="1"/>`;}).join('')}
    ${ray(180,'#778690',true)}${ray(0,'#b15b22')}${ray(longitude,'#1878cf')}
    <circle cx="420" cy="210" r="5" fill="white"/>
    ${tzSvgText(420,44,'Blick auf den Nordpol','text-anchor="middle" class="tz-label-primary"')}
    ${tzSvgText(343,102,'Tag','text-anchor="middle"')}${tzSvgText(495,102,'Nacht','text-anchor="middle" fill="white"')}
    <path d="M420 369 A159 159 0 0 0 579 210" fill="none" stroke="#b15b22" stroke-width="3" marker-end="url(#tz-arrow)"/>
    ${tzSvgText(620,173,'12:00','class="tz-label-primary"')}${tzSvgText(620,198,'Mittag: zur Sonne (links)')}
    ${tzSvgText(620,240,'00:00','class="tz-label-primary"')}${tzSvgText(620,265,'Mitternacht: rechts')}
    ${tzSvgText(620,315,'0° · Nullmeridian','fill="#b15b22"')}
    ${tzSvgText(620,345,`${tzLongitude(longitude)} · ausgewählt`,'fill="#1878cf"')}
    ${tzSvgText(420,406,'West → Ost · 360° entsprechen 24 Stunden','text-anchor="middle"')}
  </svg>`;
}
export function renderTimeModel(root,{shell,esc,topicId}) {
  const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
  let mode='zone',minutes=720,season='january',longitude=15,selected='zurich';
  const stateLabel=()=>mode==='zone'?'UTC-Weltzeit':'Vorgegebene wahre Ortszeit am Nullmeridian';
  const clockCard=(name,time,detail,day)=>`<div class="tz-clock"><span>${name}</span><strong>${time}</strong><small>${detail}</small><span class="tz-date ${day!==0?'tz-date--shift':''}">${tzDay(day)}</span></div>`;
  const update=()=>{
    $('#tz-time').value=minutes;$('#tz-time').setAttribute('aria-valuetext',`${tzClock(minutes*60).slice(0,5)} ${stateLabel()}`);
    $('#tz-reference').textContent=`${stateLabel()}: ${tzClock(minutes*60).slice(0,5)}`;
    if(mode==='zone'){
      const s=civilTimeState(minutes,season),p=s.places.find(p=>p.id===selected);
      $('#tz-map').innerHTML=timeWorldMap(s,selected);
      $('#tz-cards').innerHTML=s.places.map(p=>`<button class="tz-city ${selected===p.id?'is-selected':''}" data-tz-place="${p.id}" aria-pressed="${selected===p.id}"><span>${p.name} <small>${timeOffsetLabel(p.offset)}</small></span><strong>${p.time}</strong><span class="tz-date ${p.day?'tz-date--shift':''}">${tzDate(p.date)} · ${tzDay(p.day)}</span></button>`).join('');
      $$('[data-tz-place]').forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.tzPlace;$('#tz-place').value=selected;update();}));
      $('#tz-current').innerHTML=`${clockCard('UTC',s.utcTime,tzDate(s.utcDate),0)}${clockCard(p.name,p.time,`${tzDate(p.date)} · ${tzLongitude(p.lon)}`,p.day)}`;
      $('#tz-rule').textContent=`${p.name}: UTC ${p.offset<0?'−':'+'} ${Math.floor(Math.abs(p.offset)/60)} h ${Math.abs(p.offset)%60?Math.abs(p.offset)%60+' min':''} = ${p.time}. ${tzDay(p.day)}: ${tzDate(p.date)}.`;
      const west=s.places.find(p=>p.id==='honolulu'),east=s.places.find(p=>p.id==='kiritimati');
      $('#tz-date-example').textContent=`Honolulu ${west.time} am ${tzDate(west.date)} ↔ Kiritimati ${east.time} am ${tzDate(east.date)}. Gleiche Uhrzeit, ein Kalendertag Unterschied: Hier liegen die Orte auf verschiedenen Seiten der politischen Datumsgrenze.`;
    }else{
      const s=solarTimeState(minutes,longitude),delta=Math.abs(s.difference);
      $('#tz-longitude').value=longitude;$('#tz-longitude').setAttribute('aria-valuetext',tzLongitude(longitude));$('#tz-longitude-value').textContent=tzLongitude(longitude);
      $('#tz-map').innerHTML=solarGlobe(minutes,longitude);
      $('#tz-current').innerHTML=clockCard('Nullmeridian · 0°',tzClock(minutes*60),'vorgegebene wahre Ortszeit',0)+clockCard(tzLongitude(longitude),s.time,'gleichzeitig an diesem Meridian',s.day);
      $('#tz-rule').textContent=longitude===0?'Du bist am Nullmeridian: kein Längenunterschied, kein Zeitunterschied.':`${tzLongitude(longitude)}: ${Math.abs(longitude)}° × 4 min = ${Math.floor(delta/60)} min ${delta%60?delta%60+' s ':''}${longitude>0?'dazuzählen (Osten voraus)':'abziehen (Westen zurück)'}. Ergebnis: ${s.time} · ${tzDay(s.day)}.`;
      $('#tz-cards').innerHTML=[-180,-90,-15,0,15,90,180].map(lon=>{const p=solarTimeState(minutes,lon);return clockCard(tzLongitude(lon),p.time,'wahre Ortszeit im Modell',p.day);}).join('');
      $('#tz-date-example').textContent='−180° und +180° bezeichnen denselben Meridian. Die Uhrzeiten sind gleich, die Kalendertage unterscheiden sich um einen Tag. Die wirkliche Datumsgrenze macht politische Ausbuchtungen. Mittags- und Mitternachtsmeridian bewegen sich; die Datumsgrenze bleibt geografisch festgelegt.';
    }
  };
  const draw=()=>{
    shell('UTC, Zeitzonen und Ortszeit',`<section class="card tz-model"><p class="eyebrow">Lernziel 4 · 8. Klasse Bez</p><p>Bewege den Zeitregler. Beobachte, wie sich alle Uhren <strong>gleichzeitig</strong> verändern.</p>
      <div class="earth-presets" role="group" aria-label="Zeitmodell wählen"><button class="btn ${mode==='zone'?'':'btn--ghost'}" id="tz-mode-zone" aria-pressed="${mode==='zone'}">UTC & Zeitzonen</button><button class="btn ${mode==='solar'?'':'btn--ghost'}" id="tz-mode-solar" aria-pressed="${mode==='solar'}">Ortszeit & Längengrad</button></div>
      <div class="tz-dashboard"><div class="tz-sliders earth-controls"><label for="tz-time">${stateLabel()}</label><output id="tz-reference" for="tz-time" class="tz-reference"></output><input id="tz-time" type="range" min="0" max="1439" step="1" value="${minutes}"><div class="tz-ticks" aria-hidden="true"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:59</span></div>
      <div class="earth-presets">${[[0,'00:00'],[360,'06:00'],[720,'12:00'],[1080,'18:00'],[1410,'23:30']].map(([m,n])=>`<button class="btn btn--ghost" data-tz-minute="${m}">${n}</button>`).join('')}</div>
      ${mode==='zone'?`<label for="tz-season">Modelltag in UTC</label><select id="tz-season"><option value="january" ${season==='january'?'selected':''}>15. Januar 2026 · Schweiz: MEZ</option><option value="july" ${season==='july'?'selected':''}>15. Juli 2026 · Schweiz: MESZ</option></select><label for="tz-place">Ort auf der Karte markieren</label><select id="tz-place">${TIME_PLACES.map(p=>`<option value="${p.id}" ${selected===p.id?'selected':''}>${p.name}</option>`).join('')}</select>`:`<label for="tz-longitude">Gewählter Längengrad: <output id="tz-longitude-value" for="tz-longitude"></output></label><input id="tz-longitude" type="range" min="-180" max="180" step="0.25" value="${longitude}"><div class="tz-ticks"><span>180° W</span><span>0°</span><span>180° E</span></div><div class="earth-presets">${[[-180,'180° W'],[-30,'30° W'],[0,'Nullmeridian'],[15,'15° E'],[180,'180° E']].map(([lon,n])=>`<button class="btn btn--ghost" data-tz-longitude="${lon}">${n}</button>`).join('')}</div>`}
      <button class="btn btn--ghost" id="tz-reset">Modell zurücksetzen (12:00)</button></div><div id="tz-current" class="tz-current"></div></div>
      <p id="tz-rule" class="box box--merke" role="status" aria-live="polite"></p>
      <p class="small muted">Auf dem Handy: Schaubild bei Bedarf seitlich verschieben.</p><div id="tz-map" class="tz-diagram"></div><p class="small muted">${mode==='zone'?'Kontinente und Lagepunkte sind schematisch. Die grauen Linien zeigen Längengrade im Abstand von 15°, keine gesetzlichen Zeitzonengrenzen. Der orange Nullmeridian ist 0°; die gewählte Ortslänge ist blau.':'Vereinfachter Blick auf den Nordpol, ohne Jahreszeiten. Orange: Nullmeridian. Blau: gewählter Meridian. Grau gestrichelt: 180°-Meridian. Tag und Nacht sind im Äquator-Modell je zwölf Stunden lang.'}</p>
      <h3>${mode==='zone'?'Weltuhren am selben Zeitpunkt':'Gleichzeitige Ortszeiten im Schulmodell'}</h3><div id="tz-cards" class="tz-cards"></div>
      <div class="box box--tipp"><strong>Datumsgrenze und Datum</strong><p id="tz-date-example"></p><p>Beim Überqueren der Datumsgrenze nach Osten: Datum −1 Tag. Nach Westen: Datum +1 Tag.</p></div>
      <details><summary>Warum gibt es zwei Ansichten?</summary><p><strong>Zeitzonenzeit:</strong> UTC plus gesetzlich festgelegter Offset. Grenzen folgen nicht überall den Längengraden; es gibt auch halbe und Viertelstunden. Die Schweiz hat MEZ = UTC+1 bzw. MESZ = UTC+2. Die beiden Modelltage zeigen diese Regeln, keine Live-Uhr.</p><p><strong>Wahre Ortszeit:</strong> Hier gibst du die Sonnenzeit am Nullmeridian vor. Aus der Längendifferenz folgt 15° = 1 h, 1° = 4 min, 1′ = 4 s. UTC wird in dieser Ansicht nicht als wahre Sonnenzeit ausgegeben.</p><p><strong>UT1 und UTC:</strong> UT1 beschreibt die Erddrehung, UTC ist die internationale, auf Atomuhren beruhende Zeitreferenz. Wahre und mittlere Sonnenzeit unterscheiden sich im Jahreslauf zusätzlich. Für die Schulaufgaben werden diese Feinheiten getrennt von der Längenrechnung behandelt.</p></details>
      <details><summary>Drei Entdeckeraufträge</summary><ol><li>Stelle 23:30 UTC ein: Wo ist schon der nächste Tag?</li><li>Vergleiche Januar und Juli: Was ändert sich in Zürich? Was bleibt in Delhi gleich?</li><li>Wechsle zur Ortszeit. Stelle 12:00 bei 0° ein und schiebe auf 30° W. Erkläre die Uhrzeit, bevor du sie abliest.</li></ol></details>
      <p><a class="btn" href="#/t/${esc(topicId)}/aktiv/zeit">Jetzt Ortszeit und Flugzeit selbst berechnen</a></p>
      <details><summary>Fachliche Grundlagen</summary><p><a href="https://www.iana.org/time-zones" target="_blank" rel="noopener">IANA: Zeitzonenregeln</a> · <a href="https://aa.usno.navy.mil/faq/eqtime" target="_blank" rel="noopener">USNO: Sonnenzeit und Zonenzeit</a> · <a href="https://www.metas.admin.ch/de/schweizer-zeit" target="_blank" rel="noopener">METAS: Schweizer Zeit</a></p><p>Gesetzliche Ortszeiten werden aus der Zeitzonendatenbank deines Browsers für die angegebenen Modelltage berechnet.</p></details></section>`);
    $('#tz-mode-zone').addEventListener('click',()=>{mode='zone';draw();});$('#tz-mode-solar').addEventListener('click',()=>{mode='solar';draw();});
    $('#tz-time').addEventListener('input',e=>{minutes=+e.target.value;update();});
    $$('[data-tz-minute]').forEach(b=>b.addEventListener('click',()=>{minutes=+b.dataset.tzMinute;update();}));
    $('#tz-reset').addEventListener('click',()=>{minutes=720;longitude=15;selected='zurich';season='january';draw();});
    if(mode==='zone'){$('#tz-season').addEventListener('change',e=>{season=e.target.value;update();});$('#tz-place').addEventListener('change',e=>{selected=e.target.value;update();});}
    else{$('#tz-longitude').addEventListener('input',e=>{longitude=+e.target.value;update();});$$('[data-tz-longitude]').forEach(b=>b.addEventListener('click',()=>{longitude=+b.dataset.tzLongitude;update();}));}
    update();
  };draw();
}
