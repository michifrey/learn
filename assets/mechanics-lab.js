/* Visual labs: SI equations, explicit assumptions, animation based on analytic positions. */
const finite=(...xs)=>xs.every(Number.isFinite);
export const G=9.81;
export const MODES=[["circle","Zentripetalkraft"],["coriolis","Corioliseffekt"],["projectile","Schräger Wurf"]];
export function circleState(m,r,v,t=0,release=null){
 if(!finite(m,r,v,t)||m<=0||r<=0||v<0||t<0||release!==null&&(!finite(release)||release<0||release>t))return null;
 const omega=v/r,theta=omega*(release??t),x=r*Math.cos(theta),y=r*Math.sin(theta),vx=-v*Math.sin(theta),vy=v*Math.cos(theta),dt=release===null?0:t-release;
 return {x:x+vx*dt,y:y+vy*dt,vx,vy,ax:release===null?-v*v/r*Math.cos(theta):0,ay:release===null?-v*v/r*Math.sin(theta):0,force:release===null?m*v*v/r:0,acceleration:release===null?v*v/r:0,omega,period:v===0?Infinity:2*Math.PI/omega};
}
export function coriolisState(omega,speed,t){
 if(!finite(omega,speed,t)||speed<0||t<0)return null;
 const angle=omega*t,x=speed*t;
 // Rotate the inertial coordinates by -omega*t. No real horizontal force in this idealized model.
 return {inertial:{x,y:0},rotating:{x:x*Math.cos(angle),y:-x*Math.sin(angle)},angle,radius:x};
}
export function projectileState(v,angle,t,g=G){
 if(!finite(v,angle,t,g)||v<=0||angle<0||angle>90||t<0||g<=0)return null;
 const a=angle*Math.PI/180,vx=v*Math.cos(a),vy0=v*Math.sin(a),flight=2*vy0/g,u=Math.min(t,flight);
 return {x:vx*u,y:Math.max(0,vy0*u-.5*g*u*u),vx,vy:vy0-g*u,flight,range:vx*flight,height:vy0*vy0/(2*g)};
}
const D={circle:{mass:1,radius:2,speed:4},coriolis:{omega:0.8,speed:1.2},projectile:{speed:18,angle:40}};
const meta={
 circle:{lead:"Warum fährt ein Auto durch eine Kurve? Warum bleibt ein Satellit auf seiner Bahn?",formula:"Fz = m · v² / r",tip:"Verdopple die Geschwindigkeit: Die nötige Kraft vervierfacht sich.",explain:"Die resultierende Kraft zeigt zur Kreismitte. Die Geschwindigkeit liegt tangential zur Bahn. Fällt die seitliche Kraft weg, bewegt sich der Körper im idealen Modell geradlinig weiter.",example:"Kurvenfahrt · Karussell · Umlaufbahn"},
 coriolis:{lead:"Ein Ball rollt geradeaus – warum sieht seine Bahn auf einer drehenden Scheibe gekrümmt aus?",formula:"r′(t) = R(−ωt) · r(t)",tip:"Stelle die Drehung auf null oder kehre ihre Richtung um. Vergleiche beide Ansichten.",explain:"Vom ruhenden Bezugssystem aus bewegt sich der Ball geradlinig. Im rotierenden Koordinatensystem erscheint die Bahn gekrümmt. Auf der Erde werden horizontale Bewegungen auf der Nordhalbkugel nach rechts und auf der Südhalbkugel nach links abgelenkt. Die Drehscheibe ist ein vergrössertes Modell, keine Erdsimulation.",example:"Winde · Meeresströmungen · rotierende Systeme"},
 projectile:{lead:"Wie beeinflussen Abwurfgeschwindigkeit und Winkel die Flugbahn?",formula:"y = v₀ sin(α) · t − ½gt²",tip:"Vergleiche 30°, 45° und 60° bei gleicher Startgeschwindigkeit.",explain:"Ohne Luftwiderstand ist die horizontale Geschwindigkeit konstant. Die Schwerkraft beschleunigt nach unten. Bei gleicher Start- und Landehöhe ist die Wurfweite bei 45° maximal.",example:"Ballwurf · Springbrunnen · Sport"}
};
const num=(n,d=2)=>Number.isFinite(n)?n.toLocaleString("de-CH",{minimumFractionDigits:d,maximumFractionDigits:d}):"–";
const svg=(title,inner,w=640,h=340)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+title+'" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="ml-ball" cx=".32" cy=".28"><stop stop-color="#fff"/><stop offset=".35" stop-color="#79d8ff"/><stop offset="1" stop-color="#1667c3"/></radialGradient><linearGradient id="ml-bg" x2="0" y2="1"><stop stop-color="#eef6fc"/><stop offset="1" stop-color="#d6e7f4"/></linearGradient><pattern id="ml-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#96b4ce" stroke-opacity=".28"/></pattern><marker id="ml-red" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#c73945"/></marker><marker id="ml-blue" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#1467c8"/></marker></defs><rect width="'+w+'" height="'+h+'" rx="15" fill="url(#ml-bg)"/><rect width="'+w+'" height="'+h+'" rx="15" fill="url(#ml-grid)"/><g font-family="system-ui,sans-serif" fill="#20344d">'+inner+'</g></svg>';
const path=(points,color,width=3)=>'<polyline points="'+points.map(p=>p.map(x=>x.toFixed(2)).join(",")).join(" ")+'" stroke="'+color+'" stroke-width="'+width+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const ball=(x,y,r=10)=>'<circle cx="'+x+'" cy="'+(y+3)+'" r="'+r+'" fill="#20344d" opacity=".18"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#ml-ball)" stroke="#165b9e" stroke-width="1.5"/>';
const arrow=(x,y,dx,dy,color,label)=>{if(Math.hypot(dx,dy)<.1)return "";return '<path d="M'+x+' '+y+'l'+dx+' '+dy+'" stroke="'+(color==="red"?"#c73945":"#1467c8")+'" stroke-width="3" marker-end="url(#ml-'+color+')"/><text x="'+(x+dx*.75+7)+'" y="'+(y+dy*.75-7)+'" font-size="13" font-weight="700" fill="'+(color==="red"?"#a82736":"#1457a7")+'">'+label+'</text>';};
export function circleSVG(s,t,release){
 const o=circleState(s.mass,s.radius,s.speed,t,release),scale=22,cx=310,cy=170,px=x=>cx+x*scale,py=y=>cy-y*scale,x=px(o.x),y=py(o.y),r=s.radius*scale;
 const releasePoint=release===null?null:circleState(s.mass,s.radius,s.speed,release);
 const bounds=release!==null&& (x<15||x>625||y<15||y>325);
 return svg("Kreisbahn mit Geschwindigkeit tangential und Kraft zum Mittelpunkt",'<text x="20" y="28" font-size="14" font-weight="700">Blick von oben · horizontale Ebene</text><ellipse cx="'+cx+'" cy="'+cy+'" rx="'+r+'" ry="'+r+'" fill="#b9d2e7" fill-opacity=".35" stroke="#47769d" stroke-width="2" stroke-dasharray="6 5"/><circle cx="'+cx+'" cy="'+cy+'" r="5" fill="#304b65"/><text x="'+(cx+8)+'" y="'+(cy+18)+'" font-size="12">Mitte</text>'+(releasePoint?path([[px(releasePoint.x),py(releasePoint.y)],[x,y]],"#1467c8",2):'<path d="M'+cx+' '+cy+'L'+x+' '+y+'" stroke="#607c94" stroke-width="1.5"/><text x="'+((cx+x)/2+6)+'" y="'+((cy+y)/2-6)+'" font-size="12">r</text>')+(!bounds?ball(x,y,12)+arrow(x,y,o.vx/(s.speed||1)*58,-o.vy/(s.speed||1)*58,"blue","v")+arrow(x,y,o.ax/(o.acceleration||1)*58,-o.ay/(o.acceleration||1)*58,"red","Fz"):'<text x="20" y="55" font-size="14">Körper hat das Sichtfeld verlassen.</text>')+'<text x="20" y="315" font-size="12">Blau: Geschwindigkeit · Rot: Zentripetalkraft</text>');
}
export function coriolisSVG(s,t){
 const o=coriolisState(s.omega,s.speed,t),scale=100/6;
 const panel=(cx,rot)=>{
  const cy=170,pts=Array.from({length:Math.max(2,Math.ceil(t*40))},(_,i)=>{const u=t*i/(Math.max(2,Math.ceil(t*40))-1),p=coriolisState(s.omega,s.speed,u)[rot?"rotating":"inertial"];return [cx+p.x*scale,cy-p.y*scale];});
  const p=o[rot?"rotating":"inertial"],angle=rot?0:o.angle;
  const spokes=Array.from({length:8},(_,i)=>{const a=i*Math.PI/4+angle;return '<path d="M'+cx+' '+cy+'L'+(cx+108*Math.cos(a))+' '+(cy-108*Math.sin(a))+'" stroke="#8eaac1" stroke-width="1"/>';}).join("");
  return '<text x="'+cx+'" y="28" font-size="15" font-weight="700" text-anchor="middle">'+(rot?"Mitdrehende Kamera":"Ruhende Kamera")+'</text><circle cx="'+cx+'" cy="'+cy+'" r="108" fill="#c0d5e7" fill-opacity=".6" stroke="#527b9a" stroke-width="2"/>'+spokes+path(pts,"#1467c8",3)+ball(cx+p.x*scale,cy-p.y*scale)+'<text x="'+cx+'" y="309" text-anchor="middle" font-size="12">'+(rot?"Gekrümmte Bahn im Drehrahmen":"Geradlinige Bahn im Raum")+'</text>';
 };
 return svg("Vergleich der ruhenden und rotierenden Kamera",panel(155,false)+panel(485,true)+'<path d="M320 40V300" stroke="#829eb4" stroke-dasharray="5 5"/>');
}
export function projectileSVG(s,t){
 const o=projectileState(s.speed,s.angle,t),scale=Math.min(550/Math.max(1,o.range),235/Math.max(1,o.height)),px=x=>45+x*scale,py=y=>288-y*scale;
 const pts=Array.from({length:81},(_,i)=>{const p=projectileState(s.speed,s.angle,o.flight*i/80);return [px(p.x),py(p.y)];});
 const speed=Math.hypot(o.vx,o.vy),x=px(o.x),y=py(o.y);
 return svg("Parabolische Flugbahn ohne Luftwiderstand",'<text x="20" y="28" font-size="14" font-weight="700">Seitenansicht · g = 9,81 m/s²</text><path d="M20 288H620" stroke="#537b53" stroke-width="3"/>'+path(pts,"#1467c8",2)+ball(x,y)+arrow(x,y,o.vx/(speed||1)*48,-o.vy/(speed||1)*48,"blue","v")+arrow(x,y,0,46,"red","g")+'<text x="24" y="315" font-size="12">Start</text><text x="'+Math.min(560,px(o.range)-10)+'" y="315" font-size="12">Landung</text>');
}
export function renderMechanics(root,{esc,initial,stillHere}){
 document.title="Mechaniklabor · Learn";
 let mode=MODES.some(x=>x[0]===initial)?initial:"circle",s={...D[mode]},time=0,release=null,playing=false,frame=0,last=0;
 const stop=()=>{playing=false;cancelAnimationFrame(frame);frame=0;};
 const maxTime=()=>mode==="circle"?Math.max(3,Math.min(15,2*Math.PI*s.radius/s.speed||3),release===null?0:release+2):mode==="coriolis"?3:projectileState(s.speed,s.angle,0).flight;
 root.innerHTML='<a class="back" href="#/physiklabor">‹ Physiklabor</a><header class="hero-banner ux-hero lab-hero"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn · Physics Explorer</p><h1>Mechaniklabor</h1><p class="hero-banner__lead">Kräfte und Bewegung sichtbar machen.</p></div><div class="lab-hero-art" aria-hidden="true"><svg viewBox="0 0 180 100"><ellipse cx="90" cy="50" rx="71" ry="34" fill="none" stroke="white" stroke-opacity=".6" stroke-width="2" transform="rotate(-22 90 50)"/><ellipse cx="90" cy="50" rx="71" ry="34" fill="none" stroke="white" stroke-opacity=".35" stroke-width="2" transform="rotate(45 90 50)"/><circle cx="90" cy="50" r="16" fill="#d4e7ff"/><circle cx="151" cy="25" r="10" fill="#ffd36a"/><path d="M148 25L101 46" stroke="#fff" stroke-width="3" stroke-dasharray="5 4"/></svg></div></header><div id="ml-main"></div>';
 const body=root.querySelector("#ml-main"),$=q=>body.querySelector(q);
 function live(){
  if(!stillHere()||!body.isConnected){stop();return;}
  const o=mode==="circle"?circleState(s.mass,s.radius,s.speed,time,release):mode==="coriolis"?coriolisState(s.omega,s.speed,time):projectileState(s.speed,s.angle,time);
  $("#ml-scene").innerHTML=mode==="circle"?circleSVG(s,time,release):mode==="coriolis"?coriolisSVG(s,time):projectileSVG(s,time);
  const stats=mode==="circle"?[["Kraft",num(o.force)+" N"],["Beschleunigung",num(o.acceleration)+" m/s²"],["Umlaufzeit (vor Freigabe)",num(o.period)+" s"]]:mode==="coriolis"?[["Drehwinkel",num(o.angle*180/Math.PI,1)+"°"],["Weg vom Zentrum",num(o.radius)+" m"],["Drehrichtung",s.omega===0?"Stillstand":s.omega>0?"Gegen Uhrzeiger":"Im Uhrzeiger"]]:[["Wurfweite",num(o.range)+" m"],["Max. Höhe",num(o.height)+" m"],["Flugzeit",num(o.flight)+" s"]];
  $("#ml-stats").innerHTML=stats.map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join("");
  $("#ml-time").value=String(time);$("#ml-time-label").textContent=num(time)+" s";
  $("#ml-play").textContent=playing?"Pause":"Abspielen";
  const b=$("#ml-release");if(b)b.disabled=release!==null;
 }
 function tick(stamp){if(!playing||!stillHere()||!body.isConnected){stop();return;}const dt=last?Math.min(.05,(stamp-last)/1000):0;last=stamp;time=Math.min(maxTime(),time+dt);if(time>=maxTime())stop();live();if(playing)frame=requestAnimationFrame(tick);}
 const controls=()=>mode==="circle"?[["mass","Masse",.5,5,.5,"kg"],["radius","Radius",1,5,.5,"m"],["speed","Geschwindigkeit",1,10,.5,"m/s"]]:mode==="coriolis"?[["omega","Winkelgeschwindigkeit",-1.5,1.5,.1,"rad/s"],["speed","Ballgeschwindigkeit",.5,2,.1,"m/s"]]:[["speed","Startgeschwindigkeit",5,30,1,"m/s"],["angle","Abwurfwinkel",5,85,5,"°"]];
 function draw(){
  const m=meta[mode];body.innerHTML='<section class="card lab-toolbar"><div class="row sx-tabs">'+MODES.map(([id,label])=>'<a class="btn btn--ghost" href="#/physiklabor/'+id+'" aria-current="'+(id===mode?"page":"false")+'">'+label+'</a>').join("")+'<a class="btn btn--ghost" href="#/physiklabor/reflection">Optik &amp; Akustik</a></div></section><div class="lab-layout"><section class="card lab-stage"><p class="eyebrow">Interaktive Simulation</p><h2>'+MODES.find(x=>x[0]===mode)[1]+'</h2><p>'+m.lead+'</p><div id="ml-scene" class="lab-scene"></div><div class="row lab-playback"><button class="btn" id="ml-play">Abspielen</button><button class="btn btn--ghost" id="ml-reset">Zurücksetzen</button>'+(mode==="circle"?'<button class="btn btn--ghost" id="ml-release">Kraft wegnehmen</button>':'')+'</div><label class="lab-slider">Zeit <strong id="ml-time-label">0 s</strong><input id="ml-time" type="range" min="0" max="'+maxTime()+'" step=".001" value="0"></label><p class="muted small">Schematisches Modell, Vektorpfeile nicht massstabsgetreu. Physikalische Werte in SI-Einheiten.</p></section><aside class="card lab-panel"><p class="eyebrow">Experimentieren</p><h2>Parameter</h2>'+controls().map(([k,l,min,max,step,unit])=>'<label class="lab-slider">'+l+' <strong id="ml-val-'+k+'">'+s[k]+' '+unit+'</strong><input data-ml-param="'+k+'" data-unit="'+unit+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+s[k]+'"></label>').join("")+'<div id="ml-stats" class="lab-stats"></div><div class="lab-note"><strong>Formel</strong><p class="lab-formula">'+m.formula+'</p></div><div class="lab-note"><strong>Probiere es aus</strong><p>'+m.tip+'</p></div><h3>Was passiert?</h3><p>'+m.explain+'</p><p class="muted small">Alltag: '+m.example+'</p><p><a class="link" href="#/t/prisma-kraefte-bewegung/lernpfad">Zum Lernpaket Kräfte und Bewegung</a></p></aside></div><section class="card lab-toolbar"><h2>Merksatz</h2><p>'+m.explain+'</p><p class="muted small">Idealisierte Modelle: keine Reibung bzw. Luftwiderstand; Coriolis zeigt einen gleichförmig rotierenden ebenen Bezugssystemwechsel, nicht die vollständige atmosphärische Dynamik.</p></section>';
  $("#ml-play").onclick=()=>{if(playing){stop();live();return;}if(time>=maxTime()){time=0;release=null;}playing=true;last=0;live();frame=requestAnimationFrame(tick);};
  $("#ml-reset").onclick=()=>{stop();time=0;release=null;live();};
  $("#ml-release")?.addEventListener("click",()=>{release=time;$("#ml-time").max=String(maxTime());live();});
  $("#ml-time").oninput=e=>{stop();time=Number(e.target.value);if(release!==null&&time<release)release=null;live();};
  body.querySelectorAll("[data-ml-param]").forEach(el=>el.oninput=()=>{stop();s[el.dataset.mlParam]=Number(el.value);time=0;release=null;$("#ml-val-"+el.dataset.mlParam).textContent=el.value+" "+el.dataset.unit;$("#ml-time").max=String(maxTime());live();});
  live();
 }
 draw();
}
