import {inductionAt} from "./physics-models.js?v=4";

const field = "#13778e";
const normal = "#885428";
const fluxColor = "#087961";
const voltageColor = "#a84e1b";
const xAt = (time,duration) => 34 + 420*time/duration;
const project = (x,y,z) => [300+.97*x+.64*z,169+.18*x-y-.39*z];
const point = (x,y,z) => project(x,y,z).map(value=>value.toFixed(2)).join(",");
const face = (points,fill) =>
  `<polygon points="${points.map(vertex=>point(...vertex)).join(" ")}" fill="${fill}" stroke="#62727d" stroke-width="1" stroke-linejoin="round"/>`;

function block(x0,x1,bottom,top,front,back,[topFill,frontFill,sideFill]){
  return face([[x1,bottom,front],[x1,bottom,back],[x1,top,back],[x1,top,front]],sideFill)
    + face([[x0,bottom,front],[x1,bottom,front],[x1,top,front],[x0,top,front]],frontFill)
    + face([[x0,top,front],[x1,top,front],[x1,top,back],[x0,top,back]],topFill);
}

const steel=["url(#rig-top)","url(#rig-front)","#7e8f9b"];
const clampMetal=["#e1e7e9","#a7b7bf","#718694"];
const darkMetal=["#627986","#364f5f","#293e4c"];

function screw(x,y,z){
  const [sx,sy]=project(x,y,z);
  return `<g transform="translate(${sx} ${sy})"><ellipse rx="3.8" ry="2.4" fill="#e7eff1" stroke="#647781"/>
    <path d="M-1.7 .7 L1.7 -.7" stroke="#607180" stroke-width="1"/></g>`;
}

function pole(x0,x1,name,color){
  const inward=name==="N"?x1:x0;
  const start=name==="N"?inward-13:inward-3;
  const end=name==="N"?inward+3:inward+13;
  const [labelX,labelY]=project((x0+x1)/2,3,-47);
  return block(x0-10,x1+10,-93,-82,-52,53,clampMetal)
    + block(x0,x1,-82,60,-40,42,steel)
    + block(inward-7,inward+7,-39,45,-32,31,darkMetal)
    + block(start,end,-43,48,-35,34,["#cad4d9","#8499a6","#5f7483"])
    + block(x0-3,x1+3,58,67,-42,44,clampMetal)
    + [x0+7,x1-7].flatMap(x=>[-32,33].map(z=>screw(x,67,z))).join("")
    + `<g transform="translate(${labelX} ${labelY})">
      <rect x="-18" y="-20" width="36" height="40" rx="4" fill="${color}" stroke="#fff" stroke-opacity=".6"/>
      <text text-anchor="middle" y="8" fill="#fff" font-size="24" font-weight="750" font-family="system-ui,sans-serif">${name}</text>
    </g>`;
}

function apparatus(){
  return `
  <svg class="induction-apparatus" viewBox="0 0 600 367" role="img" aria-labelledby="induction-rig-title induction-rig-desc">
    <title id="induction-rig-title">Drehspule zwischen zwei Magnetpolen</title>
    <desc id="induction-rig-desc">Ein offenes Tischgerät mit Magnetpolen, Rotor, Drehachse und Schleifringen. Gestrichelte Pfeile zeigen das Magnetfeld von Nord nach Süd. Der braune Pfeil steht senkrecht auf der Spulenfläche.</desc>
    <defs>
      <linearGradient id="rig-studio" x2="0" y2="1">
        <stop stop-color="#fafbfa"/><stop offset="1" stop-color="#e6eeef"/>
      </linearGradient>
      <linearGradient id="rig-top" x2="0" y2="1">
        <stop stop-color="#fcffff"/><stop offset="1" stop-color="#b9c9d0"/>
      </linearGradient>
      <linearGradient id="rig-front" x2="0" y2="1">
        <stop stop-color="#e0e8eb"/><stop offset=".54" stop-color="#b0c2cc"/><stop offset="1" stop-color="#93a9b5"/>
      </linearGradient>
      <linearGradient id="rig-shaft">
        <stop stop-color="#647984"/><stop offset=".37" stop-color="#edf6f8"/><stop offset=".6" stop-color="#c0d0d7"/><stop offset="1" stop-color="#758b99"/>
      </linearGradient>
      <linearGradient id="rig-copper" x2="0" y2="1">
        <stop stop-color="#fff2cf"/><stop offset=".28" stop-color="#e6a052"/>
        <stop offset=".65" stop-color="#a45629"/><stop offset=".86" stop-color="#f4b16a"/><stop offset="1" stop-color="#99532e"/>
      </linearGradient>
      <radialGradient id="rig-shadow">
        <stop offset=".42" stop-color="#556b75" stop-opacity=".28"/><stop offset="1" stop-color="#556b75" stop-opacity="0"/>
      </radialGradient>
      <marker id="induction-field-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M1 1 L7 4 L1 7" fill="none" stroke="${field}" stroke-width="1.3"/>
      </marker>
      <marker id="induction-normal-tip" viewBox="0 0 9 9" refX="8" refY="4.5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 L9 4.5 L0 9 L2 4.5 Z" fill="${normal}"/>
      </marker>
    </defs>
    <rect width="600" height="367" fill="url(#rig-studio)"/>
    <ellipse cx="307" cy="292" rx="270" ry="61" transform="rotate(10 307 292)" fill="url(#rig-shadow)"/>
    ${block(-201,-159,-127,-110,-61,-25,darkMetal)}
    ${block(151,194,-127,-110,-61,-25,darkMetal)}
    ${block(-208,208,-111,-93,-72,79,steel)}
    <polyline points="${point(-203,-98,-72)} ${point(208,-98,-72)} ${point(208,-98,76)}" fill="none" stroke="#f1f7f8"/>
    ${[-188,-77,78,188].map(x=>screw(x,-93,-61)).join("")}
    ${[-191,191].map(x=>screw(x,-93,66)).join("")}
    ${block(-168,165,-93,-83,30,63,darkMetal)}
    ${block(-37,37,-93,-79,-23,26,clampMetal)}
    ${[-25,25].map(x=>screw(x,-79,-16)).join("")}
    ${pole(-171,-108,"N","#ae5350")}
    ${pole(108,171,"S","#356b96")}
    <g fill="none" stroke="${field}" stroke-width="1.55" stroke-dasharray="6 4" marker-end="url(#induction-field-tip)" opacity=".82">
      ${[[40,17],[1,22],[-34,15]].map(([y,z])=>`<polyline points="${point(-103,y,z)} ${point(103,y,z)}"/>`).join("")}
    </g>
    <g stroke="#5d7481" stroke-width="1.25">
      <ellipse cx="300" cy="249" rx="17" ry="5" fill="#77909b"/>
      <rect x="291.5" y="88" width="17" height="161" rx="5" fill="url(#rig-shaft)"/>
      <ellipse cx="300" cy="88" rx="8.5" ry="3.5" fill="#e6eff2"/>
      <rect x="288" y="231" width="24" height="7" rx="2" fill="url(#rig-copper)"/>
      <rect x="288" y="241" width="24" height="7" rx="2" fill="url(#rig-copper)"/>
      <path d="M311 234 H325 V262 H342 M312 244 H320 V273 H379" fill="none" stroke="#825742" stroke-width="2.4"/>
    </g>
    <g stroke="#526b79">
      <path d="M330 259 l57 10 19 -10 -58 -11z" fill="#d5e0e3"/>
      <path d="M330 259 l57 10 v15 l-57 -10z" fill="#7b929f"/>
      <path d="M387 269 l19 -10 v14 l-19 11z" fill="#59717e"/>
      <circle cx="348" cy="260" r="5" fill="#9b5752" stroke="#eff4f4" stroke-width="2"/>
      <circle cx="379" cy="266" r="5" fill="#435665" stroke="#eff4f4" stroke-width="2"/>
    </g>
    <polygon fill="#b8dce4" fill-opacity=".23" stroke="#456c7a" stroke-opacity=".45" data-induction-plane/>
    <g stroke="#704029" stroke-width="5.8" stroke-linejoin="round" fill="none" data-induction-coil-shadow>
      <polygon/><polygon/><polygon/><polygon/>
    </g>
    <g stroke="url(#rig-copper)" stroke-width="4" stroke-linejoin="round" fill="none" data-induction-coil>
      <polygon/><polygon/><polygon/><polygon/>
    </g>
    <circle cx="300" cy="169" r="3.6" fill="${normal}" stroke="#fff9e8"/>
    <line x1="300" y1="169" stroke="#fff9e8" stroke-width="5.8" data-induction-normal-shadow/>
    <line x1="300" y1="169" stroke="${normal}" stroke-width="2.7" marker-end="url(#induction-normal-tip)" data-induction-normal/>
  </svg>`;
}

function diagram(duration){
  return `
  <svg viewBox="0 0 480 202" role="img" aria-labelledby="induction-chart-title induction-chart-desc">
    <title id="induction-chart-title">Magnetischer Fluss und Spannung über der Zeit</title>
    <desc id="induction-chart-desc">Oben der Fluss pro Windung, unten die Spannung. Beide Kurven teilen sich die Zeitachse und sind um eine Viertelperiode versetzt. Die Messwerte zur aktuellen Position stehen im Experimentierbereich.</desc>
    <rect width="480" height="202" fill="#f0f6f7"/>
    <g stroke="#c2d2d8" stroke-width="1">
      <path d="M34 52 H454 M34 73 H454 M34 94 H454 M34 122 H454 M34 143 H454 M34 164 H454"/>
      ${Array.from({length:5},(_,i)=>{
        const x=xAt(i*duration/4,duration);
        return `<path d="M${x} 49 V168"/>`;
      }).join("")}
    </g>
    <g fill="#294452" font-family="system-ui,sans-serif" font-size="18">
      <text x="20" y="34" fill="${fluxColor}">Fluss Φ (Wb)</text>
      <text x="454" y="34" text-anchor="end" data-induction-scale="flux"/>
      <text x="20" y="116" fill="${voltageColor}">Spannung U (V)</text>
      <text x="454" y="116" text-anchor="end" data-induction-scale="voltage"/>
      ${Array.from({length:5},(_,i)=>`<text x="${xAt(i*duration/4,duration)}" y="188" text-anchor="middle">${i*duration/4} s</text>`).join("")}
    </g>
    <polyline fill="none" stroke="${fluxColor}" stroke-width="2.4" data-induction-curve="flux"/>
    <polyline fill="none" stroke="${voltageColor}" stroke-width="2.4" data-induction-curve="voltage"/>
    <line y1="46" y2="169" stroke="#52717d" stroke-width="1.5" stroke-dasharray="4 3" data-induction-cursor/>
    <circle r="4.5" stroke="#f6fffa" fill="${fluxColor}" data-induction-marker="flux"/>
    <circle r="4.5" stroke="#fff1e7" fill="${voltageColor}" data-induction-marker="voltage"/>
  </svg>`;
}

const fluxY = state => 73 - 21*state.flux/state.maxFlux;
const voltageY = state => 143 - 21*state.voltage/state.peakVoltage;

export function mountInductionView(root,duration,format){
  root.innerHTML = `<div class="induction-view">${apparatus()}
    <ul class="lab-scene-legend" aria-label="Legende zur Drehspule">
      <li class="lab-legend-line" style="--lab-color:${field}">Magnetfeld</li>
      <li style="--lab-color:#bf733f">Kupferspule</li>
      <li class="lab-legend-line" style="--lab-color:${normal}">Spulennormale</li>
    </ul>
    ${diagram(duration)}</div>`;
  const plane = root.querySelector("[data-induction-plane]");
  const coil = root.querySelectorAll("[data-induction-coil] polygon");
  const coilShadow = root.querySelectorAll("[data-induction-coil-shadow] polygon");
  const normalLines = root.querySelectorAll("[data-induction-normal], [data-induction-normal-shadow]");
  const cursor = root.querySelector("[data-induction-cursor]");
  const fluxMarker = root.querySelector('[data-induction-marker="flux"]');
  const voltageMarker = root.querySelector('[data-induction-marker="voltage"]');
  const fluxCurve = root.querySelector('[data-induction-curve="flux"]');
  const voltageCurve = root.querySelector('[data-induction-curve="voltage"]');
  const fluxScale = root.querySelector('[data-induction-scale="flux"]');
  const voltageScale = root.querySelector('[data-induction-scale="voltage"]');
  let frequency;

  return (state,params,time)=>{
    const {angle,area,maxFlux,peakVoltage}=state;
    const sin=Math.sin(angle);
    const cos=Math.cos(angle);
    const size=Math.sqrt(area/.1);
    for(let turn=0;turn<coil.length;turn++){
      const width=79*size-turn*3.8;
      const height=63*size-turn*3.8;
      const points=[
        point(-width*sin,height,-width*cos),point(width*sin,height,width*cos),
        point(width*sin,-height,width*cos),point(-width*sin,-height,-width*cos)
      ].join(" ");
      if(turn===0)plane.setAttribute("points",points);
      coil[turn].setAttribute("points",points);
      coilShadow[turn].setAttribute("points",points);
    }

    // The coil normal is perpendicular to the rotating loop before projection.
    const [nx,ny]=project(66*cos,0,-66*sin);
    for(const line of normalLines){
      line.setAttribute("x2",nx);
      line.setAttribute("y2",ny);
    }

    // Both axes scale to their own amplitude. Curve shapes depend only on frequency.
    if(frequency!==params.f){
      frequency=params.f;
      const points=Array.from({length:161},(_,i)=>{
        const t=duration*i/160;
        return [xAt(t,duration),inductionAt(params,t)];
      });
      fluxCurve.setAttribute("points",points.map(([x,reading])=>x+","+fluxY(reading)).join(" "));
      voltageCurve.setAttribute("points",points.map(([x,reading])=>x+","+voltageY(reading)).join(" "));
    }

    const fluxLabel="± "+format(maxFlux)+" Wb";
    const voltageLabel="± "+format(peakVoltage)+" V";
    if(fluxScale.textContent!==fluxLabel)fluxScale.textContent=fluxLabel;
    if(voltageScale.textContent!==voltageLabel)voltageScale.textContent=voltageLabel;
    const x=xAt(time,duration);
    cursor.setAttribute("x1",x);
    cursor.setAttribute("x2",x);
    fluxMarker.setAttribute("cx",x);
    fluxMarker.setAttribute("cy",fluxY(state));
    voltageMarker.setAttribute("cx",x);
    voltageMarker.setAttribute("cy",voltageY(state));
  };
}
