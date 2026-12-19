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
 circle:{lead:"Was passiert mit dem Puck, wenn du die Schnur löst?",formula:"Fz = m · v² / r",tip:"Spiel den Versuch ab und löse die Schnur. Zieh dann den Zeitregler zurück und beobachte denselben Moment nochmals.",explain:"Die Schnur zieht den Puck zur Mitte. Seine Geschwindigkeit zeigt entlang der Tangente. Sobald die Schnur gelöst ist, gleitet er im Modell in dieser Richtung weiter.",example:"Kurvenfahrt · Karussell · Umlaufbahn"},
 coriolis:{lead:"Ein Ball rollt geradeaus – warum sieht seine Bahn auf einer drehenden Scheibe gekrümmt aus?",formula:"r′(t) = R(−ωt) · r(t)",tip:"Stelle die Drehung auf null oder kehre ihre Richtung um. Vergleiche beide Ansichten.",explain:"Vom ruhenden Bezugssystem aus bewegt sich der Ball geradlinig. Im rotierenden Koordinatensystem erscheint die Bahn gekrümmt. Auf der Erde werden horizontale Bewegungen auf der Nordhalbkugel nach rechts und auf der Südhalbkugel nach links abgelenkt. Die Drehscheibe ist ein vergrössertes Modell, keine Erdsimulation.",example:"Winde · Meeresströmungen · rotierende Systeme"},
 projectile:{lead:"Wie beeinflussen Abwurfgeschwindigkeit und Winkel die Flugbahn?",formula:"y = v₀ sin(α) · t − ½gt²",tip:"Vergleiche 30°, 45° und 60° bei gleicher Startgeschwindigkeit.",explain:"Ohne Luftwiderstand ist die horizontale Geschwindigkeit konstant. Die Schwerkraft beschleunigt nach unten. Bei gleicher Start- und Landehöhe ist die Wurfweite bei 45° maximal.",example:"Ballwurf · Springbrunnen · Sport"}
};
const num=(n,d=2)=>Number.isFinite(n)?n.toLocaleString("de-CH",{minimumFractionDigits:d,maximumFractionDigits:d}):"–";
const svg=(title,inner,w=640,h=340)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+title+'" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="ml-ball" cx=".32" cy=".28"><stop stop-color="#fff"/><stop offset=".35" stop-color="#79d8ff"/><stop offset="1" stop-color="#1667c3"/></radialGradient><linearGradient id="ml-bg" x2="0" y2="1"><stop stop-color="#eef6fc"/><stop offset="1" stop-color="#d6e7f4"/></linearGradient><pattern id="ml-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#96b4ce" stroke-opacity=".28"/></pattern><marker id="ml-red" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#c73945"/></marker><marker id="ml-blue" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#1467c8"/></marker></defs><rect width="'+w+'" height="'+h+'" rx="15" fill="url(#ml-bg)"/><rect width="'+w+'" height="'+h+'" rx="15" fill="url(#ml-grid)"/><g font-family="system-ui,sans-serif" fill="#20344d">'+inner+'</g></svg>';
const path=(points,color,width=3)=>'<polyline points="'+points.map(p=>p.map(x=>x.toFixed(2)).join(",")).join(" ")+'" stroke="'+color+'" stroke-width="'+width+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const ball=(x,y,r=10)=>'<circle cx="'+x+'" cy="'+(y+3)+'" r="'+r+'" fill="#20344d" opacity=".18"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#ml-ball)" stroke="#165b9e" stroke-width="1.5"/>';
const arrow=(x,y,dx,dy,color,label)=>{if(Math.hypot(dx,dy)<.1)return "";return '<path d="M'+x+' '+y+'l'+dx+' '+dy+'" stroke="'+(color==="red"?"#c73945":"#1467c8")+'" stroke-width="3" marker-end="url(#ml-'+color+')"/><text x="'+(x+dx*.75+7)+'" y="'+(y+dy*.75-7)+'" font-size="13" font-weight="700" fill="'+(color==="red"?"#a82736":"#1457a7")+'">'+label+'</text>';};
const workbench=`<defs>
 <linearGradient id="ml-deck" x2="0" y2="1"><stop stop-color="#d5eeed"/><stop offset="1" stop-color="#8cb4bc"/></linearGradient>
 <linearGradient id="ml-side" x2="0" y2="1"><stop stop-color="#82a6ae"/><stop offset="1" stop-color="#42636d"/></linearGradient>
 <linearGradient id="ml-floor" x2="0" y2="1"><stop stop-color="#f8fbf9"/><stop offset="1" stop-color="#e5eeec"/></linearGradient>
 <linearGradient id="ml-puck" x2="0" y2="1"><stop stop-color="#fff0b7"/><stop offset="1" stop-color="#d69447"/></linearGradient>
 </defs><rect width="640" height="360" rx="14" fill="url(#ml-floor)"/>`;
const plane=(cx,cy,scale,top)=>top?(x,y)=>[cx+scale*x,cy-scale*y]:
 (x,y)=>[cx+scale*(.96*x+.38*y),cy+scale*(.33*x-.58*y)];
const ring=(project,r)=>Array.from({length:97},(_,i)=>{
 const angle=i*Math.PI/48;return project(r*Math.cos(angle),r*Math.sin(angle));
});
const polygon=(points,fill,stroke)=>`<polygon points="${points.map(p=>p.join(",")).join(" ")}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const offset=([x,y],delta)=>[x,y+delta];
const motionText=(x,y,label,size=21,anchor="start",fill="#24444b")=>
 `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" font-weight="650">${label}</text>`;
function puck([x,y],top){
 return `<ellipse cx="${x+3}" cy="${y+5}" rx="13" ry="${top?12:6}" fill="#294950" opacity=".22"/>
 <ellipse cx="${x}" cy="${y+2}" rx="11" ry="${top?11:7}" fill="#a77445" stroke="#624831" stroke-width="1.6"/>
 <ellipse cx="${x}" cy="${y-1}" rx="11" ry="${top?10:7}" fill="url(#ml-puck)" stroke="#624831" stroke-width="1.6"/>
 <ellipse cx="${x-3}" cy="${y-2}" rx="3.5" ry="1.7" fill="#fff4d1" opacity=".8"/>`;
}
export function releaseWindow(r,v){
 return Math.min(2,Math.sqrt(Math.max(0,5.45**2-r**2))/v);
}
export function circleSVG(s,t,release=null,view="spatial"){
 const activeRelease=release!==null&&t>=release?release:null;
 const o=circleState(s.mass,s.radius,s.speed,t,activeRelease),top=view==="top";
 const project=plane(210,174,25,top),origin=project(0,0),position=project(o.x,o.y);
 const half=5.65,corners=[project(-half,half),project(half,half),project(half,-half),project(-half,-half)];
 const supports=top?"":[[half-.4,half-.5],[half-.4,-half+.5],[-half+.4,-half+.5]].map(([x,y])=>{
  const [px,py]=project(x,y);
  return `<path d="M${px-7} ${py+7}h14v30h-14Z" fill="url(#ml-side)" stroke="#55767d" stroke-width="2"/>`;
 }).join("");
 const lips=top?"":polygon([corners[1],corners[2],offset(corners[2],16),offset(corners[1],16)],"url(#ml-side)","#55767d")+
  polygon([corners[2],corners[3],offset(corners[3],16),offset(corners[2],16)],"url(#ml-side)","#55767d");
 const holes=Array.from({length:49},(_,i)=>{
  const [x,y]=project((i%7-3)*1.5,(Math.floor(i/7)-3)*1.5);
  return `<circle cx="${x}" cy="${y}" r="1.4" fill="#5e8a91" opacity=".36"/>`;
 }).join("");
 const endAngle=s.speed/s.radius*(activeRelease??t),arcLength=Math.min(endAngle,Math.PI*1.5);
 const trace=Array.from({length:41},(_,i)=>{
  const angle=endAngle-arcLength*(1-i/40);
  return project(s.radius*Math.cos(angle),s.radius*Math.sin(angle));
 });
 const speedDelta=project(o.vx*.43,o.vy*.43).map((v,i)=>v-origin[i]);
 const forceDelta=project(o.ax/(o.acceleration||1)*1.55,o.ay/(o.acceleration||1)*1.55).map((v,i)=>v-origin[i]);
 const speedLength=Math.hypot(...speedDelta),speedScale=speedLength>42?42/speedLength:1;
 const releasePoint=activeRelease===null?null:circleState(s.mass,s.radius,s.speed,activeRelease);
 const releaseEnd=activeRelease===null?null:circleState(s.mass,s.radius,s.speed,activeRelease+releaseWindow(s.radius,s.speed),activeRelease);
 const cut=releasePoint&&project(releasePoint.x,releasePoint.y),end=releaseEnd&&project(releaseEnd.x,releaseEnd.y);
 const linework=releasePoint?
  `<g data-motion-tangent="true">
   <line x1="${cut[0]}" y1="${cut[1]}" x2="${end[0]}" y2="${end[1]}" stroke="#155aa1" stroke-width="2" stroke-dasharray="5 5"/>
   ${path([cut,position],"#155aa1",3)}
   <circle cx="${cut[0]}" cy="${cut[1]}" r="5" fill="#ecfaff" stroke="#155aa1" stroke-width="2"/>
  </g>`:
  `<g data-motion-tether="true">${path([origin,position],"#f4eacb",5)}${path([origin,position],"#705539",2.2)}</g>`;
 return svg("Puck am Luftkissentisch mit Kreisbahn, Schnur und Bewegungsrichtung",workbench+`
  <ellipse cx="212" cy="310" rx="178" ry="23" fill="#668d92" opacity=".18"/>
  ${supports}${lips}${polygon(corners,"url(#ml-deck)","#587e85")}${holes}
  <polyline points="${ring(project,s.radius).map(p=>p.join(",")).join(" ")}" fill="none" stroke="#3d7280" stroke-width="2" stroke-dasharray="6 5"/>
  ${arcLength?path(trace,"#2f8396",2.8):""}
  ${linework}<circle cx="${origin[0]}" cy="${origin[1]}" r="6.5" fill="#4e6c70" stroke="#e4f5f2" stroke-width="2"/>
  ${puck(position,top)}
  <g data-motion-velocity="true">${arrow(...position,...speedDelta.map(v=>v*speedScale),"blue","v")}</g>
  ${activeRelease===null&&o.force>0?`<g data-motion-force="true">${arrow(...position,...forceDelta,"red","Fz")}</g>`:""}
  <rect x="415" y="87" width="207" height="178" rx="13" fill="#f9fcfa" stroke="#a5c1c1" stroke-width="2"/>
  ${motionText(434,124,activeRelease===null?"Schnur gespannt":"Schnur gelöst")}
  ${motionText(434,165,"Kraft zur Mitte",17)}
  ${motionText(434,195,num(o.force)+" N",25,"start","#992c39")}
  ${motionText(434,237,num(s.speed,1)+" m/s",23,"start","#155aa1")}
  `,640,360);
}
export function coriolisSVG(s,t,view="spatial"){
 const o=coriolisState(s.omega,s.speed,t),top=view==="top";
 const panel=(cx,rot)=>{
  const cy=179,project=plane(cx,cy,top?17:19,top),angle=rot?0:o.angle,frame=rot?"rotating":"inertial";
  const disc=ring(project,6.4),samples=Math.max(2,Math.ceil(t*36));
  const track=Array.from({length:samples},(_,i)=>{
   const p=coriolisState(s.omega,s.speed,t*i/(samples-1))[frame];
   return project(p.x,p.y);
  });
  const spokes=Array.from({length:8},(_,i)=>{
   const a=i*Math.PI/4+angle;
   return path([[cx,cy],project(6.35*Math.cos(a),6.35*Math.sin(a))],"#6d9296",1.4);
  }).join("");
  const p=o[frame];
  return `<g data-motion-camera="${frame}">
   ${motionText(cx,43,rot?"Mitdrehende Kamera":"Ruhende Kamera",21,"middle")}
   <ellipse cx="${cx}" cy="282" rx="119" ry="18" fill="#668d92" opacity=".18"/>
   ${top?"":`<path d="M${cx-39} 217h78v50q-39 22 -78 0Z" fill="url(#ml-side)" stroke="#587e85" stroke-width="2"/>`}
   ${top?"":polygon(disc.map(point=>offset(point,14)),"url(#ml-side)","#587e85")}
   ${polygon(disc,"url(#ml-deck)","#587e85")}${spokes}
   ${path(track,"#165a9b",3.2)}${puck(project(p.x,p.y),top)}
   ${motionText(cx,324,rot?(s.omega===0?"Gerade Bahn":"Scheinbar gebogen"):"Gerade Bahn",20,"middle")}
  </g>`;
 };
 return svg("Zwei Kameras zeigen die Bahn desselben Pucks auf einer drehenden Scheibe",workbench+panel(161,false)+panel(479,true)+'<path d="M320 22V333" stroke="#9fbab8" stroke-dasharray="5 7"/>',640,360);
}
export function projectileSVG(s,t){
 const o=projectileState(s.speed,s.angle,t),scale=Math.min(550/Math.max(1,o.range),235/Math.max(1,o.height)),px=x=>45+x*scale,py=y=>288-y*scale;
 const pts=Array.from({length:81},(_,i)=>{const p=projectileState(s.speed,s.angle,o.flight*i/80);return [px(p.x),py(p.y)];});
 const speed=Math.hypot(o.vx,o.vy),x=px(o.x),y=py(o.y);
 return svg("Parabolische Flugbahn ohne Luftwiderstand",'<text x="20" y="28" font-size="14" font-weight="700">Seitenansicht · g = 9,81 m/s²</text><path d="M20 288H620" stroke="#537b53" stroke-width="3"/>'+path(pts,"#1467c8",2)+ball(x,y)+arrow(x,y,o.vx/(speed||1)*48,-o.vy/(speed||1)*48,"blue","v")+arrow(x,y,0,46,"red","g")+'<text x="24" y="315" font-size="12">Start</text><text x="'+Math.min(560,px(o.range)-10)+'" y="315" font-size="12">Landung</text>');
}
export function renderMechanics(root,{esc,initial,stillHere}){
 const mode=MODES.some(([id])=>id===initial)?initial:"circle";
 const circle=mode==="circle",rotating=mode==="coriolis",hasViews=circle||rotating;
 const name=MODES.find(([id])=>id===mode)[1],m=meta[mode];
 document.title=name+" · Mechaniklabor · Learn";
 let s={...D[mode]},time=0,release=null,view="spatial",playing=false,frame=0,last=0;
 const stop=()=>{playing=false;cancelAnimationFrame(frame);frame=0;};
 const maxTime=()=>{
  if(circle)return release===null?Math.max(3,Math.min(15,2*Math.PI*s.radius/s.speed)):release+releaseWindow(s.radius,s.speed);
  return rotating?3:projectileState(s.speed,s.angle,0).flight;
 };
 const controls=circle?[["speed","Geschwindigkeit",1,10,.5,"m/s"],["mass","Masse",.5,5,.5,"kg"],["radius","Radius",1,5,.5,"m"]]:
  rotating?[["omega","Drehung der Scheibe",-1.5,1.5,.1,"rad/s"],["speed","Puckgeschwindigkeit",.5,2,.1,"m/s"]]:
   [["angle","Abwurfwinkel",5,85,5,"°"],["speed","Startgeschwindigkeit",5,30,1,"m/s"]];
 const control=([k,l,min,max,step,unit])=>
  `<label class="lab-slider">${esc(l)} <strong id="ml-val-${k}">${s[k]} ${unit}</strong>
   <input data-ml-param="${k}" data-unit="${unit}" type="range" min="${min}" max="${max}" step="${step}" value="${s[k]}" aria-valuetext="${s[k]} ${unit}">
  </label>`;
 const legend=circle?
  '<ul class="lab-scene-legend"><li class="lab-legend-line" style="--lab-color:#1467c8">Geschwindigkeit</li><li class="lab-legend-line" style="--lab-color:#c73945">Kraft zur Mitte</li></ul>':
  rotating?'<p class="ml-key">Links beobachtest du von aussen. Rechts dreht die Kamera mit der Scheibe mit.</p>':"";
 root.innerHTML=`
  <a class="back" href="#/trainieren">‹ Training</a><header class="experiment-heading"><h1>Mechaniklabor</h1><p>Versuche mit Kreisbahn, Drehscheibe und Ballwurf</p></header>
  <nav class="ml-nav" aria-label="Versuche im Mechaniklabor">
   ${MODES.map(([id,label])=>`<a class="btn btn--ghost" href="#/physiklabor/${id}"${id===mode?' aria-current="page"':""}>${label}</a>`).join("")}
  </nav>
  <div id="ml-main">
   <h2 class="ml-heading">${name}</h2><p class="ml-question">${m.lead}</p>
   <div class="lab-layout">
    <section class="card lab-stage ml-stage" aria-label="Versuchsaufbau">
     <div id="ml-scene" class="lab-scene"></div>
     ${hasViews?`<div class="row ml-views" aria-label="Ansicht">
      <button class="btn btn--ghost" data-ml-view="spatial" aria-pressed="true">Räumlich</button>
      <button class="btn btn--ghost" data-ml-view="top" aria-pressed="false">Draufsicht</button>
     </div>`:""}
     ${legend}
     <div class="row lab-playback">
      <button class="btn" id="ml-play">Abspielen</button>
      <button class="btn btn--ghost" id="ml-step">+0,25 s</button>
      <button class="btn btn--ghost" id="ml-reset">Zurücksetzen</button>
      ${circle?'<button class="btn btn--ghost" id="ml-release">Schnur lösen</button>':""}
     </div>
     <label class="lab-slider">Modellzeit <strong id="ml-time-label">0 s</strong><input id="ml-time" type="range" min="0" max="${maxTime()}" step=".001" value="0" aria-valuetext="0 s"></label>
     ${circle?'<p id="ml-release-note" class="ml-key" role="status" hidden></p>':""}
     ${control(controls[0])}
    </section>
    <section class="card lab-panel ml-panel">
     <h3>Versuch einstellen</h3>${controls.slice(1).map(control).join("")}
     <div id="ml-stats" class="lab-stats"></div>
     <p class="ml-tip">${m.tip}</p>
    </section>
   </div>
   <details class="ml-explanation"><summary>Was passiert?</summary>
    <p>${m.explain}</p><p class="lab-formula">${m.formula}</p>
    <p class="muted small">${circle?"Der Puck gleitet auf einer horizontalen Fläche. Reibung und Luftwiderstand sind im Modell ausgeschaltet. Die Pfeile zeigen Richtungen.":rotating?"Die gleichförmig drehende Scheibe zeigt einen Wechsel des Bezugssystems.":"Der Ball startet und landet auf derselben Höhe. Die Bahn ist ohne Luftwiderstand berechnet."}</p>
   </details>
   <p><a class="link" href="#/t/prisma-kraefte-bewegung/lernpfad">Zum Lernpaket Kräfte und Bewegung</a></p>
  </div>`;
 const body=root.querySelector("#ml-main"),$=q=>body.querySelector(q);
 const currentRelease=()=>release!==null&&time>=release?release:null;
 function live(){
  if(!stillHere()||!body.isConnected){stop();return;}
  const o=circle?circleState(s.mass,s.radius,s.speed,time,currentRelease()):rotating?coriolisState(s.omega,s.speed,time):projectileState(s.speed,s.angle,time);
  $("#ml-scene").innerHTML=circle?circleSVG(s,time,release,view):rotating?coriolisSVG(s,time,view):projectileSVG(s,time);
  const stats=circle?[["Kraft zur Mitte",num(o.force)+" N"],["Beschleunigung",num(o.acceleration)+" m/s²"],["Umlaufzeit bei gespannter Schnur",num(o.period)+" s"]]:
   rotating?[["Drehwinkel",num(o.angle*180/Math.PI,1)+"°"],["Weg vom Zentrum",num(o.radius)+" m"],["Drehrichtung",s.omega===0?"Stillstand":s.omega>0?"Gegen Uhrzeigersinn":"Im Uhrzeigersinn"]]:
    [["Wurfweite",num(o.range)+" m"],["Max. Höhe",num(o.height)+" m"],["Flugzeit",num(o.flight)+" s"]];
  const rendered=stats.map(([k,v])=>`<div><span>${k}</span><strong>${v}</strong></div>`).join("");
  if($("#ml-stats").innerHTML!==rendered)$("#ml-stats").innerHTML=rendered;
  const timeLabel=num(time)+" s";
  $("#ml-time").value=String(time);$("#ml-time").setAttribute("aria-valuetext",timeLabel);$("#ml-time-label").textContent=timeLabel;
  $("#ml-play").textContent=playing?"Pause":"Abspielen";
  if(circle){
   const note=$("#ml-release-note");
   note.hidden=release===null;
   const message=release===null?"":"Schnur bei "+num(release)+" s gelöst";
   if(note.textContent!==message)note.textContent=message;
   $("#ml-release").disabled=release!==null;
  }
 }
 function tick(stamp){
  if(!playing||!stillHere()||!body.isConnected){stop();return;}
  const dt=last?Math.min(.05,(stamp-last)/1000):0;
  last=stamp;time=Math.min(maxTime(),time+dt);
  if(time>=maxTime())stop();
  live();
  if(playing)frame=requestAnimationFrame(tick);
 }
 function reset(){
  stop();time=0;release=null;$("#ml-time").max=String(maxTime());live();
 }
 $("#ml-play").onclick=()=>{
  if(playing){stop();live();return;}
  if(time>=maxTime())time=0;
  playing=true;last=0;live();frame=requestAnimationFrame(tick);
 };
 $("#ml-step").onclick=()=>{stop();time=Math.min(maxTime(),time+.25);live();};
 $("#ml-reset").onclick=reset;
 $("#ml-release")?.addEventListener("click",()=>{
  release=time;$("#ml-time").max=String(maxTime());live();
 });
 $("#ml-time").oninput=e=>{stop();time=Number(e.target.value);live();};
 body.querySelectorAll("[data-ml-view]").forEach(button=>button.onclick=()=>{
  view=button.dataset.mlView;
  body.querySelectorAll("[data-ml-view]").forEach(other=>other.setAttribute("aria-pressed",String(other===button)));
  live();
 });
 body.querySelectorAll("[data-ml-param]").forEach(el=>el.oninput=()=>{
  const key=el.dataset.mlParam,label=el.value+" "+el.dataset.unit;
  s[key]=Number(el.value);$("#ml-val-"+key).textContent=label;el.setAttribute("aria-valuetext",label);
  reset();
 });
 live();
}
