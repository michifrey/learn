/* Own teaching models: an ideal semidiurnal water-level curve and independently
   chosen current reversal offset. No real port/time predictions are implied. */
export const TIDE_PERIOD=745;
const tt=Math.PI*2,tw=(n,m)=>((n%m)+m)%m,tn=n=>String(Math.round(n*100)/100).replace('.',',');
const tx=(x,y,t,a='')=>`<text x="${x}" y="${y}" ${a}>${t}</text>`;
const tl=(x,y,xx,yy,c='#9eafbd',a='')=>`<line x1="${x}" y1="${y}" x2="${xx}" y2="${yy}" stroke="${c}" ${a}/>`;
export function tideDuration(minutes){const s=Math.round(minutes*60);return `${Math.floor(s/3600)} h ${String(Math.floor(s/60)%60).padStart(2,'0')} min${s%60?' '+s%60+' s':''}`;}
export function tidalTrainingState(minutes=0,phase=180,lag=60){
 const spring=tw(phase,180)===0,range=spring?4:1.8,angle=tt*minutes/TIDE_PERIOD,low=2-range/2,high=2+range/2;
 const slope=Math.sin(angle),f=Math.sin(tt*(minutes-lag)/TIDE_PERIOD);
 const stage=Math.abs(slope)<1e-8?(Math.cos(angle)>0?'Niedrigwasser':'Hochwasser'):slope>0?'Flut: Wasser steigt':'Ebbe: Wasser fällt';
 const flow=Math.abs(f)<1e-8?(Math.cos(tt*(minutes-lag)/TIDE_PERIOD)>0?'Ebbstrom kentert zu Flutstrom':'Flutstrom kentert zu Ebbstrom'):f>0?'Flutstrom · zur Küste/Bucht':'Ebbstrom · zum offenen Meer';
 return {spring,range,low,high,height:2-range/2*Math.cos(angle),stage,flow,flowValue:f};
}
function tideFrame(title,body,height){return `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="${height}" viewBox="0 0 1100 ${height}" role="img" aria-label="${title}"><title>${title}</title><defs><marker id="tide-measure" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M10 5 0 0 0 10Z" fill="#266c94"/></marker><marker id="tide-ray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M10 5 0 0 0 10Z" fill="#b88623"/></marker><marker id="tide-stream" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M10 5 0 0 0 10Z" fill="#a15427"/></marker></defs><rect width="1100" height="${height}" rx="15" fill="#f5f8fc"/><g font-family="DejaVu Sans,system-ui,sans-serif" font-size="22" fill="#17344c">${body}</g></svg>`;}
export function tidalCurveSvg(minutes=0,phase=180,lag=60,showCurrent=true,labels=true){
 const s=tidalTrainingState(minutes,phase,lag),x=t=>90+850*t/1490,y=h=>430-h*75,high=y(s.high),low=y(s.low);
 let b=tx(35,38,`${s.spring?'Springtide':'Nipptide'} · Wasserstand an einem Modellort`,'font-size="27" font-weight="bold"')+tx(35,76,'Wasserstand (m) · feste Skala zum Vergleichen','font-size="19"');
 for(let h=0;h<=4;h++)b+=tl(90,y(h),970,y(h),'#cdd8e0')+tx(73,y(h)+7,`${h}`,'text-anchor="end" font-size="19"');
 b+=tl(80,110,80,500,'#264259','stroke-width="2"')+tl(80,500,1035,500,'#264259','stroke-width="2"')+tx(1035,535,'Zeit','font-size="19"');
 const pts=Array.from({length:241},(_,i)=>`${x(1490*i/240)},${y(tidalTrainingState(1490*i/240,phase,lag).height)}`).join(' ');
 b+=`<polyline points="${pts}" fill="none" stroke="#6548a5" stroke-width="6"/>`+tl(90,high,1040,high,'#3e8a74','stroke-width="2"')+tl(90,low,1040,low,'#3e8a74','stroke-width="2"');
 for(const [t,label] of [[0,'0 h'],[372.5,'6:12:30'],[745,'12:25:00'],[1117.5,'18:37:30'],[1490,'24:50:00']])b+=tl(x(t),490,x(t),506,'#637c90')+tx(x(t),532,label,'text-anchor="middle" font-size="18"');
 b+=tl(x(minutes),110,x(minutes),480,'#cb6b31','stroke-dasharray="6 5"')+`<circle cx="${x(minutes)}" cy="${y(s.height)}" r="9" fill="#cb6b31" stroke="white" stroke-width="3"/>`;
 if(labels){
  b+=tx(610,high-16,`Tidehochwasser (Thw): ${tn(s.high)} m`,'fill="#28745e" font-size="21"')+tx(610,low+45,`Tideniedrigwasser (Tnw): ${tn(s.low)} m`,'fill="#28745e" font-size="21"')+
   tx(175,310,'Flut ↑','font-size="30" fill="#6548a5"')+tx(368,310,'Ebbe ↓','font-size="30" fill="#6548a5"')+
   tl(1015,high,1015,low,'#266c94','stroke-width="3" marker-start="url(#tide-measure)" marker-end="url(#tide-measure)"')+tx(1055,(high+low)/2,`Tidenhub: ${tn(s.range)} m`,`text-anchor="middle" font-size="23" transform="rotate(-90 1055 ${(high+low)/2})"`);
  for(const [a,z,yy,name,time] of [[0,372.5,578,'Flutdauer','6 h 12 min 30 s'],[372.5,745,578,'Ebbedauer','6 h 12 min 30 s'],[0,745,658,'Tidedauer','12 h 25 min']])b+=tl(x(a)+3,yy,x(z)-3,yy,'#266c94','stroke-width="2" marker-start="url(#tide-measure)" marker-end="url(#tide-measure)"')+tx((x(a)+x(z))/2,yy-12,name,'text-anchor="middle" font-size="21"')+tx((x(a)+x(z))/2,yy+30,time,'text-anchor="middle" font-size="18"');
 }
 if(showCurrent){
  const k1=745+lag,k2=1117.5+lag,a1=tidalTrainingState(k1,phase,lag),a2=tidalTrainingState(k2,phase,lag);
  for(const [t,v,label,yy] of [[k1,a1,'Ebbstromkenterpunkt',365],[k2,a2,'Flutstromkenterpunkt',240]]){
   const px=x(t),py=y(v.height);b+=`<circle cx="${px}" cy="${py}" r="8" fill="#d66d2e"/>`;
   if(labels)b+=tl(px,py,px+15,yy,'#b8682e')+tx(px+19,yy,label,'font-size="18" fill="#a15427"');
  }
  if(labels)b+=tx(560,590,`Orange: angenommener Versatz ${lag} min`,'font-size="19" fill="#a15427"')+tx(560,619,'Strömungswechsel ist ortsabhängig.','font-size="19" fill="#a15427"')+tl(x(k1)+3,658,x(k2)-3,658,'#a15427','stroke-width="2" marker-start="url(#tide-stream)" marker-end="url(#tide-stream)"')+tx((x(k1)+x(k2))/2,646,'Flutstromdauer','text-anchor="middle" font-size="20" fill="#a15427"')+tx((x(k1)+x(k2))/2,688,'6 h 12 min 30 s','text-anchor="middle" font-size="18" fill="#a15427"');
 }
 b+=tx(35,727,`Modellhöhen frei gewählt · gleiche Tide nach 12 h 25 min · jetzt: ${tideDuration(minutes)}`,'font-size="18"');
 return tideFrame('Beschriftete Gezeitenkurve: Hochwasser, Niedrigwasser, Flut, Ebbe, Tidenhub und Tidedauer',b,755);
}
export function tideConstellationSvg(phase=180,labels=true){
 const s=tidalTrainingState(0,phase),cx=640,cy=285,r=160;
 let b=tx(35,38,'Sonne + Erde + Mond: Die Stellung verändert den Tidenhub','font-size="25" font-weight="bold"')+
  '<circle cx="95" cy="285" r="45" fill="#efc44c" stroke="#bc8c25" stroke-width="2"/>'+tx(95,358,'Sonne','text-anchor="middle"')+
  '<path d="M170 285H420" stroke="#b88623" stroke-width="3" marker-end="url(#tide-ray)"/>'+tx(180,262,'Sonnenlicht →','font-size="19"')+
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#9eb0be" stroke-dasharray="6 5"/>`+
  `<ellipse cx="${cx}" cy="${cy}" rx="${s.spring?105:76}" ry="62" transform="rotate(${180-phase} ${cx} ${cy})" fill="#d6e9f5" stroke="#397fa4" stroke-width="2"/>`+
  tl(cx-118,cy,cx+118,cy,'#b88623','stroke-width="3"')+
  `<g transform="rotate(${180-phase} ${cx} ${cy})">${tl(cx-130,cy,cx+130,cy,'#a85189','stroke-width="3"')}</g>`+
  '<defs><clipPath id="tide-earth-photo"><circle cx="640" cy="285" r="45"/></clipPath></defs><g clip-path="url(#tide-earth-photo)"><image href="content/img/erde-aktiv/erde.webp" x="595" y="240" width="90" height="90"/></g><circle cx="640" cy="285" r="45" fill="none" stroke="#36566d"/>'+tx(640,353,'Erde','text-anchor="middle" font-size="20"');
 for(const [d,name,kind] of [[0,'Neumond','Springtide'],[90,'Erstes Viertel','Nipptide'],[180,'Vollmond','Springtide'],[270,'Letztes Viertel','Nipptide']]){
  const a=d*Math.PI/180,mx=cx-r*Math.cos(a),my=cy+r*Math.sin(a),selected=d===phase;
  b+=`<circle cx="${mx}" cy="${my}" r="21" fill="${selected?'#d5dce4':'#e4e9ee'}" stroke="${selected?'#cb6b31':'#8ea1b1'}" stroke-width="${selected?4:1.5}"/><path d="M${mx} ${my-20}A20 20 0 0 1 ${mx} ${my+20}Z" fill="#7d8c9f"/>`;
  if(labels){const xx=d===0?mx-35:d===180?mx+35:mx,yy=d===270?my-52:d===90?my+46:my-7,anchor=d===0?'end':d===180?'start':'middle';b+=tx(xx,yy,name,`text-anchor="${anchor}" font-size="21"`)+tx(xx,yy+27,kind,`text-anchor="${anchor}" font-size="21" font-weight="bold" fill="${kind==='Springtide'?'#68479a':'#247e70'}"`);}
 }
 if(labels)b+=tx(35,570,`${s.spring?'Springtide: auf einer Linie → grösserer Hub':'Nipptide: im rechten Winkel → kleinerer Hub'}`,'font-size="27" font-weight="bold"')+tx(35,610,`Gleiche Küste im Modell: ${tn(s.range)} m Tidenhub · Flutberge schematisch`,'font-size="21"');
 b+=tx(35,650,'Blick über dem Nordpol · Mondbahn um die Erde · Grössen und Abstände nicht massstabsgetreu','font-size="18"');
 return tideFrame('Vier Mondstellungen um die Erde: Springtide bei Neu- und Vollmond, Nipptide bei den beiden Halbmonden',b,675);
}
export function renderTideTraining(root,{shell,topicId}){
 let mode='curve',phase=180,minutes=0,lag=60,current=true,labels=true;
 const $=s=>root.querySelector(s);
 const draw=()=>{
  shell('Gezeitenkurve, Springtide und Nipptide',`<section class="card earth-controls"><div class="earth-presets"><button id="tt-curve" class="btn ${mode==='curve'?'':'btn--ghost'}" aria-pressed="${mode==='curve'}">Gezeitenkurve lesen</button><button id="tt-space" class="btn ${mode==='space'?'':'btn--ghost'}" aria-pressed="${mode==='space'}">Sonne–Erde–Mond</button></div><label for="tt-phase">Mondstellung vergleichen</label><select id="tt-phase">${[[0,'Neumond · Springtide'],[90,'Erstes Viertel · Nipptide'],[180,'Vollmond · Springtide'],[270,'Letztes Viertel · Nipptide']].map(([v,t])=>`<option value="${v}" ${phase===v?'selected':''}>${t}</option>`).join('')}</select>${mode==='curve'?'<label for="tt-time">Zeit seit Niedrigwasser: <output id="tt-time-value"></output></label><input id="tt-time" type="range" min="0" max="1490" step="2.5" value="'+minutes+'"><button class="btn btn--ghost" id="tt-next">Zum nächsten Hoch-/Niedrigwasser</button><label class="earth-switch"><input id="tt-current" type="checkbox" '+(current?'checked':'')+'> Beispiel-Kenterpunkte zeigen</label><label for="tt-lag">Angenommener Strömungsversatz (nur Beispiel)</label><select id="tt-lag">'+[0,60,120].map(v=>'<option value="'+v+'" '+(v===lag?'selected':'')+'>'+v+' min</option>').join('')+'</select>':'<p>Die Erde dreht sich jeden Tag. Die Mondstellung verändert sich dagegen im Lauf von Wochen. Springtide ist keine Jahreszeit: Es gibt sie bei Neu- und Vollmond.</p>'}<label class="earth-switch"><input id="tt-labels" type="checkbox" ${labels?'checked':''}> Beschriftungen und Erklärungen zeigen</label></section><section class="card earth-model"><p class="earth-swipe small muted">Auf dem Handy: Die beschriftete Skizze lässt sich seitlich verschieben.</p><div class="earth-scene" id="tt-scene"></div></section><section class="card earth-controls"><div id="tt-reading" role="status"></div><h3>Diese Begriffe unterscheiden</h3><p><strong>Hochwasser / Niedrigwasser:</strong> höchster / tiefster Wasserstand. <strong>Flut:</strong> das Wasser steigt. <strong>Ebbe:</strong> es fällt. <strong>Tidenhub:</strong> Höhenunterschied in Metern. <strong>Tidefall:</strong> Höhenabnahme vom Hochwasser zum folgenden Niedrigwasser. <strong>Tidedauer:</strong> Zeit von einem Niedrigwasser zum nächsten oder einem Hochwasser zum nächsten.</p><p><strong>Springtide:</strong> Sonne, Erde und Mond auf einer Linie – grössere Wasserstandsunterschiede. <strong>Nipptide:</strong> die Richtungen zur Sonne und zum Mond bilden von der Erde aus etwa 90° – kleinerer Unterschied. Die Sonnenwirkung hebt die Mondwirkung dabei nicht vollständig auf.</p><details><summary>Was bedeuten die orange markierten Kenterpunkte?</summary><p>Die Wasserstandskurve beschreibt eine Bewegung nach oben und unten. Gezeitenströmung ist dagegen waagerechte Wasserbewegung. Am Ebbstromkenterpunkt endet der Ebbstrom und beginnt der Flutstrom; am Flutstromkenterpunkt umgekehrt.</p><p>In dieser Skizze ist ein Versatz frei gewählt: ${lag} Minuten nach dem jeweiligen Wasserstands-Extrem. Das dient nur zum Vergleichen. Wirkliche Kenterzeiten hängen vom Ort ab und müssen getrennt aus Strömungsdaten bestimmt werden; sie müssen nicht mit Hoch- oder Niedrigwasser zusammenfallen.</p></details><p class="small">Ideales halbtägiges Modell: eine Tide 12 h 25 min, Flut und Ebbe je 6 h 12 min 30 s. Wirkliche Zeiten und Höhen sind örtlich verschieden; an manchen Küsten gibt es andere Rhythmen und ungleich hohe Wasserstände. Die gewählten 4 m / 1,8 m sind Anschauungswerte. Spring-/Nipptide tritt örtlich auch zeitlich verzögert zur Mondphase auf.</p><a href="#/t/${topicId}/aktiv/gezeiten">Zur Entstehung der beiden Flutberge →</a></section>`);
  const update=()=>{
   const s=tidalTrainingState(minutes,phase,lag);$('#tt-scene').innerHTML=mode==='curve'?tidalCurveSvg(minutes,phase,lag,current,labels):tideConstellationSvg(phase,labels);
   if(mode==='curve')$('#tt-time-value').textContent=tideDuration(minutes);
   $('#tt-reading').innerHTML=labels&&mode==='space'?`<div class="earth-readings"><span>Stellung <strong>${s.spring?'auf einer Linie':'rechter Winkel · 90°'}</strong></span><span>${s.spring?'Springtide':'Nipptide'} <strong>${s.spring?'grösserer Tidenhub':'kleinerer Tidenhub'}</strong></span><span>Modell-Tidenhub <strong>${tn(s.range)} m</strong></span></div><p>Die gezeitenbildenden Wirkungen verstärken sich bei Neu- und Vollmond. Bei Halbmond schwächen sie sich teilweise ab.</p>`:labels?`<div class="earth-readings"><span>Wasserstand <strong>${tn(s.height)} m</strong></span><span>Tidenhub <strong>${tn(s.range)} m</strong></span><span>${s.spring?'Springtide':'Nipptide'} <strong>${mode==='curve'?s.stage:'Mondstellung vergleichen'}</strong></span></div>${mode==='curve'&&current?'<p>Beispiel-Strömung jetzt: <strong>'+s.flow+'</strong></p>':''}<p>Thw − Tnw = ${tn(s.high)} m − ${tn(s.low)} m = ${tn(s.range)} m. Die Kurven benutzen dieselbe Höhenskala.</p>`:'<p>Erkläre die Skizze ohne Vorlage: Was bedeuten die Achsen? Wo steigt und fällt der Wasserstand? Was ändert die Mondstellung?</p>';
  };
  $('#tt-curve').addEventListener('click',()=>{mode='curve';draw()});$('#tt-space').addEventListener('click',()=>{mode='space';draw()});$('#tt-phase').addEventListener('change',e=>{phase=Number(e.target.value);update()});$('#tt-labels').addEventListener('change',e=>{labels=e.target.checked;update()});
  if(mode==='curve'){
   $('#tt-time').addEventListener('input',e=>{minutes=Number(e.target.value);update()});$('#tt-next').addEventListener('click',()=>{minutes=minutes>=1490?0:Math.min(1490,(Math.floor((minutes+1e-7)/372.5)+1)*372.5);$('#tt-time').value=minutes;update()});$('#tt-current').addEventListener('change',e=>{current=e.target.checked;update()});$('#tt-lag').addEventListener('change',e=>{lag=Number(e.target.value);draw()});
  }update();
 };draw();
}
