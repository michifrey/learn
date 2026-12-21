/* Physics Visual Labs: original idealized SI models, no external dependencies. */
const G=9.81, PI=Math.PI,C='#1467c8',R='#bd3944',B='#16816f',O='#d28b23';
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const fmt=x=>Number.isFinite(x)?Number(x.toPrecision(4)).toLocaleString("de-CH"):"–";
const line=(x,y,X,Y,c="#355672",w=2,d="")=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d}" fill="none"/>`;
const txt=(x,y,s,c="#20344d")=>`<text x="${x}" y="${y}" fill="${c}" font-size="15">${s}</text>`;
const dot=(x,y,r=10,c="#1573c6")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#26445e" stroke-width="1"/>`;
const rect=(x,y,w,h,c="#88b8df")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}" stroke="#36546d"/>`;
const arrow=(x,y,X,Y,c="#bd3944",label="")=>Math.hypot(X-x,Y-y)<1?"":line(x,y,X,Y,c,3)+`<path d="M${X} ${Y}l${-10*Math.cos(Math.atan2(Y-y,X-x)-.45)} ${-10*Math.sin(Math.atan2(Y-y,X-x)-.45)}M${X} ${Y}l${-10*Math.cos(Math.atan2(Y-y,X-x)+.45)} ${-10*Math.sin(Math.atan2(Y-y,X-x)+.45)}" stroke="${c}" stroke-width="3"/>`+txt((x+X)/2+4,(y+Y)/2-9,label,c);
const path=(pts,c="#1467c8",w=3)=>`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(2)).join(",")).join(" ")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
const svg=(label,inside)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 340" role="img" aria-label="${label}"><defs><linearGradient id="plbg" x2="0" y2="1"><stop stop-color="#f4f9fd"/><stop offset="1" stop-color="#dcebf6"/></linearGradient><pattern id="plgrid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#9eb7cc" opacity=".22"/></pattern></defs><rect width="640" height="340" rx="14" fill="url(#plbg)"/><rect width="640" height="340" rx="14" fill="url(#plgrid)"/><g font-family="system-ui,sans-serif">${inside}</g></svg>`;
const plot=(curves,xmax,ymin,ymax,xlabel,ylabel,at=null)=>{
 const X=x=>65+530*x/xmax,Y=y=>270-215*(y-ymin)/(ymax-ymin);
 let out=line(65,55,65,270)+line(65,270,595,270)+txt(65,30,ylabel)+txt(465,318,xlabel);
 for(let i=0;i<=4;i++){const y=ymin+(ymax-ymin)*i/4;out+=line(65,Y(y),595,Y(y),"#afc4d5",1,"3 5")+txt(6,Y(y)+5,fmt(y));const x=xmax*i/4;out+=txt(X(x)-7,293,fmt(x));}
 curves.forEach(([f,c,label],i)=>{out+=path(Array.from({length:161},(_,j)=>{let x=xmax*j/160;return [X(x),Y(clamp(f(x),ymin,ymax))]}),c)+txt(85+i*180,50,label,c);if(at!==null)out+=dot(X(clamp(at,0,xmax)),Y(clamp(f(at),ymin,ymax)),6,c);});
 return out;
};
const bars=(data,max,unit)=>data.map(([label,value,c],i)=>{const y=55+i*65;return txt(20,y,label)+rect(200,y-22,Math.max(1,370*Math.abs(value)/Math.max(max,1e-12)),30,c)+txt(205,y+27,fmt(value)+" "+unit);}).join("");
const stat=(label,value,unit="")=>[label,value,unit];

const apparatusBackdrop=`<defs>
 <linearGradient id="pl-glass" x2="0" y2="1"><stop stop-color="#ebf3f5"/><stop offset="1" stop-color="#a9c5cb"/></linearGradient>
 <linearGradient id="pl-metal" x2="0" y2="1"><stop stop-color="#deebec"/><stop offset=".55" stop-color="#92a9ad"/><stop offset="1" stop-color="#526c74"/></linearGradient>
 <linearGradient id="pl-water" x2="0" y2="1"><stop stop-color="#94dae3"/><stop offset="1" stop-color="#14637f"/></linearGradient>
 </defs><rect width="640" height="340" rx="14" fill="#edf4f4"/>`;
const instrumentText=(x,y,label,value)=>`<g fill="#24434c"><text x="${x}" y="${y}" font-size="20" font-weight="600">${label}</text><text x="${x}" y="${y+32}" font-size="27" font-weight="700">${value}</text></g>`;
function pressureScene(depth,overpressure){
 const top=68,bottom=284,y=top+(bottom-top)*depth/10;
 const ticks=Array.from({length:6},(_,i)=>{
  const at=top+(bottom-top)*i/5;
  return line(80,at,108,at,"#648689",2)+`<text x="69" y="${at+6}" font-size="18" text-anchor="end" fill="#26474f">${2*i} m</text>`;
 }).join("");
 return apparatusBackdrop+`
 <ellipse cx="239" cy="293" rx="149" ry="19" fill="#9bbdc2" opacity=".38"/>
 <path d="M108 55H358V276Q358 296 233 296T108 276Z" fill="url(#pl-glass)" stroke="#5a838b" stroke-width="2"/>
 <path d="M113 ${top}H353V275Q353 289 233 289T113 275Z" fill="url(#pl-water)"/>
 <ellipse cx="233" cy="${top}" rx="120" ry="13" fill="#b5e4e8" stroke="#5c9da6" stroke-width="2"/>
 <path d="M127 88V257M341 85V264" fill="none" stroke="#e3ffff" stroke-width="4" opacity=".58"/>
 ${ticks}
 <path d="M233 37V${y}" stroke="#385760" stroke-width="3"/>
 <path d="M248 ${y}H366" stroke="#f6eed5" stroke-width="2" stroke-dasharray="6 5"/>
 <circle data-pressure-probe="true" cx="233" cy="${y}" r="12" fill="#f5c375" stroke="#234a55" stroke-width="3"/>
 <circle cx="233" cy="${y}" r="3.5" fill="#234a55"/>
 <rect x="376" y="84" width="240" height="171" rx="14" fill="#f9fcfb" stroke="#a3c0c4" stroke-width="2"/>
 ${instrumentText(397,118,"Tiefe am Sensor",fmt(depth)+" m")}
 ${instrumentText(397,198,"Überdruck",fmt(overpressure)+" kPa")}
 `;
}

function buoyancyScene({V,fraction,F,W,state}){
 const surface=128,front=172,size=104*Math.cbrt(V/.01);
 const top=fraction<1?surface-size*(1-fraction):surface+(state==="Schwebt"?10:24);
 const bottom=top+size,side=front+size,center=top+size/2;
 const scale=54/Math.max(F,W),buoyancyColor="#075a59",weightColor="#8c3824";
 const block=`M${front} ${top}h${size}l16 -12v${size}l-16 12h-${size}Z`;
 return apparatusBackdrop+`
 <defs>
  <linearGradient id="pl-block" x2="0" y2="1"><stop stop-color="#ffd79b"/><stop offset="1" stop-color="#bb8549"/></linearGradient>
  <clipPath id="pl-block-underwater"><path d="M0 ${surface}H640V340H0Z"/></clipPath>
 </defs>
 <ellipse cx="219" cy="302" rx="183" ry="18" fill="#9bbdc2" opacity=".4"/>
 <path d="M28 68h358l24 -19v229l-24 22H28Z" fill="url(#pl-glass)" stroke="#638690" stroke-width="2"/>
 <path d="M33 ${surface}h348l24 -19v165l-24 21H33Z" fill="url(#pl-water)"/>
 <path d="M33 ${surface}l24 -19h348l-24 19Z" fill="#b5e4e8" stroke="#629eaa" stroke-width="2"/>
 <path d="M386 68l24 -19H52L28 68" fill="none" stroke="#617f87" stroke-width="2"/>
 <path d="M44 78V283M374 78V283" fill="none" stroke="#ecffff" stroke-width="4" opacity=".5"/>
 <g data-buoyancy-body="${top}" stroke="#644b37" stroke-width="2">
  <path d="${block}" fill="url(#pl-block)"/>
  <path d="M${front} ${top}l16 -12h${size}l-16 12Z" fill="#f8dda9"/>
  <path d="M${side} ${top}l16 -12v${size}l-16 12Z" fill="#ad7645"/>
  <path d="${block}" fill="#196b83" fill-opacity=".4" clip-path="url(#pl-block-underwater)" data-submerged="${bottom-Math.max(surface,top)}"/>
 </g>
 <path d="M33 ${surface}H381" stroke="#edfbfb" stroke-width="1.8" opacity=".8"/>
 <g data-force="buoyancy">${line(145,center,145,center-F*scale,"#effafa",7)}${arrow(145,center,145,center-F*scale,buoyancyColor)}</g>
 <g data-force="weight">${line(344,center,344,center+W*scale,"#effafa",7)}${arrow(344,center,344,center+W*scale,weightColor)}</g>
 <rect x="425" y="47" width="191" height="246" rx="14" fill="#f9fcfb" stroke="#a3c0c4" stroke-width="2"/>
 ${instrumentText(446,82,state,fmt(fraction*100)+" %")}
 <text x="446" y="137" fill="#35545a" font-size="17">eingetaucht</text>
 <text x="446" y="181" fill="${buoyancyColor}" font-size="20" font-weight="650">↑ Auftrieb</text>
 <text x="446" y="207" fill="${buoyancyColor}" font-size="23" font-weight="700">${fmt(F)} N</text>
 <text x="446" y="247" fill="${weightColor}" font-size="20" font-weight="650">↓ Gewichtskraft</text>
 <text x="446" y="273" fill="${weightColor}" font-size="23" font-weight="700">${fmt(W)} N</text>
 `;
}

function flowScene({A1,A2,v1,v2,dp,t}){
 const center=173,half1=65*Math.sqrt(A1/.1),half2=65*Math.sqrt(A2/.1);
 const pipe=(h1,h2)=>`M35 ${center-h1}H223L392 ${center-h2}H605V${center+h2}H392L223 ${center+h1}H35Z`;
 const scale=20/Math.max(1,Math.max(v1,v2)/6);
 const markers=(start,v,section)=>
  `<g data-flow="${section}">${Array.from({length:4},(_,i)=>dot(start+(i*40+t*v*scale)%160,center,4.4,"#e4fafb")).join("")}</g>`;
 const station=(x,n,v)=>`<g fill="#24434c" text-anchor="middle">
  <rect x="${x-72}" y="19" width="144" height="68" rx="10" fill="#f8fbfb" stroke="#a3c0c4" stroke-width="2"/>
  <text x="${x}" y="44" font-size="19" font-weight="650">Messstelle ${n}</text>
  <text x="${x}" y="72" font-size="25" font-weight="700">${fmt(v)} m/s</text>
 </g>`;
 const trend=dp<0?"tiefer":dp>0?"höher":"gleich";
 return apparatusBackdrop+`
 <defs>
  <linearGradient id="pl-flow" x2="0" y2="1"><stop stop-color="#39869a"/><stop offset=".47" stop-color="#7bc9d7"/><stop offset="1" stop-color="#155a73"/></linearGradient>
 </defs>
 <ellipse cx="320" cy="247" rx="278" ry="25" fill="#8cabb1" opacity=".28"/>
 <path d="${pipe(half1+7,half2+7)}" fill="url(#pl-glass)" stroke="#547d88" stroke-width="2"/>
 <path d="${pipe(half1,half2)}" fill="url(#pl-flow)" stroke="#2e6d80" stroke-width="2" data-pipe-outlet="${half2}"/>
 <path d="M49 ${center-half1+5}H223L392 ${center-half2+5}H585" stroke="#d4fbff" stroke-width="3" opacity=".68" fill="none"/>
 <ellipse cx="35" cy="${center}" rx="9" ry="${half1+7}" fill="#c0dee3" fill-opacity=".56" stroke="#527886" stroke-width="2"/>
 <ellipse cx="605" cy="${center}" rx="9" ry="${half2+7}" fill="#b0d6de" fill-opacity=".55" stroke="#527886" stroke-width="2"/>
 <path d="M137 87V${center-half1}M498 87V${center-half2}" stroke="#4d6c74" stroke-width="3"/>
 <circle cx="137" cy="${center-half1}" r="5" fill="#ffd287" stroke="#304c58" stroke-width="2"/>
 <circle cx="498" cy="${center-half2}" r="5" fill="#ffd287" stroke="#304c58" stroke-width="2"/>
 ${markers(53,v1,"inlet")}${markers(414,v2,"outlet")}
 <path d="M277 ${center}h78m-13 -8l13 8-13 8" fill="none" stroke="#f5fcfc" stroke-width="3" stroke-linejoin="round"/>
 ${station(137,1,v1)}${station(498,2,v2)}
 <rect x="124" y="266" width="392" height="56" rx="11" fill="#f8fbfb" stroke="#a3c0c4" stroke-width="2"/>
 <g fill="#24434c" text-anchor="middle">
  <text x="320" y="290" font-size="22" font-weight="700">p₂ − p₁ = ${fmt(dp)} kPa</text>
  <text x="320" y="312" font-size="17" font-weight="600">Druck bei Messstelle 2 ${trend}</text>
 </g>
 `;
}

export function inductionAt({N,B,A,f},time){
 const angle=2*PI*((f*time)%1);
 const maxFlux=B*A;
 const peakVoltage=N*maxFlux*2*PI*f;
 const cleanZero=value=>Math.abs(value)<1e-12?0:value;
 return {
  angle,area:A,maxFlux,peakVoltage,
  flux:maxFlux*cleanZero(Math.cos(angle)),
  voltage:peakVoltage*cleanZero(Math.sin(angle))
 };
}

const drag=(m,k,t)=>{if(k===0)return {v:G*t,x:G*t*t/2,terminal:null};const vt=Math.sqrt(m*G/k),q=G*t/vt;return {v:vt*Math.tanh(q),x:vt*vt/G*Math.log(Math.cosh(q)),terminal:vt}};
const impact=(m1,m2,u1,u2,e)=>({v1:(m1*u1+m2*u2-m2*e*(u1-u2))/(m1+m2),v2:(m1*u1+m2*u2+m1*e*(u1-u2))/(m1+m2)});
const circuit=(U,r1,r2,parallel,closed=true)=>{const req=parallel?1/(1/r1+1/r2):r1+r2,I=closed?U/req:0;return {req,I,i1:parallel?(closed?U/r1:0):I,i2:parallel?(closed?U/r2:0):I,P:U*I}};
const wave=(x,t,f,v)=>Math.sin(2*PI*f*(t-x/v));
const colour=w=>{let r=0,g=0,b=0;if(w<440){r=(440-w)/60;b=1}else if(w<490){g=(w-440)/50;b=1}else if(w<510){g=1;b=(510-w)/20}else if(w<580){r=(w-510)/70;g=1}else if(w<645){r=1;g=(645-w)/65}else r=1;return `rgb(${[r,g,b].map(x=>Math.round(255*clamp(x,0,1))).join(",")})`};
const wire=(U,i,parallel=false,closed=true,t=0,q=null)=>{
 let s=line(100,265,100,185)+line(100,150,100,75)+line(83,150,117,150,R,4)+line(90,185,110,185,R,4)+txt(123,151,"+",R)+txt(123,190,"−")+txt(20,170,fmt(U)+" V")+line(540,75,540,265)+line(540,265,100,265);
 const resistor=(x,y,label)=>rect(x,y-15,100,30,"#e9b65a")+txt(x+36,y-23,label);
 if(q&&parallel){
  s+=line(100,75,250,75)+resistor(250,75,"R₁")+line(350,75,540,75)+line(190,75,190,170)+line(190,170,250,170)+resistor(250,170,"R₂")+line(350,170,440,170)+line(440,170,440,75)+dot(190,75,4)+dot(440,75,4);
  if(i>0){
   const L=v=>20+40*v/i;
   s+='<g data-branch="r1">'+arrow(365,75,365+L(q.i1),75,C)+'</g><g data-branch="r2">'+arrow(365,170,365+L(q.i2),170,B)+'</g>';
  }
  s+=txt(230,111,"I₁ = "+fmt(q.i1)+" A",C)+txt(230,206,"I₂ = "+fmt(q.i2)+" A",B);
 }else if(q){
  s+=line(100,75,190,75)+resistor(190,75,"R₁")+line(290,75,340,75)+resistor(340,75,"R₂")+line(440,75,540,75);
  if(i>0)s+='<g data-branch="r1">'+arrow(145,75,180,75,C)+'</g><g data-branch="r2">'+arrow(300,75,335,75,C)+'</g>';
  s+=txt(185,112,"I₁ = "+fmt(q.i1)+" A")+txt(335,112,"I₂ = "+fmt(q.i2)+" A");
 }else{
  s+=line(100,75,240,75)+resistor(240,75,"R")+line(340,75,465,75)+line(520,75,540,75)+dot(465,75,3)+dot(520,75,3)+line(465,75,520,closed?75:48,R,3)+txt(445,112,closed?"Geschlossen":"Offen");
 }
 if(i>0){s+=arrow(200,285,150,285,C,"I");s+='<g data-current="conventional">';for(let j=0;j<7;j++){const x=520-((j*60+t*70)%400);s+=dot(x,265,5,C)}s+="</g>";}
 return s+txt(185,315,"Konventionelle Stromrichtung: "+fmt(i)+" A");
};
function newtonBench(force,mass,distance,speed){
 const camera=Math.max(0,distance-56),position=50+(distance-camera)*7;
 const label=(x,y,value,fill="#254650",size=20)=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="650">${value}</text>`;
 const arrowLength=force?19+2*force:0;
 const ticks=Array.from({length:8},(_,i)=>{
  const mark=(Math.ceil(camera/10)+i)*10,x=50+(mark-camera)*7;
  return x>584?"":line(x,271,x,281,"#546f76",1.8)+label(x-7,301,mark+"", "#345961",15);
 }).join("");
 const forcePair=force?
  `<g data-force="on-a">${arrow(216,97,216-arrowLength,97,"#a96127")}</g>
   <g data-force="on-b">${arrow(407,97,407+arrowLength,97,"#a53342")}</g>`:"";
 return apparatusBackdrop+`
  <rect x="24" y="18" width="592" height="120" rx="14" fill="#f9fcfb" stroke="#aac4c6" stroke-width="1.6"/>
  ${label(43,46,"Kraft und Gegenkraft")}
  <rect x="216" y="65" width="92" height="46" rx="8" fill="#e6bd8d" stroke="#98774f" stroke-width="2"/>
  <rect x="315" y="65" width="92" height="46" rx="8" fill="#b6d8dd" stroke="#557e8b" stroke-width="2"/>
  ${label(227,96,"Geber A","#64421f",17)}${label(328,96,"Wagen B","#2a5261",17)}
  ${forcePair}
  ${label(45,119,fmt(force)+" N auf A","#864e23",17)}
  ${label(507,119,fmt(force)+" N auf B","#912f3c",17)}
  ${label(32,166,"Der Wagen auf der Schiene")}
  <ellipse cx="319" cy="281" rx="286" ry="12" fill="#9ebabc" opacity=".25"/>
  <path d="M30 251H599l-14 21H43Z" fill="url(#pl-metal)" stroke="#55737b" stroke-width="2"/>
  <path d="M40 254H589M49 266H577" fill="none" stroke="#e6f1ef" stroke-width="3"/>
  ${ticks}${label(585,301,"m","#345961",15)}
  <g transform="translate(${position} 0)" data-newton-wagon="${position}" data-newton-distance="${distance}">
   <ellipse cx="44" cy="252" rx="50" ry="6" fill="#355865" opacity=".24"/>
   <path d="M0 213l14 -11h80l-12 11Z" fill="#cee7e5" stroke="#456e77" stroke-width="2"/>
   <path d="M82 213l12 -11v34l-12 12Z" fill="#527b87" stroke="#456e77" stroke-width="2"/>
   <rect x="0" y="213" width="82" height="35" rx="6" fill="#89b7c0" stroke="#456e77" stroke-width="2"/>
   <circle cx="19" cy="248" r="9" fill="#273f46" stroke="#668a91" stroke-width="2"/>
   <circle cx="63" cy="248" r="9" fill="#273f46" stroke="#668a91" stroke-width="2"/>
   ${label(16,236,fmt(mass)+" kg","#254650",16)}
  </g>
  ${arrow(position+23,194,position+23+arrowLength,194,"#a53342","")}
  ${label(32,325,"Weg "+fmt(distance)+" m","#264a54",20)}
  ${label(358,325,"Tempo "+fmt(speed)+" m/s","#264a54",20)}
 `;
}
export const LABS=[
{"id":"newton","group":"Mechanik","name":"Newtonsche Gesetze und Trägheit","params":[{"key":"m","label":"Masse","min":1,"max":10,"step":1,"value":4,"unit":"kg"},{"key":"F","label":"Äussere Kraft","min":0,"max":30,"step":1,"value":12,"unit":"N"},{"key":"v","label":"Startgeschwindigkeit","min":0,"max":5,"step":0.5,"value":1,"unit":"m/s"}],"duration":6,"formula":"ΣF = m · a; v = v₀ + at; F₁₂ = −F₂₁","explain":"Ohne resultierende Kraft bleibt die Geschwindigkeit konstant. Eine Kraft ändert die Bewegung; Gegenkräfte wirken auf verschiedene Körper.","limit":"Reibungsfreie horizontale Bewegung von B, konstante Kraft. Oben separate schematische Wechselwirkung mit dem Kraftgeber A; dessen Bewegung wird nicht berechnet.","experiment":"Setze F auf null und ändere die Masse. Ändert sich die Geschwindigkeit?","answer":"Nein. Ohne resultierende Kraft bleibt v konstant; bei gleicher Kraft halbiert doppelte Masse die Beschleunigung.","solve":function solve(s,t){
 const a=s.F/s.m,v=s.v+a*t,x=s.v*t+a*t*t/2;
 return {stats:[stat("Beschleunigung",a,"m/s²"),stat("Geschwindigkeit",v,"m/s"),stat("Weg",x,"m"),stat("Gegenkraft auf A",-s.F,"N")],scene:()=>newtonBench(s.F,s.m,x,v)};
}},
{"id":"centrifugal","group":"Mechanik","name":"Zentrifugalkraft","params":[{"key":"m","label":"Masse","min":1,"max":10,"step":1,"value":3,"unit":"kg"},{"key":"r","label":"Radius","min":0.5,"max":5,"step":0.5,"value":2,"unit":"m"},{"key":"w","label":"Winkelgeschwindigkeit","min":0,"max":3,"step":0.1,"value":1.5,"unit":"rad/s"}],"duration":8,"formula":"Fzf = mω²r; Fz = mω²r","explain":"Im mitrotierenden System wirkt die Zentrifugalkraft als Scheinkraft nach aussen. Im Inertialsystem ist nur die reale resultierende Zentripetalkraft nach innen nötig.","limit":"Gleichförmige Rotation; Körper ruht relativ zur Scheibe. Im Inertialsystem wirkt die reale radiale Kraft, im mitrotierenden System zusätzlich die Scheinkraft. Pfeile schematisch.","experiment":"Verdopple ω. Was passiert mit der Kraft?","answer":"Sie vervierfacht sich.","solve":function solve(s,t){
 const f=s.m*s.w*s.w*s.r,rad=34+9*s.r,ang=s.w*t;
 const panel=(cx,angle,rotating)=>{
  const cy=155,ux=Math.cos(angle),uy=Math.sin(angle),x=cx+rad*ux,y=cy+rad*uy,L=49;
  const disc='<circle cx="'+cx+'" cy="'+cy+'" r="'+rad+'" fill="#b9d5ea" stroke="#355672"/>';
  let scene='<g data-frame="'+(rotating?'rotating':'inertial')+'">'+disc+line(cx,cy,x,y,"#6d8fa7",2,"4 4")+dot(cx,cy,4)+ '<g data-body="true">'+dot(x,y,10)+'</g>';
  if(f>0){
   scene+='<g data-force="centripetal">'+arrow(x,y,x-L*ux,y-L*uy,R)+'</g>';
   if(rotating)scene+='<g data-force="centrifugal">'+arrow(x,y,x+L*ux,y+L*uy,O)+'</g>';
  }
  return scene+'</g>';
 };
 return {stats:[stat("Zentrifugalkraft (rotierend)",f,"N"),stat("Zentripetalkraft",f,"N"),stat("Bahngeschwindigkeit (inertial)",s.w*s.r,"m/s"),stat("Relativgeschwindigkeit (rotierend)",0,"m/s")],scene:txt(20,28,"Inertialsystem (von aussen)")+txt(340,28,"Mitrotierendes System")+line(320,42,320,280,"#afc4d5",1,"4 5")+panel(160,ang,false)+panel(480,0,true)+txt(24,263,"Körper bewegt sich auf der Kreisbahn")+txt(344,263,"Körper bleibt relativ zur Scheibe in Ruhe")+txt(24,290,"Rot: reale Kraft nach innen",R)+txt(344,290,"Orange: Scheinkraft nach aussen",O)+txt(24,318,"Kraftpfeile schematisch; gleiche Modellzeit in beiden Ansichten.")};
}},
{"id":"friction","group":"Mechanik","name":"Reibung, Haftung und Bremsweg","params":[{"key":"m","label":"Masse","min":1,"max":10,"step":1,"value":5,"unit":"kg"},{"key":"mu","label":"Haftreibungszahl","min":0.1,"max":0.9,"step":0.05,"value":0.5,"unit":""},{"key":"F","label":"Zugkraft","min":0,"max":100,"step":1,"value":20,"unit":"N"},{"key":"v","label":"Brems-Starttempo","min":1,"max":30,"step":1,"value":15,"unit":"m/s"}],"duration":6,"formula":"FHaft,max = μs mg; μk = 0,8 μs; sB = v₀²/(2 μk g)","explain":"Haftreibung passt sich bis zur Grenze an. Beim Gleiten wirkt Gleitreibung entgegen der Bewegung. Bremsweg wächst quadratisch mit dem Tempo.","limit":"Ebene, konstante Reibung; Gleitreibungszahl als Modell 0,8 × Haftreibungszahl; ohne Reaktionsweg, kein reales Fahrzeugmodell. Gezeigt werden die ersten 6 s der Bremsung; sie kann länger dauern.","experiment":"Verdopple die Brems-Startgeschwindigkeit.","answer":"Der ideale Bremsweg vervierfacht sich.","solve":function solve(s,t){const h=s.mu*s.m*G,k=.8*h,slip=s.F>h,a=slip?(s.F-k)/s.m:0,b=.8*s.mu*G,u=Math.min(t,s.v/b),x=s.v*u-b*u*u/2,d=s.v*s.v/(2*b);return {stats:[stat("Haftgrenze",h,"N"),stat("Reibung beim Ziehen",slip?k:s.F,"N"),stat("Beschleunigung beim Ziehen",a,"m/s²"),stat("Bremsweg",d,"m"),stat("Bremstempo",Math.max(0,s.v-b*t),"m/s"),stat("Zeit bis Stillstand",s.v/b,"s")],scene:txt(20,35,slip?"Kraftbilanz: gleitet":"Kraftbilanz: haftet")+rect(265,65,100,65)+line(20,135,620,135)+arrow(365,95,365+Math.min(130,s.F*1.3),95,C,"Zug")+arrow(265,95,265-Math.min(130,(slip?k:s.F)*1.3),95,R,"Reibung")+txt(20,185,"Separater Bremsversuch")+line(40,260,600,260)+rect(45+480*x/d,205,65,45)+txt(20,305,"Bremsstrecke: "+fmt(x)+" / "+fmt(d)+" m")}}},
{"id":"drag","group":"Mechanik","name":"Freier Fall mit Luftwiderstand","params":[{"key":"m","label":"Masse","min":0.5,"max":10,"step":0.5,"value":2,"unit":"kg"},{"key":"k","label":"Quadratischer Widerstandskoeffizient","min":0,"max":0.5,"step":0.025,"value":0.15,"unit":"kg/m"}],"duration":8,"formula":"F = mg − kv²; v∞ = √(mg/k)","explain":"Mit steigender Fallgeschwindigkeit wächst der Widerstand. Bei Kräftegleichgewicht bleibt die Fallgeschwindigkeit konstant.","limit":"Start aus Ruhe, konstantes g und k, Fall ohne Boden; k=0 entspricht Vakuum.","experiment":"Erhöhe den Widerstand und vergleiche mit der Vakuumkurve.","answer":"Die Endgeschwindigkeit sinkt; der Körper fällt langsamer als im Vakuum.","solve":function solve(s,t){const a=drag(s.m,s.k,t);return {stats:[stat("Falltempo",a.v,"m/s"),stat("Fallstrecke",a.x,"m"),stat("Endgeschwindigkeit",a.terminal??"Keine endliche","m/s"),stat("Luftwiderstand",s.k*a.v*a.v,"N")],scene:plot([[x=>G*x,C,"Vakuum"],[x=>drag(s.m,s.k,x).v,R,"Mit Luft"]],8,0,80,"Zeit (s)","Geschwindigkeit (m/s)",t)}}},
{"id":"pendulum","group":"Mechanik","name":"Pendel und Resonanz","params":[{"key":"L","label":"Pendellänge","min":0.5,"max":3,"step":0.1,"value":1,"unit":"m"},{"key":"f","label":"Anregungsfrequenz","min":0.1,"max":1.5,"step":0.05,"value":0.5,"unit":"Hz"},{"key":"z","label":"Dämpfungsgrad","min":0.05,"max":0.5,"step":0.05,"value":0.15,"unit":""}],"duration":12,"formula":"f₀ = √(g/L)/(2π); A/Astat = 1/√((1−r²)²+(2ζr)²)","explain":"Die Eigenfrequenz hängt von der Länge ab. Eine periodische Anregung nahe der Eigenfrequenz kann die Amplitude stark erhöhen.","limit":"Kleinwinkelnäherung, stationäre lineare erzwungene Schwingung, keine Einschwingphase; statische Winkelauslenkung 1°.","experiment":"Stelle die Anregung nahe der Eigenfrequenz ein.","answer":"Die Amplitude steigt; Dämpfung begrenzt die Resonanz.","solve":function solve(s,t){const f0=Math.sqrt(G/s.L)/(2*PI),r=s.f/f0,A=1/Math.hypot(1-r*r,2*s.z*r),phase=Math.atan2(2*s.z*r,1-r*r),ang=A*PI/180*Math.sin(2*PI*s.f*t-phase),len=130+s.L*25,x=320+len*Math.sin(ang),y=50+len*Math.cos(ang);return {stats:[stat("Eigenfrequenz",f0,"Hz"),stat("Eigenperiode",1/f0,"s"),stat("Winkelamplitude",A,"°"),stat("Momentaner Winkel",ang*180/PI,"°")],scene:line(220,50,420,50)+line(320,50,320,290,"#7896ad",1,"4 4")+line(320,50,x,y)+dot(x,y,20)+dot(320,50,5)+txt(20,30,"Stationäre angeregte Pendelschwingung")+txt(20,315,"Amplitude: "+fmt(A)+"°")}}},
{"id":"collision","group":"Mechanik","name":"Impuls und Kollisionen","params":[{"key":"m1","label":"Masse A","min":1,"max":8,"step":1,"value":3,"unit":"kg"},{"key":"m2","label":"Masse B","min":1,"max":8,"step":1,"value":2,"unit":"kg"},{"key":"u1","label":"Tempo A vor Stoss","min":1,"max":8,"step":0.5,"value":4,"unit":"m/s"},{"key":"u2","label":"Tempo B vor Stoss","min":-4,"max":0,"step":0.5,"value":-1,"unit":"m/s"},{"key":"e","label":"Stosszahl","min":0,"max":1,"step":0.1,"value":1,"unit":""}],"duration":4,"formula":"p = m₁v₁ + m₂v₂; v₂′−v₁′ = e(v₁−v₂)","explain":"Der Gesamtimpuls bleibt beim isolierten Stoss erhalten. Bei e=1 bleibt auch kinetische Energie erhalten; bei e&lt;1 wird ein Teil umgewandelt.","limit":"Eindimensionaler idealer momentaner Stoss bei t=2 s; Darstellung normiert, keine Verformungsberechnung.","experiment":"Setze e auf 0 und danach auf 1.","answer":"Bei e=0 haben beide nach dem Stoss dieselbe Geschwindigkeit; bei e=1 bleibt kinetische Energie erhalten.","solve":function solve(s,t){const {v1,v2}=impact(s.m1,s.m2,s.u1,s.u2,s.e),p0=s.m1*s.u1+s.m2*s.u2,E0=(s.m1*s.u1*s.u1+s.m2*s.u2*s.u2)/2,E1=(s.m1*v1*v1+s.m2*v2*v2)/2,k=12,x1=300+k*(t<2?s.u1*(t-2):v1*(t-2)),x2=340+k*(t<2?s.u2*(t-2):v2*(t-2));return {stats:[stat("Impuls vorher",p0,"kg·m/s"),stat("Impuls nachher",s.m1*v1+s.m2*v2,"kg·m/s"),stat("vA nachher",v1,"m/s"),stat("vB nachher",v2,"m/s"),stat("Energie umgewandelt",Math.max(0,E0-E1),"J")],scene:line(20,240,620,240)+rect(x1-20,160,40,65,C)+rect(x2-20,160,40,65,O)+txt(x1-8,150,"A")+txt(x2-8,150,"B")+txt(20,35,t<2?"Vor dem Stoss":"Nach dem Stoss")+txt(20,300,"Impuls vorher = Impuls nachher")}}},
{"id":"lever","group":"Mechanik","name":"Hebel und Drehmoment","params":[{"key":"F1","label":"Kraft links","min":0,"max":100,"step":5,"value":40,"unit":"N"},{"key":"r1","label":"Hebelarm links","min":0.5,"max":3,"step":0.1,"value":1.5,"unit":"m"},{"key":"F2","label":"Kraft rechts","min":0,"max":100,"step":5,"value":60,"unit":"N"},{"key":"r2","label":"Hebelarm rechts","min":0.5,"max":3,"step":0.1,"value":1,"unit":"m"}],"duration":0,"formula":"M = F · r; Mnetto = F₂r₂ − F₁r₁ (Uhrzeigersinn positiv)","explain":"Ein längerer Hebelarm vergrössert das Drehmoment. Gleichgewicht besteht bei gleich grossen entgegengesetzten Momenten.","limit":"Statischer masseloser Hebel, senkrechte Kräfte, reibungsfreies Lager; keine dynamische Rotation.","experiment":"Halbiere links die Kraft und verdopple den Hebelarm.","answer":"Das linke Drehmoment bleibt gleich.","solve":function solve(s){const l=s.F1*s.r1,r=s.F2*s.r2,x=320-80*s.r1,X=320+80*s.r2;return {stats:[stat("Moment links",l,"N·m"),stat("Moment rechts",r,"N·m"),stat("Nettomoment",r-l,"N·m"),stat("Zustand",Math.abs(r-l)<1e-8?"Gleichgewicht":r>l?"Rechts überwiegt":"Links überwiegt")],scene:line(60,165,580,165,"#3e5a72",12)+`<path d="M320 168L275 245H365Z" fill="#8099ae"/>`+arrow(x,165-s.F1,x,165,R,"F₁")+arrow(X,165-s.F2,X,165,R,"F₂")+txt(x,205,fmt(s.r1)+" m")+txt(X-30,205,fmt(s.r2)+" m")+txt(20,300,"Statische Momentenbilanz")}}},
{"id":"energy","group":"Mechanik","name":"Energieerhaltung","params":[{"key":"m","label":"Masse","min":1,"max":10,"step":1,"value":3,"unit":"kg"},{"key":"h","label":"Starthöhe","min":1,"max":20,"step":1,"value":10,"unit":"m"}],"duration":4,"formula":"Epot = mgh; Ekin = ½mv²; Egesamt = konstant","explain":"Beim Fall wird Lageenergie in Bewegungsenergie umgewandelt. Im idealen System bleibt die Summe konstant.","limit":"Fall aus Ruhe ohne Widerstand bis zum Boden; nach Erreichen nur Zustand unmittelbar vor Aufprall.","experiment":"Ändere die Masse. Wie ändert sich die Aufprallgeschwindigkeit?","answer":"Sie bleibt bei gleicher Höhe gleich; die Energien wachsen proportional zur Masse.","solve":function solve(s,t){const u=Math.min(t,Math.sqrt(2*s.h/G)),h=Math.max(0,s.h-G*u*u/2),ep=s.m*G*h,ek=s.m*(G*u)**2/2,E=s.m*G*s.h;return {stats:[stat("Lageenergie",ep,"J"),stat("Bewegungsenergie",ek,"J"),stat("Gesamtenergie",E,"J"),stat("Tempo",G*u,"m/s")],scene:bars([["Lageenergie",ep,C],["Bewegungsenergie",ek,R],["Gesamtenergie",E,B]],E,"J")+txt(20,310,"Höhe: "+fmt(h)+" m")}}},
{"id":"circuit","group":"Elektrizität und Magnetismus","name":"Elektrische Stromkreise","params":[{"key":"U","label":"Quellspannung","min":0,"max":12,"step":0.5,"value":6,"unit":"V"},{"key":"R","label":"Widerstand","min":1,"max":100,"step":1,"value":12,"unit":"Ω"},{"key":"closed","label":"Schalter: 0 offen / 1 geschlossen","min":0,"max":1,"step":1,"value":1,"unit":""}],"duration":6,"formula":"I = U/R (geschlossen); I = 0 (offen)","explain":"Ein geschlossener Stromkreis ermöglicht einen Strom durch den Widerstand. Ein geöffneter Schalter unterbricht ihn.","limit":"Ideale Gleichspannungsquelle und ohmscher Widerstand; keine realen Versuche mit Netzspannung.","experiment":"Öffne den Schalter bei unveränderter Spannung.","answer":"Der Strom und die Leistung am Widerstand werden null.","solve":function solve(s,t){const I=s.closed?s.U/s.R:0;return {stats:[stat("Strom",I,"A"),stat("Leistung",s.U*I,"W")],scene:wire(s.U,I,false,!!s.closed,t)}}},
{"id":"ohm","group":"Elektrizität und Magnetismus","name":"Ohmsches Gesetz","params":[{"key":"U","label":"Spannung","min":0,"max":12,"step":0.5,"value":6,"unit":"V"},{"key":"R","label":"Widerstand","min":1,"max":50,"step":1,"value":10,"unit":"Ω"}],"duration":0,"formula":"U = RI; P = UI","explain":"Bei konstantem ohmschem Widerstand wächst der Strom proportional zur Spannung.","limit":"Konstanter temperaturunabhängiger Widerstand, ideale Gleichspannung.","experiment":"Verdopple R bei gleicher Spannung.","answer":"Der Strom halbiert sich.","solve":function solve(s){return {stats:[stat("Strom",s.U/s.R,"A"),stat("Leistung",s.U*s.U/s.R,"W")],scene:plot([[x=>x/s.R,C,"Kennlinie"]],12,0,12/s.R,"Spannung (V)","Strom (A)",s.U)}}},
{"id":"series","group":"Elektrizität und Magnetismus","name":"Reihen- und Parallelschaltung","params":[{"key":"U","label":"Spannung","min":0,"max":12,"step":0.5,"value":6,"unit":"V"},{"key":"r1","label":"Widerstand R₁","min":1,"max":50,"step":1,"value":10,"unit":"Ω"},{"key":"r2","label":"Widerstand R₂","min":1,"max":50,"step":1,"value":20,"unit":"Ω"},{"key":"parallel","label":"Schaltung: 0 Reihe / 1 parallel","min":0,"max":1,"step":1,"value":1,"unit":""}],"duration":0,"formula":"Reihe: Rges = R₁+R₂; parallel: 1/Rges = 1/R₁+1/R₂","explain":"In Reihe fliesst derselbe Strom durch beide Widerstände. Parallel liegt an beiden dieselbe Spannung; Teilströme addieren sich.","limit":"Ideale Gleichspannungsquelle, zwei ohmsche Widerstände.","experiment":"Wechsle bei gleichen Widerständen von Reihe zu parallel.","answer":"Der Gesamtwiderstand sinkt; der Gesamtstrom steigt.","solve":function solve(s){const q=circuit(s.U,s.r1,s.r2,!!s.parallel);let scene=wire(s.U,q.I,!!s.parallel,true,0,q);return {stats:[stat("Gesamtwiderstand",q.req,"Ω"),stat("Gesamtstrom",q.I,"A"),stat("Strom R₁",q.i1,"A"),stat("Strom R₂",q.i2,"A"),stat("Spannung R₁",q.i1*s.r1,"V"),stat("Spannung R₂",q.i2*s.r2,"V")],scene}}},
{"id":"magnetic","group":"Elektrizität und Magnetismus","name":"Magnetfelder","params":[{"key":"I","label":"Strom (Vorzeichen = Richtung)","min":-10,"max":10,"step":0.5,"value":5,"unit":"A"},{"key":"r","label":"Abstand vom Leiter","min":0.01,"max":0.2,"step":0.01,"value":0.05,"unit":"m"}],"duration":0,"formula":"B = μ₀I/(2πr); |B| = μ₀|I|/(2πr)","explain":"Um einen geraden stromdurchflossenen Leiter verlaufen Magnetfeldlinien kreisförmig. Die Stromrichtung bestimmt die Umlaufrichtung.","limit":"Unendlich langer gerader Leiter, Luft als Vakuumnäherung; Feldlinien symbolisch.","experiment":"Kehre das Vorzeichen des Stroms um.","answer":"Die Feldrichtung kehrt um; der Betrag bleibt gleich.","solve":function solve(s){const field=2e-7*Math.abs(s.I)/s.r;let scene=dot(320,170,22,"#d28b23")+txt(312,176,s.I>0?"•":s.I<0?"×":"0")+txt(20,30,"Querschnitt des Leiters · • heraus / × hinein");if(s.I!==0)for(let r=45;r<=135;r+=30){scene+=`<circle cx="320" cy="170" r="${r}" fill="none" stroke="${C}" stroke-width="2"/>`+arrow(320+r,170,320+r,170-(s.I>0?25:-25),C,"")}return {stats:[stat("Feldbetrag",field*1e6,"µT"),stat("Richtung",s.I>0?"Gegen Uhrzeiger":s.I<0?"Im Uhrzeiger":"Kein Feld")],scene:scene+line(320,170,320+25+s.r*600,170,"#36546d",1,"3 4")+dot(320+25+s.r*600,170,5,O)+txt(20,320,"Messabstand: "+fmt(s.r)+" m")}}},
{"id":"induction","group":"Elektrizität und Magnetismus","name":"Elektromagnetische Induktion","params":[{"key":"N","label":"Windungen","min":10,"max":200,"step":10,"value":100,"unit":""},{"key":"B","label":"Magnetfeld","min":0.05,"max":1,"step":0.05,"value":0.3,"unit":"T"},{"key":"A","label":"Spulenfläche","min":0.01,"max":0.1,"step":0.01,"value":0.04,"unit":"m²"},{"key":"f","label":"Drehfrequenz","min":0.1,"max":3,"step":0.1,"value":1,"unit":"Hz"}],"duration":4,"formula":"Φ = BA cos(ωt) · Uind = −N dΦ/dt = NBAω sin(ωt)","explain":"Die Spulennormale steht senkrecht auf der Spulenfläche. Der Winkel zwischen ihr und dem Magnetfeld bestimmt den Fluss. Die Spannung ist dort am grössten, wo sich der Fluss am schnellsten ändert.","limit":"Ideal drehende Spule im homogenen Feld. Gemessen wird die Leerlaufspannung. Die gezeichneten Windungen sind symbolisch.","experiment":"Vergleiche bei 1 Hz die Startposition mit einem Einzelschritt von 0,25 s. Was ist jeweils null? Verdopple danach die Drehfrequenz.","answer":"Am Start ist der Fluss maximal und die Spannung null. Nach einer Vierteldrehung ist der Fluss null und die Spannung erreicht ihr positives Maximum. Die doppelte Drehfrequenz verdoppelt die Spitzenspannung.","solve":function solve(s,t){
 const induction=inductionAt(s,t);
 const {angle,flux,voltage,peakVoltage}=induction;
 return {
  induction,
  stats:[stat("Fluss pro Windung",flux,"Wb"),stat("Induzierte Spannung",voltage,"V"),stat("Spitzenspannung",peakVoltage,"V"),stat("Drehwinkel",angle*180/PI,"°")],
  scene:()=>plot([[x=>inductionAt(s,x).voltage,C,"Induktionsspannung"]],4,-peakVoltage,peakVoltage,"Zeit (s)","Spannung (V)",t)
 };
}},
{"id":"doppler","group":"Wellen, Optik und Akustik","name":"Dopplereffekt","params":[{"key":"f","label":"Quellfrequenz","min":200,"max":1000,"step":25,"value":500,"unit":"Hz"},{"key":"v","label":"Quelltempo","min":0,"max":100,"step":5,"value":40,"unit":"m/s"}],"duration":6,"formula":"fvor = fc/(c−v); fhinter = fc/(c+v)","explain":"Vor einer sich bewegenden Quelle liegen Wellenfronten dichter beieinander. Hinter ihr liegen sie weiter auseinander.","limit":"Ruhende Beobachter, Quelle unter Schallgeschwindigkeit, c=343 m/s, kein Wind.","experiment":"Setze das Quelltempo auf null.","answer":"Beide Beobachter hören die Quellfrequenz.","solve":function(s,t){const c=343,scale=.45,x=320+(s.v*(t-3))*scale;let scene=txt(20,30,"Wellenfronten · Quelle bewegt sich nach rechts");for(let n=1;n<=6;n++){const dt=n*.13;scene+=`<circle cx="${x-s.v*dt*scale}" cy="170" r="${c*dt*scale}" fill="none" stroke="${C}" opacity=".7" stroke-width="2"/>`}return {stats:[stat("Frequenz voraus",s.f*c/(c-s.v),"Hz"),stat("Frequenz dahinter",s.f*c/(c+s.v),"Hz"),stat("Quellfrequenz",s.f,"Hz")],scene:scene+dot(x,170,12,O)+arrow(x,170,x+Math.min(70,s.v),170,R,"v")+txt(20,320,"Wellenfronten symbolisch, Frequenzen analytisch")}}},
{"id":"interference","group":"Wellen, Optik und Akustik","name":"Interferenz","params":[{"key":"A","label":"Amplitude je Welle","min":0.5,"max":2,"step":0.1,"value":1,"unit":"rel."},{"key":"phase","label":"Phasenverschiebung","min":0,"max":360,"step":15,"value":180,"unit":"°"},{"key":"lambda","label":"Wellenlänge","min":0.5,"max":3,"step":0.1,"value":1,"unit":"m"}],"duration":6,"formula":"y = y₁+y₂; Ares = 2A |cos(Δφ/2)|","explain":"Wellen überlagern sich. Gleiche Phase verstärkt, Gegenphase kann vollständig auslöschen.","limit":"Zwei kohärente gleich starke sinusförmige Wellen gleicher Frequenz und Richtung, v=1 m/s.","experiment":"Vergleiche Phasenverschiebungen 0° und 180°.","answer":"0° ergibt doppelte Amplitude, 180° ergibt null.","solve":function solve(s,t){const phase=s.phase*PI/180,f=x=>s.A*Math.sin(2*PI*(x-t)/s.lambda),g=x=>s.A*Math.sin(2*PI*(x-t)/s.lambda+phase);return {stats:[stat("Resultierende Amplitude",2*s.A*Math.abs(Math.cos(phase/2)),"rel.")],scene:plot([[f,C,"Welle 1"],[g,O,"Welle 2"],[x=>f(x)+g(x),R,"Summe"]],6,-2*s.A,2*s.A,"Ort (m)","Auslenkung (rel.)")}}},
{"id":"lens","group":"Wellen, Optik und Akustik","name":"Linsen und Brennpunkte","params":[{"key":"f","label":"Brennweite","min":5,"max":30,"step":1,"value":15,"unit":"cm"},{"key":"g","label":"Gegenstandsweite","min":5,"max":60,"step":1,"value":35,"unit":"cm"},{"key":"h","label":"Gegenstandshöhe","min":1,"max":10,"step":1,"value":4,"unit":"cm"}],"duration":0,"formula":"1/f = 1/g + 1/b; V = −b/g","explain":"Eine Sammellinse erzeugt bei g>f ein reelles umgekehrtes Bild, bei g<f ein virtuelles aufrechtes Bild. Bei g=f verlaufen ausgehende Strahlen parallel.","limit":"Dünne Sammellinse, paraxiale Näherung; Strahlbild mit begrenztem Sichtfeld.","experiment":"Verschiebe den Gegenstand innerhalb der Brennweite.","answer":"Das Bild wird virtuell, aufrecht und vergrössert.","solve":function solve(s){
 const b=s.g===s.f?null:s.f*s.g/(s.g-s.f),V=b===null?null:-b/s.g;
 const sc=Math.min(4,240/Math.max(s.g,Math.min(Math.abs(b??0),100),s.f)),cx=320,cy=170,x=cx-s.g*sc,y=cy-s.h*sc;
 const clipRay=(x0,y0,slope,direction)=>{
  const max=direction>0?605-x0:x0-25;
  const dy=slope*direction;
  const limit=dy>0?(300-y0)/dy:dy<0?(50-y0)/dy:max;
  const dist=Math.min(max,Math.max(0,limit));
  return [x0+direction*dist,y0+dy*dist];
 };
 const slopeP=s.h/s.f,slopeC=s.h/s.g;
 let scene=line(15,cy,625,cy)+line(cx,48,cx,305,C,5)+dot(cx+s.f*sc,cy,5,O)+dot(cx-s.f*sc,cy,5,O)+arrow(x,cy,x,y,R,"G")+line(x,y,cx,y,O)+line(x,y,cx,cy,B);
 const p=clipRay(cx,y,slopeP,1),q=clipRay(cx,cy,slopeC,1);
 scene+='<g data-ray="parallel">'+line(cx,y,p[0],p[1],O)+'</g><g data-ray="central">'+line(cx,cy,q[0],q[1],B)+'</g>';
 if(b!==null&&b<0){
  const p2=clipRay(cx,y,slopeP,-1),q2=clipRay(cx,cy,slopeC,-1);
  scene+='<g data-ray="virtual">'+line(cx,y,p2[0],p2[1],O,2,"4 4")+line(cx,cy,q2[0],q2[1],B,2,"4 4")+'</g>';
 }
 let note="Bild im Unendlichen: austretende Strahlen parallel.";
 if(b!==null){
  const bx=cx+b*sc,by=cy-V*s.h*sc;
  if(bx>=25&&bx<=605&&by>=50&&by<=300){scene+='<g data-image="visible">'+arrow(bx,cy,bx,by,C,"Bild")+'</g>';note=b<0?"Virtuelles Bild: gestrichelte Rückverlängerungen.":"Reelles Bild: Schnittpunkt der Hauptstrahlen.";}
  else note="Bild ausserhalb des sichtbaren Ausschnitts.";
 }
 return {stats:[stat("Bildweite",b??"∞","cm"),stat("Abbildungsmassstab",V??"–"),stat("Bildtyp",b===null?"Parallel":b>0?"Reell, umgekehrt":"Virtuell, aufrecht")],scene:scene+txt(20,30,"Sammellinse · Hauptstrahlen")+txt(20,325,note)};
}},
{"id":"spectrum","group":"Wellen, Optik und Akustik","name":"Farben und Lichtspektrum","params":[{"key":"w","label":"Wellenlänge","min":380,"max":780,"step":5,"value":550,"unit":"nm"}],"duration":0,"formula":"f = c/λ; E = hf","explain":"Sichtbares Licht umfasst einen kleinen Wellenlängenbereich. Kürzere Wellenlängen haben höhere Frequenz und Photonenenergie.","limit":"Vakuum; RGB-Farbe nur grobe Bildschirmannäherung, keine farbmetrische Simulation.","experiment":"Vergleiche rotes und violettes Licht.","answer":"Violettes Licht hat kürzere Wellenlänge und höhere Frequenz.","solve":function solve(s){const f=299792458/(s.w*1e-9);let scene="";for(let i=0;i<80;i++)scene+=`<rect x="${40+i*7}" y="90" width="7.1" height="85" fill="${colour(380+i*5)}"/>`;const x=40+(s.w-380)*1.4;return {stats:[stat("Frequenz",f/1e12,"THz"),stat("Photonenenergie",6.62607015e-34*f/1.602176634e-19,"eV")],scene:scene+arrow(x,230,x,180,"#20344d",fmt(s.w)+" nm")+rect(270,250,100,50,colour(s.w))+txt(40,75,"380 nm")+txt(540,75,"780 nm")+txt(20,320,"Bildschirmfarbe nur angenähert")}}},
{"id":"soundwave","group":"Wellen, Optik und Akustik","name":"Schallausbreitung","params":[{"key":"f","label":"Frequenz","min":100,"max":1000,"step":25,"value":250,"unit":"Hz"},{"key":"medium","label":"Medium: 0 Luft / 1 Wasser / 2 Vakuum","min":0,"max":2,"step":1,"value":0,"unit":""},{"key":"A","label":"Relative Teilchenauslenkung","min":0,"max":1,"step":0.1,"value":0.7,"unit":"rel."}],"duration":4,"formula":"λ = c/f; cLuft ≈ 343 m/s; cWasser ≈ 1480 m/s","explain":"Schall ist eine mechanische Druckwelle. Teilchen schwingen längs zur Ausbreitungsrichtung; im Vakuum fehlt das Medium.","limit":"Idealisierte Schallgeschwindigkeiten, keine realistische Lautstärke; Animation zeitlich stark verlangsamt.","experiment":"Wähle Wasser und danach Vakuum.","answer":"In Wasser ist die Wellenlänge grösser; im Vakuum breitet sich kein Schall aus.","solve":function(s,t){const v=[343,1480,0][s.medium],l=v/s.f;let scene=txt(20,30,"Longitudinalwelle · Teilchen schwingen längs");if(v>0){for(let i=0;i<34;i++){const x=28+i*17+6*s.A*wave(i*17/50,t*.002,s.f,v);for(let j=0;j<4;j++)scene+=dot(x,100+j*36,3,C)}scene+=arrow(100,285,520,285,C,"Ausbreitung");}else scene+=txt(40,170,"Vakuum: keine Teilchen, keine Schallausbreitung");return {stats:[stat("Schallgeschwindigkeit",v||"Keine Ausbreitung","m/s"),stat("Wellenlänge",v?l:"–","m")],scene}}},
{"id":"buoyancy","group":"Flüssigkeiten und Gase","name":"Auftrieb und archimedisches Prinzip","params":[{"key":"rho","label":"Flüssigkeitsdichte","min":700,"max":1300,"step":50,"value":1000,"unit":"kg/m³"},{"key":"body","label":"Körperdichte","min":200,"max":1600,"step":50,"value":800,"unit":"kg/m³"},{"key":"V","label":"Körpervolumen","min":0.001,"max":0.02,"step":0.001,"value":0.01,"unit":"m³"}],"duration":0,"formula":"FA = ρFl g Vverdrängt; FG = ρK g VK","explain":"Auftrieb entspricht der Gewichtskraft der verdrängten Flüssigkeit. Ein schwimmender Körper verdrängt sein eigenes Gewicht.","limit":"Homogener Körper, keine Oberflächenspannung; bei Sinken Momentaufnahme vollständig eingetaucht, ohne Bodenreaktion. Kraftpfeile mit gemeinsamer, adaptiver Skala.","experiment":"Erhöhe die Körperdichte über die Flüssigkeitsdichte.","answer":"Der maximale Auftrieb reicht nicht mehr aus; der Körper sinkt.","solve":function solve(s){
 const fraction=Math.min(1,s.body/s.rho),F=s.rho*G*s.V*fraction,W=s.body*G*s.V;
 const state=s.body<s.rho?"Schwimmt":s.body===s.rho?"Schwebt":"Sinkt";
 return {stats:[stat("Verdrängtes Volumen",s.V*fraction,"m³"),stat("Auftrieb",F,"N"),stat("Gewicht",W,"N"),stat("Eingetaucht",fraction*100,"%"),stat("Zustand",state)],scene:()=>buoyancyScene({V:s.V,fraction,F,W,state})};
}},
{"id":"pressure","group":"Flüssigkeiten und Gase","name":"Hydrostatischer Druck","params":[{"key":"rho","label":"Flüssigkeitsdichte","min":700,"max":1300,"step":50,"value":1000,"unit":"kg/m³"},{"key":"h","label":"Tiefe","min":0,"max":10,"step":0.5,"value":5,"unit":"m"}],"duration":0,"formula":"püber = ρgh; pabs = patm + ρgh","explain":"Der hydrostatische Überdruck steigt proportional zur Tiefe und zur Flüssigkeitsdichte.","limit":"Ruhende Flüssigkeit, konstante Dichte, atmosphärischer Druck 101325 Pa. Tankszene schematisch.","experiment":"Verdopple die Tiefe.","answer":"Der Überdruck verdoppelt sich, der absolute Druck nicht.","solve":function solve(s){
 const q=s.rho*G*s.h/1000;
 return {stats:[stat("Überdruck",q,"kPa"),stat("Absolutdruck",101.325+q,"kPa")],scene:()=>pressureScene(s.h,q)};
}},
{"id":"bernoulli","group":"Flüssigkeiten und Gase","name":"Bernoulli-Effekt","params":[{"key":"A1","label":"Querschnitt A₁","min":0.01,"max":0.1,"step":0.005,"value":0.06,"unit":"m²"},{"key":"A2","label":"Querschnitt A₂","min":0.005,"max":0.06,"step":0.005,"value":0.025,"unit":"m²"},{"key":"v1","label":"Eintrittstempo","min":0.2,"max":3,"step":0.2,"value":1,"unit":"m/s"}],"duration":6,"formula":"A₁v₁ = A₂v₂; p₁ + ½ρv₁² = p₂ + ½ρv₂²","explain":"In einer engeren horizontalen Röhre fliesst eine inkompressible Flüssigkeit schneller. Im idealen Modell nimmt der statische Druck dabei ab.","limit":"Stationär, horizontal, reibungsfrei, inkompressibles Wasser ρ=1000 kg/m³; Druckdifferenz, kein absoluter Druck.","experiment":"Verkleinere A₂ bei konstantem Volumenstrom.","answer":"v₂ steigt und p₂ sinkt relativ zu p₁.","solve":function solve(s,t){
 const v2=s.v1*(s.A1/s.A2),dp=.5*(s.v1*s.v1-v2*v2);
 return {stats:[stat("Volumenstrom",s.A1*s.v1,"m³/s"),stat("Tempo A₂",v2,"m/s"),stat("Druck p₂ − p₁",dp,"kPa")],scene:()=>flowScene({A1:s.A1,A2:s.A2,v1:s.v1,v2,dp,t})};
}},
{"id":"gas","group":"Flüssigkeiten und Gase","name":"Gasgesetze","params":[{"key":"n","label":"Stoffmenge","min":0.1,"max":2,"step":0.1,"value":0.5,"unit":"mol"},{"key":"T","label":"Temperatur","min":200,"max":500,"step":10,"value":300,"unit":"K"},{"key":"V","label":"Volumen","min":5,"max":30,"step":1,"value":15,"unit":"L"}],"duration":6,"formula":"pV = nRT; R = 8,314462618 J/(mol·K)","explain":"Bei konstantem Volumen wächst der Druck mit absoluter Temperatur. Bei konstanter Temperatur sinkt der Druck mit steigendem Volumen. Bei gleicher Teilchenmasse wächst die typische Teilchengeschwindigkeit mit der Quadratwurzel der absoluten Temperatur.","limit":"Ideales Gas im thermischen Gleichgewicht; Temperatur in Kelvin; symbolische Teilchen mit reflektierten Bahnen und Tempo proportional zu √T bei gleicher Teilchenmasse. Keine Molekulardynamik.","experiment":"Halbiere das Volumen bei gleichem T und n.","answer":"Der Druck verdoppelt sich.","solve":function solve(s,t){
 const q=s.n*8.314462618*s.T/(s.V*.001),x=70+15*s.V,speed=32*Math.sqrt(s.T/300);
 const reflect=(p,w)=>{const u=((p%(2*w))+2*w)%(2*w);return u<=w?u:2*w-u;};
 let scene=apparatusBackdrop+`
 <ellipse cx="322" cy="278" rx="285" ry="24" fill="#9bbdc2" opacity=".38"/>
 <path d="M70 84H563Q586 84 586 171T563 258H70Z" fill="url(#pl-glass)" stroke="#668890" stroke-width="2"/>
 <path d="M70 83H${x}V259H70Q48 259 48 171T70 83Z" fill="#b6dce6"/>
 <path d="M${x} 152H599V190H${x}Z" fill="url(#pl-metal)" stroke="#506e77" stroke-width="2"/>
 <path d="M${x-8} 83h15q20 0 20 88t-20 88h-15Z" fill="url(#pl-metal)" stroke="#466674" stroke-width="2" data-gas-piston="${x}"/>
 <ellipse cx="${x-8}" cy="171" rx="18" ry="88" fill="#b4cbd0" stroke="#577b83" stroke-width="2"/>
 <ellipse cx="70" cy="171" rx="22" ry="88" fill="#d5edf2" fill-opacity=".27" stroke="#6896a4" stroke-width="2"/>
 <path d="M73 92H555M73 249H555" stroke="#f7ffff" opacity=".85" stroke-width="2"/>
 <text x="67" y="45" fill="#24434c" font-size="23" font-weight="650">Gasraum</text>
 <text x="454" y="45" fill="#24434c" font-size="23" font-weight="650">Kolben</text>
 `;
 const width=x-106,height=169,count=4+Math.round(12*s.n);
 scene+='<g data-gas="particles">';
 for(let i=0;i<count;i++){
  const angle=i*2.399963+0.37,px=width*(.12+(i*31%73)/100),py=height*(.12+(i*47%79)/100);
  scene+=dot(77+reflect(px+speed*Math.cos(angle)*t,width),88+reflect(py+speed*Math.sin(angle)*t,height),4.5,O);
 }
 scene+='</g>';
 return {stats:[stat("Absolutdruck",q/1000,"kPa"),stat("Volumen",s.V,"L"),stat("Temperatur",s.T-273.15,"°C"),stat("Relatives Teilchentempo",Math.sqrt(s.T/300),"× bei 300 K")],scene:scene+`<g fill="#24434c" font-size="22" font-weight="700"><text x="68" y="318">Volumen ${fmt(s.V)} L</text><text x="570" y="318" text-anchor="end">Druck ${fmt(q/1000)} kPa</text></g>`};
}}
];
export const defaults=id=>Object.fromEntries(LABS.find(m=>m.id===id).params.map(p=>[p.key,p.value]));
export function calculate(id,s,t=0,{withSvg=true}={}){
 const m=LABS.find(x=>x.id===id);
 if(!m||!s||!Number.isFinite(t)||t<0||t>m.duration||m.params.some(p=>!Number.isFinite(s[p.key])||s[p.key]<p.min||s[p.key]>p.max||(p.step===1&&['closed','parallel','medium'].includes(p.key)&&!Number.isInteger(s[p.key]))))return null;
 const {scene,...result}=m.solve(s,t);
 if(withSvg)result.svg=svg(m.name,typeof scene==="function"?scene():scene);
 return result;
}

// Single-question prediction checks; not a graded competency record.
export const PHYSICS_CHECKS = {
  "newton": {
    "question": "Bei unveränderter Kraft: Was passiert, wenn die Masse verdoppelt wird?",
    "options": [
      "Beschleunigung halbiert sich",
      "Beschleunigung verdoppelt sich",
      "Beschleunigung bleibt gleich"
    ],
    "correct": 0,
    "explanation": "a = F/m. Die Kraft bleibt gleich, die Trägheit steigt."
  },
  "centrifugal": {
    "question": "Wie verändert sich die Zentrifugalkraft bei doppelter Winkelgeschwindigkeit?",
    "options": [
      "Sie verdoppelt sich",
      "Sie vervierfacht sich",
      "Sie bleibt gleich"
    ],
    "correct": 1,
    "explanation": "F = mω²r."
  },
  "friction": {
    "question": "Wie ändert sich der ideale Bremsweg bei doppeltem Starttempo?",
    "options": [
      "Er halbiert sich",
      "Er verdoppelt sich",
      "Er vervierfacht sich"
    ],
    "correct": 2,
    "explanation": "Der Bremsweg ist proportional zu v₀²."
  },
  "drag": {
    "question": "Was bewirkt ein grösserer Widerstandskoeffizient?",
    "options": [
      "Die Endgeschwindigkeit sinkt",
      "Die Endgeschwindigkeit steigt",
      "Die Schwerkraft verschwindet"
    ],
    "correct": 0,
    "explanation": "v∞ = √(mg/k)."
  },
  "pendulum": {
    "question": "Wie verändert sich die Eigenfrequenz bei einem längeren Pendel?",
    "options": [
      "Sie steigt",
      "Sie sinkt",
      "Sie bleibt immer gleich"
    ],
    "correct": 1,
    "explanation": "f₀ ist proportional zu 1/√L."
  },
  "collision": {
    "question": "Welche Grösse bleibt beim isolierten unelastischen Stoss erhalten?",
    "options": [
      "Die kinetische Energie",
      "Die Geschwindigkeit jedes Körpers",
      "Der Gesamtimpuls"
    ],
    "correct": 2,
    "explanation": "Auch bei e < 1 bleibt der Gesamtimpuls erhalten."
  },
  "lever": {
    "question": "Die Kraft wird halbiert, der Hebelarm verdoppelt. Was passiert mit dem Drehmoment?",
    "options": [
      "Es bleibt gleich",
      "Es verdoppelt sich",
      "Es wird null"
    ],
    "correct": 0,
    "explanation": "M = F · r."
  },
  "energy": {
    "question": "Zwei Körper fallen aus gleicher Höhe ohne Luftwiderstand. Welcher ist beim Aufprall schneller?",
    "options": [
      "Der schwerere",
      "Beide gleich schnell",
      "Der leichtere"
    ],
    "correct": 1,
    "explanation": "v = √(2gh), unabhängig von der Masse."
  },
  "circuit": {
    "question": "Was geschieht beim Öffnen des Schalters?",
    "options": [
      "Strom verdoppelt sich",
      "Spannungsquelle verschwindet",
      "Strom im Kreis wird null"
    ],
    "correct": 2,
    "explanation": "Der geschlossene Strompfad ist unterbrochen."
  },
  "ohm": {
    "question": "Was passiert bei doppeltem Widerstand und gleicher Spannung?",
    "options": [
      "Strom halbiert sich",
      "Strom verdoppelt sich",
      "Strom bleibt gleich"
    ],
    "correct": 0,
    "explanation": "I = U/R."
  },
  "series": {
    "question": "Was gilt in einer Parallelschaltung?",
    "options": [
      "Alle Teilströme müssen gleich sein",
      "Die Spannungen an beiden Widerständen sind gleich",
      "Der Gesamtwiderstand ist R₁ + R₂"
    ],
    "correct": 1,
    "explanation": "An beiden Zweigen liegt die Quellspannung."
  },
  "magnetic": {
    "question": "Was ändert sich bei Umkehr der Stromrichtung bei gleichem Betrag?",
    "options": [
      "Das Feld verschwindet",
      "Der Feldbetrag verdoppelt sich",
      "Die Feldrichtung kehrt um"
    ],
    "correct": 2,
    "explanation": "Die Rechte-Hand-Regel liefert die umgekehrte Umlaufrichtung."
  },
  "induction": {
    "question": "Wie ändert sich die Spitzenspannung bei doppelter Drehfrequenz?",
    "options": [
      "Sie verdoppelt sich",
      "Sie halbiert sich",
      "Sie bleibt gleich"
    ],
    "correct": 0,
    "explanation": "Umax = NBAω."
  },
  "doppler": {
    "question": "Welche Frequenz hört ein ruhender Beobachter vor einer näherkommenden Quelle?",
    "options": [
      "Eine tiefere",
      "Eine höhere",
      "Immer die Quellfrequenz"
    ],
    "correct": 1,
    "explanation": "Wellenfronten erreichen ihn in kürzeren Abständen."
  },
  "interference": {
    "question": "Was entsteht bei zwei gleich starken Wellen mit 180° Phasendifferenz?",
    "options": [
      "Doppelte Amplitude",
      "Vierfache Amplitude",
      "Vollständige Auslöschung"
    ],
    "correct": 2,
    "explanation": "Die momentanen Auslenkungen sind entgegengesetzt."
  },
  "lens": {
    "question": "Der Gegenstand liegt innerhalb der Brennweite einer Sammellinse. Welches Bild entsteht?",
    "options": [
      "Virtuell, aufrecht, vergrössert",
      "Reell und umgekehrt",
      "Immer gar kein Bild"
    ],
    "correct": 0,
    "explanation": "Die Rückverlängerungen der Strahlen schneiden sich vor der Linse."
  },
  "spectrum": {
    "question": "Welches Licht hat die höhere Photonenenergie?",
    "options": [
      "Rotes",
      "Violettes",
      "Beide gleich"
    ],
    "correct": 1,
    "explanation": "E = hc/λ; die kürzere Wellenlänge hat mehr Energie."
  },
  "soundwave": {
    "question": "Wie breitet sich Schall im idealen Vakuum aus?",
    "options": [
      "Schneller als in Luft",
      "Langsamer als in Luft",
      "Gar nicht"
    ],
    "correct": 2,
    "explanation": "Schall benötigt ein materielles Medium."
  },
  "buoyancy": {
    "question": "Welche Kräfte wirken bei einem frei schwimmenden Körper?",
    "options": [
      "Auftrieb und Gewicht sind gleich gross",
      "Gewicht ist immer grösser",
      "Auftrieb ist immer grösser"
    ],
    "correct": 0,
    "explanation": "Im statischen Schwimmgleichgewicht ist die resultierende Vertikalkraft null."
  },
  "pressure": {
    "question": "Was verdoppelt sich bei doppelter Tiefe in derselben Flüssigkeit?",
    "options": [
      "Atmosphärendruck",
      "Hydrostatischer Überdruck",
      "Absolutdruck zwingend"
    ],
    "correct": 1,
    "explanation": "püber = ρgh."
  },
  "bernoulli": {
    "question": "Was passiert im idealen horizontalen Rohr bei kleinerem Querschnitt und konstantem Volumenstrom?",
    "options": [
      "Geschwindigkeit sinkt",
      "Statischer Druck steigt",
      "Geschwindigkeit steigt, statischer Druck sinkt"
    ],
    "correct": 2,
    "explanation": "Kontinuitätsgleichung und Bernoulli-Gleichung."
  },
  "gas": {
    "question": "Wie ändert sich der Druck bei halbiertem Volumen und unverändertem T und n?",
    "options": [
      "Er verdoppelt sich",
      "Er halbiert sich",
      "Er bleibt gleich"
    ],
    "correct": 0,
    "explanation": "p = nRT/V."
  }
};
